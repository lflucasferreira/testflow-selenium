const BasePage = require('./BasePage')

class LoginPage extends BasePage {
  async open() {
    await this.helpers.driver.get(`${this.config.baseUrl}/web/login.html`)
    await this.helpers.skipOnboardingTour()
    return this
  }

  async fillEmail(email) {
    await this.helpers.typeByTestId('login-email', email)
    return this
  }

  async fillPassword(password) {
    await this.helpers.typeByTestId('login-password', password)
    return this
  }

  async submit() {
    await this.helpers.clickByTestId('login-submit')
    return this
  }

  async loginWith(email, password) {
    await this.fillEmail(email)
    await this.fillPassword(password)
    return this.submit()
  }

  async toggleUseApi() {
    const checkbox = await this.helpers.getLocatedByTestId('login-use-api')
    await this.helpers.executeScript('arguments[0].click();', checkbox)
    return this
  }

  async toggleRememberMe() {
    await this.helpers.clickByTestId('login-remember')
    return this
  }

  async shouldBeOnLoginPage() {
    const url = await this.helpers.getCurrentUrl()
    if (!url.includes('/web/login.html')) {
      throw new Error(`Expected login page, got ${url}`)
    }
    return this
  }

  async shouldShowError(text) {
    const message = await this.helpers.getTextByTestId('login-result')
    if (!message.includes(text)) {
      throw new Error(`Expected error "${text}", got "${message}"`)
    }
    return this
  }

  async shouldRedirectToDashboard() {
    await this.helpers.getByTestId('page-dashboard')
    const url = await this.helpers.getCurrentUrl()
    if (!url.includes('/web/dashboard.html')) {
      throw new Error(`Expected dashboard, got ${url}`)
    }
    return this
  }
}

module.exports = LoginPage
