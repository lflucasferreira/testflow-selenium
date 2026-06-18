const ENDPOINT = '/api/auth/login'

function interceptLogin(net) {
  return net.spy('POST', ENDPOINT, { alias: 'loginApi' })
}

function interceptGetUsers(net) {
  return net.spy('GET', /\/api\/users/, { alias: 'getUsers' })
}

function interceptInvite(net) {
  return net.spy('POST', /\/api\//, { alias: 'inviteApi' })
}

function interceptPutUser(net) {
  return net.spy('PUT', /\/api\//, { alias: 'putUser' })
}

function interceptPatchUser(net) {
  return net.spy('PATCH', /\/api\//, { alias: 'patchUser' })
}

function interceptPasswordChange(net) {
  return net.spy('POST', /\/api\//, { alias: 'passwordChange' })
}

function interceptRotateToken(net) {
  return net.spy(null, /\/api\//, { alias: 'rotateRequest' })
}

function stubLoginFailure(net, statusCode = 500) {
  return net.mock('POST', ENDPOINT, {
    alias: 'loginFail',
    status: statusCode,
    body: { error: 'Internal Server Error' },
  })
}

function stubEmptyUsersList(net) {
  return net.mock('GET', /\/api\/users/, {
    alias: 'emptyUsers',
    status: 200,
    body: { users: [], total: 0 },
  })
}

function mockApiGet(net, fixturePath, urlMatcher, alias) {
  const normalized = fixturePath.endsWith('.json') ? fixturePath : `${fixturePath}.json`
  const safeAlias =
    alias || `mock_${normalized.replace(/\//g, '_').replace(/\.json$/, '')}`
  return net.mock('GET', urlMatcher, {
    alias: safeAlias,
    fixture: normalized,
  })
}

function interceptSlowApi(net, delayMs = 1500) {
  return net.mock('GET', /\/api\/slow/, {
    alias: 'slowApi',
    passthrough: true,
    delayMs,
  })
}

module.exports = {
  ENDPOINT,
  interceptLogin,
  interceptGetUsers,
  interceptInvite,
  interceptPutUser,
  interceptPatchUser,
  interceptPasswordChange,
  interceptRotateToken,
  stubLoginFailure,
  stubEmptyUsersList,
  mockApiGet,
  interceptSlowApi,
}
