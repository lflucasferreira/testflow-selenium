const { getConfig } = require('../support/driver')

class BasePage {
  constructor(helpers) {
    this.helpers = helpers
    this.config = getConfig()
  }

  async visit(path) {
    await this.helpers.driver.get(`${this.config.baseUrl}${path}`)
    await this.helpers.skipOnboardingTour()
    return this
  }
}

module.exports = BasePage
