const BasePage = require('./BasePage')

class SettingsPage extends BasePage {
  async fillName(name) {
    await this.helpers.typeByTestId('settings-name', name)
    return this
  }

  async saveProfile() {
    await this.helpers.clickByTestId('settings-save')
    return this
  }

  async toggleNotifications() {
    await this.helpers.clickByTestId('notifications-switch')
    return this
  }

  async setSlider(value) {
    await this.helpers.executeScript(
      `const el = document.querySelector('[data-testid="volume-slider"]');
       el.value = arguments[0];
       el.dispatchEvent(new Event('input', { bubbles: true }));`,
      String(value),
    )
    return this
  }

  async submitPasswordChange(current, next) {
    await this.helpers.typeByTestId('password-current', current)
    await this.helpers.typeByTestId('password-new', next)
    await this.helpers.clickByTestId('password-save')
    return this
  }

  async toggle2FA() {
    await this.helpers.clickByTestId('twofa-switch')
    return this
  }

  async copyToken() {
    await this.helpers.clickByTestId('copy-token-btn')
    return this
  }

  async rotateToken() {
    await this.helpers.clickByTestId('rotate-token-btn')
    return this
  }

  async saveWebhook(url) {
    await this.helpers.typeByTestId('webhook-url', url)
    await this.helpers.clickByTestId('save-webhook-btn')
    return this
  }

  async shouldShowSaveSuccess() {
    const result = await this.helpers.getTextByTestId('form-result')
    if (!result.toLowerCase().includes('saved')) {
      throw new Error(`Expected save success, got "${result}"`)
    }
    return this
  }

  async shouldShowNotificationsOn() {
    const status = await this.helpers.getTextByTestId('switch-status')
    const checked = await this.helpers.getAttributeByTestId('notifications-switch', 'aria-checked')
    if (status !== 'On' || checked !== 'true') {
      throw new Error('Notifications should be On')
    }
    return this
  }

  async shouldShowNotificationsOff() {
    const status = await this.helpers.getTextByTestId('switch-status')
    const checked = await this.helpers.getAttributeByTestId('notifications-switch', 'aria-checked')
    if (status !== 'Off' || checked !== 'false') {
      throw new Error('Notifications should be Off')
    }
    return this
  }

  async shouldShowPasswordError(text) {
    const result = await this.helpers.getTextByTestId('password-result')
    if (!result.includes(text)) {
      throw new Error(`Expected password error "${text}", got "${result}"`)
    }
    return this
  }

  async shouldShow2FAEnabled() {
    const status = await this.helpers.getTextByTestId('twofa-status')
    const checked = await this.helpers.getAttributeByTestId('twofa-switch', 'aria-checked')
    if (status !== 'Enabled' || checked !== 'true') {
      throw new Error('2FA should be Enabled')
    }
    return this
  }

  async shouldShowTokenResult(text) {
    const result = await this.helpers.getTextByTestId('token-result')
    if (!result.includes(text)) {
      throw new Error(`Expected token result "${text}", got "${result}"`)
    }
    return this
  }

  async shouldShowWebhookSaved() {
    const result = await this.helpers.getTextByTestId('webhook-result')
    if (!result.includes('Webhook saved')) {
      throw new Error(`Expected webhook saved, got "${result}"`)
    }
    return this
  }
}

module.exports = SettingsPage
