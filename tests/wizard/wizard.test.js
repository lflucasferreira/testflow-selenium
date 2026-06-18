const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')
const { WizardDataFactory } = require('../../support/factories')
const WizardPage = require('../../pages/WizardPage')

describe('Wizard @regression — multi-step flow', function () {
  let wizard

  beforeEach(async function () {
    const helpers = getHelpers()
    wizard = new WizardPage(helpers)
    await visitWithSession(helpers, '/web/wizard.html')
    await helpers.getByTestId('page-wizard')
  })

  it('completes all wizard sections @critical', async function () {
    this.timeout(60000)
    const helpers = getHelpers()
    const personal = WizardDataFactory.createPersonalStep()
    const prefs = WizardDataFactory.createPreferencesStep()

    await wizard.completeStep1(personal)
    await wizard.advance()
    await wizard.completeStep2(prefs)
    await wizard.advance()
    await helpers.getByTestId('wizard-review')
    const reviewName = await helpers.getTextByTestId('review-name')
    expect(reviewName).to.include(personal.name)
    await wizard.advance()
    await helpers.getByTestId('wizard-success')
    const successMessage = await helpers.getTextByTestId('wizard-success-message')
    expect(successMessage.trim()).to.not.be.empty
  })

  it('shows step 1 by default @smoke', async function () {
    await getHelpers().getByTestId('wizard-panel-1')
    const step = await getHelpers().getByTestId('wizard-step-1')
    const className = await step.getAttribute('class')
    expect(className).to.include('active')
  })

  it('validates required fields on step 1', async function () {
    await getHelpers().clickByTestId('wizard-next')
    await getHelpers().getByTestId('wizard-step1-error')
  })

  it('navigates back from step 2 to step 1', async function () {
    const personal = WizardDataFactory.createPersonalStep()
    await wizard.completeStep1(personal)
    await wizard.advance()
    await wizard.goBack()
    await getHelpers().getByTestId('wizard-panel-1')
  })
})
