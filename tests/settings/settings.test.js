const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')
const SettingsPage = require('../../pages/SettingsPage')
const {
  interceptPasswordChange,
  interceptRotateToken,
} = require('../../support/network/presets')
const {
  assertRequestBodyKeys,
  assertRequestStatus,
  assertResponseHasToken,
} = require('../../support/network/assertions')

describe('Settings @regression', function () {
  let settings

  beforeEach(async function () {
    const helpers = getHelpers()
    settings = new SettingsPage(helpers)
    await visitWithSession(helpers, '/web/settings.html')
    await helpers.getByTestId('page-settings')
  })

  describe('Profile section', function () {
    it('shows pre-filled values for name and email', async function () {
      const name = await getHelpers().getValueByTestId('settings-name')
      const email = await getHelpers().getValueByTestId('settings-email')
      expect(name).to.equal('Demo User')
      expect(email).to.equal('demo@automation.io')
    })

    it('saves profile and shows success message @smoke @critical', async function () {
      await settings.fillName('Demo User Updated')
      await settings.saveProfile()
      await settings.shouldShowSaveSuccess()
    })

    it('allows changing the timezone select', async function () {
      const helpers = getHelpers()
      await helpers.selectByTestId('settings-timezone', 'brt')
      const value = await helpers.getValueByTestId('settings-timezone')
      expect(value).to.equal('brt')
    })
  })

  describe('Notifications section', function () {
    it('push notifications start as Off', async function () {
      await settings.shouldShowNotificationsOff()
    })

    it('toggles notifications On', async function () {
      await settings.toggleNotifications()
      await settings.shouldShowNotificationsOn()
    })

    it('volume slider updates the displayed value', async function () {
      await settings.setSlider(75)
      const value = await getHelpers().getTextByTestId('volume-value')
      expect(value).to.equal('75')
    })
  })

  describe('Security — password change', function () {
    it('shows error when both password fields are empty', async function () {
      await getHelpers().clickByTestId('password-save')
      await settings.shouldShowPasswordError('required')
    })

    it('shows error when new password is too short', async function () {
      await settings.submitPasswordChange('Demo123!', 'short')
      await settings.shouldShowPasswordError('8 characters')
    })

    it('shows success when a valid new password is provided', async function () {
      await settings.submitPasswordChange('Demo123!', 'NewPass123!')
      const result = await getHelpers().getTextByTestId('password-result')
      expect(result.toLowerCase()).to.include('updated')
    })

    it('password change request contains currentPassword and newPassword when API-driven @api', async function () {
      const helpers = getHelpers()
      interceptPasswordChange(helpers.net)

      await settings.submitPasswordChange('Demo123!', 'NewPass123!')
      const result = await helpers.getTextByTestId('password-result')
      expect(result.toLowerCase()).to.include('updated')

      const call = helpers.net.get('passwordChange')
      if (call) {
        const body = assertRequestBodyKeys(call, ['currentPassword', 'newPassword'])
        expect(body.newPassword).to.equal('NewPass123!')
      }
    })
  })

  describe('Security — 2FA', function () {
    it('starts as Disabled', async function () {
      const status = await getHelpers().getTextByTestId('twofa-status')
      const checked = await getHelpers().getAttributeByTestId('twofa-switch', 'aria-checked')
      expect(status).to.equal('Disabled')
      expect(checked).to.equal('false')
    })

    it('enables 2FA on toggle', async function () {
      await settings.toggle2FA()
      await settings.shouldShow2FAEnabled()
    })
  })

  describe('Integrations — API token', function () {
    it('displays the API token', async function () {
      const token = await getHelpers().getTextByTestId('api-key-display')
      expect(token.trim()).to.not.be.empty
    })

    it('shows "Copied" feedback when Copy is clicked', async function () {
      await settings.copyToken()
      await settings.shouldShowTokenResult('Copied')
    })

    it('generates a new token on Rotate', async function () {
      const original = await getHelpers().getTextByTestId('api-key-display')
      await settings.rotateToken()
      const rotated = await getHelpers().getTextByTestId('api-key-display')
      expect(rotated).to.not.equal(original)
    })

    it('rotate token triggers a request with token response when API-driven @api', async function () {
      const helpers = getHelpers()
      interceptRotateToken(helpers.net)

      await settings.rotateToken()

      const call = helpers.net.get('rotateRequest')
      if (call) {
        assertRequestStatus(call, 200)
        assertResponseHasToken(call)
      }
    })
  })

  describe('Integrations — Webhook', function () {
    it('saves a valid webhook URL', async function () {
      await settings.saveWebhook('https://ci.example.com/webhook')
      await settings.shouldShowWebhookSaved()
    })

    it('shows error when webhook URL is empty', async function () {
      await getHelpers().clickByTestId('save-webhook-btn')
      const result = await getHelpers().getTextByTestId('webhook-result')
      expect(result).to.include('Enter a URL')
    })
  })
})
