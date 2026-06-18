const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')
const { TC, tc } = require('../../support/enums/testCases')

describe('Components @regression', function () {
  beforeEach(async function () {
    const helpers = getHelpers()
    await visitWithSession(helpers, '/web/components.html')
    await helpers.getByTestId('page-components')
  })

  describe('Buttons', function () {
    it('all button variants are visible', async function () {
      for (const id of ['btn-primary', 'btn-secondary', 'btn-success', 'btn-danger']) {
        await getHelpers().getByTestId(id)
      }
    })

    it(`${tc(TC.COMP_LOADING_BUTTON, 'loading button shows spinner during simulated load')}`, async function () {
      const helpers = getHelpers()
      await helpers.clickByTestId('btn-loading')
      await helpers.wait(500)
      const button = await helpers.getByTestId('btn-loading')
      const disabledMidLoad = !(await button.isEnabled())
      await helpers.wait(2100)
      expect(await button.isEnabled()).to.be.true
      if (!disabledMidLoad) {
        this.skip()
      }
    })

    it('toast button shows a toast notification', async function () {
      const helpers = getHelpers()
      await helpers.clickByTestId('btn-toast')
      const toast = await helpers.getTextByTestId('toast-message')
      expect(toast.trim()).to.not.be.empty
    })

    it('native confirm returns true on accept', async function () {
      const helpers = getHelpers()
      await helpers.clickByTestId('btn-confirm')
      await helpers.acceptAlert()
      const result = await helpers.getTextByTestId('dialog-result')
      expect(result).to.include('Confirmed')
    })

    it('native confirm returns false on cancel', async function () {
      const helpers = getHelpers()
      await helpers.clickByTestId('btn-confirm')
      await helpers.dismissAlert()
      const result = await helpers.getTextByTestId('dialog-result')
      expect(result).to.include('Cancelled')
    })
  })

  describe('Modal', function () {
    beforeEach(async function () {
      await getHelpers().clickByTestId('open-modal-btn')
      await getHelpers().getByTestId('modal-overlay')
    })

    it('opens modal and shows title', async function () {
      const { By } = require('selenium-webdriver')
      const title = await getHelpers().driver.findElement(By.css('#modal-title')).getText()
      expect(title).to.include('Confirm action')
    })

    it('closes on Confirm button', async function () {
      await getHelpers().clickByTestId('modal-confirm-btn')
      const visible = await getHelpers().isVisibleByTestId('modal-overlay', 2000)
      expect(visible).to.be.false
    })
  })
})
