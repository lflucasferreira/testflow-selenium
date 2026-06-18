const { TIMEOUTS } = require('../enums/timeouts')
const { loadFixture } = require('../api')

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function toUrlPattern(matcher) {
  if (typeof matcher === 'string') {
    return matcher.startsWith('*') ? matcher : `*${matcher}*`
  }
  if (matcher instanceof RegExp) {
    const source = matcher.source.replace(/^\^/, '').replace(/\$$/, '')
    return `*${source}*`
  }
  return '*/*'
}

function matchesUrl(url, matcher) {
  if (matcher instanceof RegExp) return matcher.test(url)
  if (typeof matcher === 'string') return url.includes(matcher)
  return false
}

function matchesMethod(method, expected) {
  if (!expected) return true
  return method.toUpperCase() === expected.toUpperCase()
}

function parseJsonSafe(value) {
  if (value == null) return null
  if (typeof value === 'object') return value
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

class NetworkInterceptor {
  constructor(driver) {
    this.driver = driver
    this.connection = null
    this.spyRules = []
    this.mockRules = []
    this.captured = new Map()
    this.inflight = new Map()
    this._onMessage = null
    this._fetchEnabled = false
  }

  static async attach(driver) {
    if (driver._networkInterceptor) {
      await driver._networkInterceptor.reset()
      return driver._networkInterceptor
    }

    const interceptor = new NetworkInterceptor(driver)
    await interceptor._init()
    driver._networkInterceptor = interceptor
    return interceptor
  }

  async _init() {
    this.connection = await this.driver.createCDPConnection('page')
    await this.connection.send('Network.enable', {})
    await this.connection.send('Network.setCacheDisabled', { cacheDisabled: true })

    this._onMessage = (message) => {
      this._handleMessage(message).catch(() => {})
    }
    this.driver._cdpWsConnection.on('message', this._onMessage)
  }

  async reset() {
    this.spyRules = []
    this.mockRules = []
    this.captured.clear()
    this.inflight.clear()

    if (this._fetchEnabled) {
      try {
        await this.connection.send('Fetch.disable', {})
      } catch {
        // ignore when fetch was never enabled
      }
      this._fetchEnabled = false
    }
  }

  spy(method, urlMatcher, { alias }) {
    if (!alias) throw new Error('spy() requires an alias')
    this.spyRules.push({ method, urlMatcher, alias })
    if (!this.captured.has(alias)) {
      this.captured.set(alias, [])
    }
    return this
  }

  async mock(method, urlMatcher, options = {}) {
    const alias = options.alias || `mock_${this.mockRules.length}`
    let body = options.body

    if (options.fixture) {
      body = loadFixture(options.fixture)
    }

    this.mockRules.push({
      method,
      urlMatcher,
      alias,
      status: options.status ?? 200,
      body,
      headers: options.headers ?? [{ name: 'Content-Type', value: 'application/json' }],
      delayMs: options.delayMs ?? 0,
      passthrough: Boolean(options.passthrough),
    })

    if (!this.captured.has(alias)) {
      this.captured.set(alias, [])
    }

    await this._enableFetchPatterns()
    return alias
  }

  async _enableFetchPatterns() {
    if (this.mockRules.length === 0) return

    const patterns = this.mockRules.map((rule) => ({
      urlPattern: toUrlPattern(rule.urlMatcher),
      requestStage: 'Request',
    }))

    await this.connection.send('Fetch.enable', { patterns })
    this._fetchEnabled = true
  }

  _matchSpyRule(url, method) {
    return this.spyRules.find(
      (rule) => matchesMethod(method, rule.method) && matchesUrl(url, rule.urlMatcher),
    )
  }

  _matchMockRule(url, method) {
    return this.mockRules.find(
      (rule) => matchesMethod(method, rule.method) && matchesUrl(url, rule.urlMatcher),
    )
  }

  async _handleMessage(message) {
    const payload = typeof message === 'string' ? JSON.parse(message) : JSON.parse(message.toString())
    if (!payload.method) return

    if (payload.method === 'Network.requestWillBeSent') {
      await this._onRequestWillBeSent(payload.params)
      return
    }

    if (payload.method === 'Network.responseReceived') {
      this._onResponseReceived(payload.params)
      return
    }

    if (payload.method === 'Network.loadingFinished') {
      await this._onLoadingFinished(payload.params)
      return
    }

    if (payload.method === 'Fetch.requestPaused') {
      await this._onFetchPaused(payload.params)
    }
  }

  async _onRequestWillBeSent(params) {
    const { requestId, request } = params
    const rule = this._matchSpyRule(request.url, request.method)
    if (!rule) return

    this.inflight.set(requestId, {
      alias: rule.alias,
      request: {
        url: request.url,
        method: request.method,
        headers: request.headers,
        postData: request.postData ?? null,
        body: parseJsonSafe(request.postData),
      },
      response: null,
      startedAt: Date.now(),
    })
  }

  _onResponseReceived(params) {
    const { requestId, response } = params
    const record = this.inflight.get(requestId)
    if (!record) return

    record.response = {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      mimeType: response.mimeType,
      body: null,
      json: null,
    }
  }

  async _onLoadingFinished(params) {
    const { requestId } = params
    const record = this.inflight.get(requestId)
    if (!record) return

    try {
      const bodyPayload = await this.connection.send('Network.getResponseBody', { requestId })
      const result = bodyPayload.result || {}
      const rawBody = result.base64Encoded
        ? Buffer.from(result.body, 'base64').toString('utf8')
        : result.body

      record.response = record.response || {}
      record.response.body = rawBody
      record.response.json = parseJsonSafe(rawBody)
      record.duration = Date.now() - record.startedAt
    } catch {
      record.response = record.response || { status: 0, body: null, json: null }
    }

    this._storeCapture(record.alias, record)
    this.inflight.delete(requestId)
  }

  async _onFetchPaused(params) {
    const { requestId, request } = params
    const rule = this._matchMockRule(request.url, request.method)

    if (!rule) {
      await this.connection.send('Fetch.continueRequest', { requestId })
      return
    }

    if (rule.delayMs) {
      await sleep(rule.delayMs)
    }

    if (rule.passthrough) {
      this._storeCapture(rule.alias, {
        alias: rule.alias,
        request: {
          url: request.url,
          method: request.method,
          headers: request.headers,
          postData: request.postData ?? null,
          body: parseJsonSafe(request.postData),
        },
        response: { passthrough: true, status: null, body: null, json: null },
        duration: rule.delayMs,
      })
      await this.connection.send('Fetch.continueRequest', { requestId })
      return
    }

    const bodyText = typeof rule.body === 'string' ? rule.body : JSON.stringify(rule.body ?? {})
    const call = {
      alias: rule.alias,
      request: {
        url: request.url,
        method: request.method,
        headers: request.headers,
        postData: request.postData ?? null,
        body: parseJsonSafe(request.postData),
      },
      response: {
        status: rule.status,
        headers: rule.headers,
        body: bodyText,
        json: parseJsonSafe(bodyText),
        mocked: true,
      },
      duration: rule.delayMs,
    }

    await this.connection.send('Fetch.fulfillRequest', {
      requestId,
      responseCode: rule.status,
      responseHeaders: rule.headers,
      body: Buffer.from(bodyText).toString('base64'),
    })

    this._storeCapture(rule.alias, call)
  }

  _storeCapture(alias, record) {
    const list = this.captured.get(alias) || []
    list.push({
      alias,
      request: record.request,
      response: record.response,
      duration: record.duration ?? 0,
    })
    this.captured.set(alias, list)
  }

  async waitFor(alias, { timeout = TIMEOUTS.DEFAULT } = {}) {
    const deadline = Date.now() + timeout

    while (Date.now() < deadline) {
      const calls = this.captured.get(alias) || []
      if (calls.length > 0) {
        return calls[calls.length - 1]
      }
      await sleep(100)
    }

    throw new Error(`Timed out waiting for network alias "${alias}" after ${timeout}ms`)
  }

  get(alias) {
    const calls = this.captured.get(alias) || []
    return calls[calls.length - 1] || null
  }

  getAll(alias) {
    return this.captured.get(alias) || []
  }
}

module.exports = { NetworkInterceptor }
