const BasePage = require('./BasePage')

class WizardPage extends BasePage {
  async completeStep1({ name, email, dob, country }) {
    await this.helpers.typeByTestId('wizard-name', name)
    await this.helpers.typeByTestId('wizard-email', email)
    await this.helpers.setValueByTestId('wizard-dob', dob)
    await this.helpers.selectByTestId('wizard-country', country)
    return this
  }

  async checkWizardInput(testId) {
    await this.helpers.driver.executeScript(
      `const el = document.querySelector('[data-testid="' + arguments[0] + '"]');
       el.scrollIntoView({ block: 'center' });
       if (!el.checked) el.click();`,
      testId,
    )
  }

  async completeStep2({ framework = 'cypress', role = 'qa', experience = '3' } = {}) {
    await this.helpers.driver.wait(async () => {
      const step = await this.helpers.getLocatedByTestId('wizard-step-2')
      const cls = await step.getAttribute('class')
      return cls.includes('active') || cls.includes('done')
    }, 8000)
    await this.checkWizardInput(`wizard-fw-${framework}`)
    await this.checkWizardInput(`wizard-role-${role}`)
    await this.helpers.driver.executeScript(
      `const el = document.querySelector('[data-testid="wizard-experience"]');
       el.value = arguments[0];
       el.dispatchEvent(new Event('input', { bubbles: true }));`,
      String(experience),
    )
    await this.checkWizardInput('wizard-terms')
    await this.checkWizardInput('wizard-newsletter')
    return this
  }

  async advance() {
    await this.helpers.clickByTestId('wizard-next')
    return this
  }

  async goBack() {
    await this.helpers.clickByTestId('wizard-back')
    return this
  }
}

module.exports = WizardPage
