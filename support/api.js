const fs = require('fs')
const path = require('path')
const { getConfig } = require('./driver')

async function apiRequest(options = {}) {
  const config = getConfig()
  const loginResponse = await fetch(`${config.baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: config.demoEmail,
      password: config.demoPassword,
    }),
  })

  const loginBody = await loginResponse.json()
  const correlationId = String(Math.floor(Math.random() * 1e16))

  const response = await fetch(`${config.baseUrl}${options.url}`, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${loginBody.token}`,
      'Correlation-Id': correlationId,
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const text = await response.text()
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = text
  }

  return {
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    body,
    duration: 0,
  }
}

async function publicRequest(url, options = {}) {
  const config = getConfig()
  const start = Date.now()
  const response = await fetch(`${config.baseUrl}${url}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const text = await response.text()
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = text
  }

  return {
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    body,
    duration: Date.now() - start,
  }
}

function loadFixture(relativePath) {
  const filePath = path.join(process.cwd(), 'fixtures', relativePath)
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

module.exports = { apiRequest, publicRequest, loadFixture }
