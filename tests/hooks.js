const fs = require('fs')
const { getDriver, quitDriver } = require('../support/driver')
const { Helpers } = require('../support/helpers')
const { clearAuthCache } = require('../support/auth')
const { NetworkInterceptor } = require('../support/network/NetworkInterceptor')

async function attachFailureScreenshot(filePath) {
  if (!process.env.CI) return

  try {
    const { attachment } = require('allure-js-commons')
    await attachment('Failure screenshot', fs.readFileSync(filePath), 'image/png')
  } catch {
    // allure-mocha not active in local mochawesome runs
  }
}

let helpers = null

function getHelpers() {
  if (!helpers) {
    throw new Error('WebDriver helpers not initialized — run inside Mocha hooks')
  }
  return helpers
}

global.getHelpers = getHelpers

module.exports = {
  mochaHooks: {
    async beforeAll() {
      const driver = await getDriver()
      helpers = new Helpers(driver)
      helpers.net = await NetworkInterceptor.attach(driver)
    },

    async beforeEach() {
      await helpers.net.reset()
      const url = await helpers.getCurrentUrl()
      if (url.startsWith('http')) {
        await helpers.skipOnboardingTour()
      }
    },

    async afterEach() {
      if (this.currentTest?.state === 'failed') {
        const name = this.currentTest.title.replace(/[^a-z0-9-_]/gi, '_').slice(0, 80)
        const filePath = await helpers.takeScreenshot(`failed-${name}`)
        await attachFailureScreenshot(filePath)
      }
    },

    async afterAll() {
      clearAuthCache()
      await quitDriver()
      helpers = null
    },
  },
  getHelpers,
}
