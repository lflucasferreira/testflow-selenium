const ENV_URLS = {
  local: 'http://localhost:5050',
  ci: 'http://localhost:5050',
  staging: process.env.STAGING_URL || process.env.SELENIUM_STAGING_URL,
}

function resolveConfig() {
  const envName = process.env.SELENIUM_ENV || process.env.ENV || 'local'
  let baseUrl = process.env.BASE_URL || ENV_URLS[envName] || ENV_URLS.local

  if (envName === 'staging' && !baseUrl) {
    throw new Error('Staging environment requires STAGING_URL or SELENIUM_STAGING_URL')
  }

  return {
    env: envName,
    baseUrl,
    demoEmail: process.env.SELENIUM_DEMO_EMAIL || process.env.DEMO_EMAIL || 'demo@automation.io',
    demoPassword: process.env.SELENIUM_DEMO_PASSWORD || process.env.DEMO_PASSWORD || 'Demo123!',
    headless: process.env.HEADLESS !== 'false',
    browser: process.env.BROWSER || 'chrome',
    windowWidth: Number(process.env.WINDOW_WIDTH || 1280),
    windowHeight: Number(process.env.WINDOW_HEIGHT || 800),
    retries: Number(process.env.TEST_RETRIES || (process.env.CI ? 2 : 0)),
  }
}

module.exports = { ENV_URLS, resolveConfig }
