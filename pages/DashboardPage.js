const BasePage = require('./BasePage')

class DashboardPage extends BasePage {
  async openNewRunModal() {
    await this.helpers.clickByTestId('btn-new-run')
    await this.helpers.getByTestId('run-modal-overlay')
    return this
  }

  async selectSuite(suite) {
    await this.helpers.selectByTestId('run-suite', suite)
    return this
  }

  async selectEnvironment(env) {
    await this.helpers.selectByTestId('run-env', env)
    return this
  }

  async confirmRun() {
    await this.helpers.clickByTestId('run-modal-confirm')
    return this
  }

  async cancelRun() {
    await this.helpers.clickByTestId('run-modal-cancel')
    return this
  }

  async shouldBeLoaded() {
    await this.helpers.getByTestId('page-dashboard')
    return this
  }

  async shouldShowGreeting() {
    const greeting = await this.helpers.getTextByTestId('dash-greeting')
    if (!/Good (morning|afternoon|evening),/.test(greeting)) {
      throw new Error(`Unexpected greeting: ${greeting}`)
    }
    return this
  }

  async shouldHaveAllKpiCards() {
    for (const key of ['runs', 'passrate', 'members', 'issues']) {
      await this.helpers.getByTestId(`kpi-${key}`)
      const value = await this.helpers.getTextByTestId(`kpi-${key}-value`)
      if (!value.trim()) throw new Error(`KPI ${key} value is empty`)
    }
    return this
  }

  async shouldHaveActivityItems(count = 5) {
    const items = await this.helpers.countByTestIdPrefix('activity-item-')
    if (items !== count) {
      throw new Error(`Expected ${count} activity items, got ${items}`)
    }
    return this
  }

  async shouldShowRunModalOpen() {
    const visible = await this.helpers.isVisibleByTestId('run-modal-overlay')
    if (!visible) throw new Error('Run modal is not visible')
    return this
  }

  async shouldShowRunModalClosed() {
    const visible = await this.helpers.isVisibleByTestId('run-modal-overlay', 2000)
    if (visible) throw new Error('Run modal is still visible')
    return this
  }
}

module.exports = DashboardPage
