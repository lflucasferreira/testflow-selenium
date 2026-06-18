const { expect } = require('chai')
const { getConfig, TIMEOUTS } = require('../../support/driver')
const { createAuthSession, visitWithSession } = require('../../support/auth')
const { publicRequest } = require('../../support/api')
const { validateWithSchema } = require('../../support/schemaValidator')
const { loadFixture } = require('../../support/api')
const { TC, tc } = require('../../support/enums/testCases')

const PAGES = [
  { path: '/web/dashboard.html', testId: 'page-dashboard', title: 'Dashboard', tcId: TC.SMOKE_DASHBOARD },
  { path: '/web/team.html', testId: 'page-team', title: 'Team', tcId: TC.SMOKE_TEAM },
  { path: '/web/settings.html', testId: 'page-settings', title: 'Settings', tcId: TC.SMOKE_SETTINGS },
  { path: '/web/components.html', testId: 'page-components', title: 'Components', tcId: TC.SMOKE_COMPONENTS },
  { path: '/web/activity.html', testId: 'page-activity', title: 'Activity', tcId: TC.SMOKE_ACTIVITY },
  { path: '/web/advanced.html', testId: 'page-advanced', title: 'Advanced', tcId: TC.SMOKE_ADVANCED },
  { path: '/web/wizard.html', testId: 'page-wizard', title: 'Wizard', tcId: TC.SMOKE_WIZARD },
  { path: '/web/states.html', testId: 'page-states', title: 'UI States', tcId: TC.SMOKE_STATES },
]

describe('Smoke @smoke @regression — page navigation', function () {
  beforeEach(async function () {
    const helpers = getHelpers()
    await createAuthSession(helpers)
  })

  PAGES.forEach(({ path, testId, title, tcId }) => {
    it(`${tc(tcId, `${title} page loads without error`)} @smoke`, async function () {
      const helpers = getHelpers()
      const config = getConfig()
      await helpers.driver.get(`${config.baseUrl}${path}`)
      await helpers.getByTestId(testId)
      const pageTitle = await helpers.getTitle()
      expect(pageTitle).to.include(title)
    })
  })
})

describe('Smoke @smoke @regression — sidebar navigation', function () {
  beforeEach(async function () {
    const helpers = getHelpers()
    await visitWithSession(helpers, '/web/dashboard.html')
    await helpers.getByTestId('page-dashboard')
  })

  it(`${tc(TC.SMOKE_NAV_TEAM, 'navigates from dashboard to team via sidebar')} @smoke @critical`, async function () {
    const helpers = getHelpers()
    await helpers.clickByTestId('nav-team')
    await helpers.driver.wait(async () => {
      const url = await helpers.getCurrentUrl()
      return url.includes('/web/team.html')
    }, TIMEOUTS.DEFAULT)
    await helpers.getByTestId('page-team')
  })

  it(`${tc(TC.SMOKE_NAV_ACTIVE, 'highlights the active nav link')} @smoke`, async function () {
    const helpers = getHelpers()
    const nav = await helpers.getByTestId('nav-dashboard')
    const className = await nav.getAttribute('class')
    expect(className).to.include('active')
  })

  it(`${tc(TC.SMOKE_LOGOUT, 'logout clears session and redirects to login')} @critical`, async function () {
    const helpers = getHelpers()
    await helpers.clickByTestId('nav-logout')
    await helpers.driver.wait(async () => {
      const url = await helpers.getCurrentUrl()
      return url.includes('/web/index.html') || url.includes('/web/login.html')
    }, TIMEOUTS.DEFAULT)
    const url = await helpers.getCurrentUrl()
    expect(url).to.satisfy((u) => u.includes('/web/index.html') || u.includes('/web/login.html'))
    const auth = await helpers.readSessionStorage('sandbox-auth')
    expect(auth).to.be.null
  })
})

describe('Smoke @smoke @api @regression — API health', function () {
  it(`${tc(TC.SMOKE_HEALTH, 'GET /health returns 200')} @smoke @api`, async function () {
    const res = await publicRequest('/health')
    expect(res.status).to.equal(200)
  })

  it(`${tc(TC.SMOKE_AUTH_LOGIN, 'POST /api/auth/login returns token')} @smoke @api @critical`, async function () {
    const config = getConfig()
    const res = await publicRequest('/api/auth/login', {
      method: 'POST',
      body: { email: config.demoEmail, password: config.demoPassword },
    })
    expect(res.status).to.equal(200)
    validateWithSchema(res.body, loadFixture('schemas/auth-login.json'))
    if (res.body.user?.email) {
      expect(res.body.user.email).to.equal(config.demoEmail)
    }
  })

  it(`${tc(TC.SMOKE_USERS_LIST, 'GET /api/users returns user array')} @smoke @api`, async function () {
    const res = await publicRequest('/api/users')
    expect(res.status).to.equal(200)
    validateWithSchema(res.body, loadFixture('schemas/users-list.json'))
  })

  it(`${tc(TC.SMOKE_ERROR_404, 'GET /api/errors/404 returns 404 status')}`, async function () {
    const res = await publicRequest('/api/errors/404')
    expect(res.status).to.equal(404)
  })

  it(`${tc(TC.SMOKE_ERROR_422, 'GET /api/errors/422 returns 422 status')}`, async function () {
    const res = await publicRequest('/api/errors/422')
    expect(res.status).to.equal(422)
  })
})
