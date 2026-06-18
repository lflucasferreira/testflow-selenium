const { Builder } = require('selenium-webdriver')
const chrome = require('selenium-webdriver/chrome')
const { resolveConfig } = require('../config/env')
const { TIMEOUTS } = require('./enums/timeouts')

let driverInstance = null
const config = resolveConfig()

async function createDriver() {
  const options = new chrome.Options()

  if (config.headless) {
    options.addArguments('--headless=new')
  }

  options.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    `--window-size=${config.windowWidth},${config.windowHeight}`,
  )

  const driver = await new Builder()
    .forBrowser(config.browser)
    .setChromeOptions(options)
    .build()

  await driver.manage().setTimeouts({
    implicit: 0,
    pageLoad: TIMEOUTS.PAGE_LOAD,
    script: TIMEOUTS.DEFAULT,
  })

  await driver.manage().window().setRect({
    width: config.windowWidth,
    height: config.windowHeight,
  })

  return driver
}

async function getDriver() {
  if (!driverInstance) {
    driverInstance = await createDriver()
  }
  return driverInstance
}

async function quitDriver() {
  if (driverInstance) {
    await driverInstance.quit()
    driverInstance = null
  }
}

function getConfig() {
  return config
}

module.exports = {
  createDriver,
  getDriver,
  quitDriver,
  getConfig,
  TIMEOUTS,
}
