const { getConfig } = require('./driver')

let cachedAuth = null

async function clearSession(helpers) {
  const config = getConfig()
  await helpers.driver.get(`${config.baseUrl}/web/index.html`)
  await helpers.executeScript('sessionStorage.clear();')
  clearAuthCache()
}

async function loginViaApi(helpers, email, password) {
  const config = getConfig()
  const credentials = {
    email: email || config.demoEmail,
    password: password || config.demoPassword,
  }

  const response = await fetch(`${config.baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  if (!response.ok) {
    throw new Error(`API login failed with status ${response.status}`)
  }

  const body = await response.json()
  cachedAuth = {
    email: credentials.email,
    name: body.user?.name ?? 'Demo User',
    token: body.token,
  }

  return cachedAuth
}

async function seedAuthSession(helpers) {
  const auth = cachedAuth || await loginViaApi(helpers)
  await helpers.executeScript(
    `sessionStorage.setItem('sandbox-auth', arguments[0]);
     sessionStorage.setItem('sandbox-token', arguments[1]);`,
    JSON.stringify(auth),
    auth.token,
  )
  return auth
}

async function loginViaUI(helpers, email, password) {
  const config = getConfig()
  await clearSession(helpers)
  await helpers.driver.get(`${config.baseUrl}/web/login.html`)
  await helpers.skipOnboardingTour()
  await helpers.typeByTestId('login-email', email || config.demoEmail)
  await helpers.typeByTestId('login-password', password || config.demoPassword)
  await helpers.clickByTestId('login-submit')
  await helpers.getByTestId('page-dashboard')
}

async function visitWithSession(helpers, path = '/web/dashboard.html') {
  const config = getConfig()
  await helpers.driver.get(`${config.baseUrl}/web/login.html`)
  await helpers.skipOnboardingTour()
  await seedAuthSession(helpers)
  await helpers.driver.get(`${config.baseUrl}${path}`)
  await helpers.skipOnboardingTour()
}

async function createAuthSession(helpers) {
  const config = getConfig()
  await helpers.driver.get(`${config.baseUrl}/web/login.html`)
  await helpers.skipOnboardingTour()
  await seedAuthSession(helpers)
  await helpers.driver.get(`${config.baseUrl}/web/dashboard.html`)
  await helpers.getByTestId('page-dashboard')
}

async function visitAuthenticated(helpers, path) {
  const config = getConfig()
  await helpers.driver.get(`${config.baseUrl}${path}`)
  await seedAuthSession(helpers)
  await helpers.driver.navigate().refresh()
  await helpers.skipOnboardingTour()
}

function clearAuthCache() {
  cachedAuth = null
}

module.exports = {
  clearSession,
  loginViaApi,
  seedAuthSession,
  loginViaUI,
  visitWithSession,
  createAuthSession,
  visitAuthenticated,
  clearAuthCache,
}
