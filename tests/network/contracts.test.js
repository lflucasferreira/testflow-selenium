const { expect } = require('chai')
const { getConfig } = require('../../support/driver')
const { clearSession, visitWithSession } = require('../../support/auth')
const LoginPage = require('../../pages/LoginPage')
const { loadFixture } = require('../../support/api')
const { ENDPOINT } = require('../../support/network/presets')
const { stubLoginFailure } = require('../../support/network/presets')
const {
  waitForIntercept,
  assertRequestStatus,
  assertResponseSchema,
  parseRequestBody,
} = require('../../support/network/assertions')

describe('Network contracts @api @regression — hard payload validation', function () {
  let loginPage

  beforeEach(async function () {
    const helpers = getHelpers()
    await clearSession(helpers)
    loginPage = new LoginPage(helpers)
    await loginPage.open()
  })

  it('API toggle sends POST with correct payload and token response @critical', async function () {
    const helpers = getHelpers()
    const config = getConfig()
    const schema = loadFixture('schemas/auth-login.json')

    helpers.net.spy('POST', ENDPOINT, { alias: 'loginCall' })

    await loginPage.toggleUseApi()
    await loginPage.loginWith(config.demoEmail, config.demoPassword)

    const call = await waitForIntercept(helpers.net, 'loginCall')
    const body = parseRequestBody(call)
    expect(body.email).to.equal(config.demoEmail)
    assertRequestStatus(call, 200)
    assertResponseSchema(call, schema)
  })

  it('GET users intercept validates users-list schema @api', async function () {
    const helpers = getHelpers()
    const schema = loadFixture('schemas/users-list.json')

    await visitWithSession(helpers, '/web/activity.html')
    await helpers.getByTestId('page-activity')

    helpers.net.spy('GET', /\/api\/users/, { alias: 'usersContract' })
    await helpers.clickByTestId('fetch-users-btn')

    const call = await waitForIntercept(helpers.net, 'usersContract')
    assertRequestStatus(call, 200)
    assertResponseSchema(call, schema)
  })

  it('mocked login failure returns forced status without schema token @api', async function () {
    const helpers = getHelpers()
    const config = getConfig()

    await stubLoginFailure(helpers.net, 500)
    await loginPage.toggleUseApi()
    await loginPage.loginWith(config.demoEmail, config.demoPassword)

    const call = await waitForIntercept(helpers.net, 'loginFail')
    assertRequestStatus(call, 500)
    expect(call.response.json).to.have.property('error')
  })
})
