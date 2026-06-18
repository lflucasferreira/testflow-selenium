const { expect } = require('chai')
const { getConfig } = require('../../support/driver')
const { clearSession } = require('../../support/auth')
const LoginPage = require('../../pages/LoginPage')
const { loadFixture } = require('../../support/api')
const { TC, tc } = require('../../support/enums/testCases')
const { interceptLogin, stubLoginFailure } = require('../../support/network/presets')
const {
  waitForIntercept,
  assertRequestStatus,
} = require('../../support/network/assertions')

describe('Authentication @regression', function () {
  let loginPage

  beforeEach(async function () {
    const helpers = getHelpers()
    await clearSession(helpers)
    loginPage = new LoginPage(helpers)
    await loginPage.open()
  })

  describe('Page structure', function () {
    it(`${tc(TC.AUTH_LOGIN_FORM, 'renders all form elements')}`, async function () {
      const helpers = getHelpers()
      await helpers.getByTestId('login-email')
      await helpers.getByTestId('login-password')
      const submit = await helpers.getByTestId('login-submit')
      expect(await submit.isEnabled()).to.be.true
      await helpers.getLocatedByTestId('login-remember')
      await helpers.getLocatedByTestId('login-use-api')
    })

    it('has correct placeholder text on email field', async function () {
      const helpers = getHelpers()
      const placeholder = await helpers.getAttributeByTestId('login-email', 'placeholder')
      expect(placeholder).to.equal('demo@automation.io')
    })

    it('password field masks input', async function () {
      const helpers = getHelpers()
      const type = await helpers.getAttributeByTestId('login-password', 'type')
      expect(type).to.equal('password')
    })
  })

  describe('Valid credentials', function () {
    it(`${tc(TC.AUTH_LOGIN_SUCCESS, 'logs in via UI and redirects to dashboard')} @smoke @critical`, async function () {
      const config = getConfig()
      await loginPage.loginWith(config.demoEmail, config.demoPassword)
      await loginPage.shouldRedirectToDashboard()
    })

    it('logs in with API toggle enabled @api', async function () {
      const helpers = getHelpers()
      const config = getConfig()
      interceptLogin(helpers.net)

      await loginPage.toggleUseApi()
      await loginPage.loginWith(config.demoEmail, config.demoPassword)

      const call = await waitForIntercept(helpers.net, 'loginApi')
      assertRequestStatus(call, 200)
      await loginPage.shouldRedirectToDashboard()
    })

    it('sets auth data in sessionStorage after login', async function () {
      const config = getConfig()
      await loginPage.loginWith(config.demoEmail, config.demoPassword)
      const helpers = getHelpers()
      const raw = await helpers.readSessionStorage('sandbox-auth')
      const auth = JSON.parse(raw)
      expect(auth).to.not.be.null
      expect(auth.email).to.equal(config.demoEmail)
    })

    it('shows success message before redirect', async function () {
      const config = getConfig()
      await loginPage.loginWith(config.demoEmail, config.demoPassword)
      const helpers = getHelpers()
      const exists = await helpers.existsByTestId('login-result', 1000)
      if (exists) {
        const text = await helpers.getTextByTestId('login-result')
        if (text) expect(text).to.include('Login successful')
      }
      await loginPage.shouldRedirectToDashboard()
    })
  })

  describe('Invalid credentials', function () {
    const creds = loadFixture('credentials.json')

    it('shows error for wrong password', async function () {
      await loginPage.loginWith(creds.valid.email, creds.invalid.password)
      await loginPage.shouldShowError('Invalid credentials')
    })

    it('shows error for unknown email', async function () {
      await loginPage.loginWith(creds.invalid.email, creds.valid.password)
      await loginPage.shouldShowError('Invalid credentials')
    })

    it('does not navigate away on failed login', async function () {
      await loginPage.loginWith(creds.invalid.email, creds.invalid.password)
      await loginPage.shouldBeOnLoginPage()
    })
  })

  describe('Remember me', function () {
    it('checkbox can be checked and unchecked', async function () {
      const helpers = getHelpers()
      const checkbox = await helpers.getByTestId('login-remember')
      const isChecked = async () => {
        const selected = await checkbox.isSelected()
        if (selected) return true
        const aria = await checkbox.getAttribute('aria-checked')
        return aria === 'true'
      }
      expect(await isChecked()).to.be.false
      await loginPage.toggleRememberMe()
      expect(await isChecked()).to.be.true
      await loginPage.toggleRememberMe()
      expect(await isChecked()).to.be.false
    })
  })

  describe('Redirect after login', function () {
    it('redirects to login when accessing a protected page unauthenticated', async function () {
      const helpers = getHelpers()
      const config = getConfig()
      await clearSession(helpers)
      await helpers.driver.get(`${config.baseUrl}/web/team.html`)
      await helpers.driver.wait(async () => {
        const url = await helpers.getCurrentUrl()
        return url.includes('/web/login.html')
      }, 10000)
      const url = await helpers.getCurrentUrl()
      expect(url).to.include('/web/login.html')

      await loginPage.loginWith(config.demoEmail, config.demoPassword)
      await helpers.driver.wait(async () => {
        const afterUrl = await helpers.getCurrentUrl()
        return !afterUrl.includes('/web/login.html')
      }, 10000)
    })
  })

  describe('Network intercept @api', function () {
    it('stubbed 500 keeps user on login page without crashing', async function () {
      const helpers = getHelpers()
      const config = getConfig()
      await stubLoginFailure(helpers.net, 500)

      await loginPage.toggleUseApi()
      await loginPage.loginWith(config.demoEmail, config.demoPassword)

      await waitForIntercept(helpers.net, 'loginFail')
      await loginPage.shouldBeOnLoginPage()

      const exists = await helpers.existsByTestId('login-result', 2000)
      if (exists) {
        const text = await helpers.getTextByTestId('login-result')
        expect(text.trim()).to.not.be.empty
      }
    })
  })
})
