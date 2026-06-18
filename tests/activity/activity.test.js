const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')
const {
  interceptGetUsers,
  interceptSlowApi,
  mockApiGet,
} = require('../../support/network/presets')
const {
  waitForIntercept,
  assertRequestStatus,
} = require('../../support/network/assertions')

describe('Activity @regression — dynamic UI interactions', function () {
  beforeEach(async function () {
    const helpers = getHelpers()
    await visitWithSession(helpers, '/web/activity.html')
    await helpers.getByTestId('page-activity')
  })

  it('fetches users via API button @smoke @api', async function () {
    const helpers = getHelpers()
    interceptGetUsers(helpers.net)

    await helpers.clickByTestId('fetch-users-btn')
    const call = await waitForIntercept(helpers.net, 'getUsers')
    assertRequestStatus(call, 200)

    const result = await helpers.getTextByTestId('api-result')
    expect(result.trim()).to.not.be.empty
  })

  it('handles slow API with intercept delay @api', async function () {
    const helpers = getHelpers()
    await interceptSlowApi(helpers.net, 1500)

    await helpers.clickByTestId('fetch-slow-btn')
    await waitForIntercept(helpers.net, 'slowApi')

    await helpers.getByTestId('api-result')
  })

  it('uses mockApiGet with empty users fixture @api', async function () {
    const helpers = getHelpers()
    await mockApiGet(helpers.net, 'users/empty-list', /\/api\/users/)

    await helpers.clickByTestId('fetch-users-btn')
    await waitForIntercept(helpers.net, 'mock_users_empty-list')

    const result = await helpers.getTextByTestId('api-result')
    expect(result).to.include('Fetched 0 users')
  })

  it('increments and decrements counter', async function () {
    const helpers = getHelpers()
    await helpers.clickByTestId('counter-increment')
    await helpers.clickByTestId('counter-increment')
    let value = await helpers.getTextByTestId('counter-value')
    expect(value).to.include('2')
    await helpers.clickByTestId('counter-decrement')
    value = await helpers.getTextByTestId('counter-value')
    expect(value).to.include('1')
    await helpers.clickByTestId('counter-reset')
    value = await helpers.getTextByTestId('counter-value')
    expect(value).to.include('0')
  })

  it('loads dynamic content section', async function () {
    const helpers = getHelpers()
    await helpers.clickByTestId('load-dynamic-btn')
    const content = await helpers.getTextByTestId('dynamic-content')
    expect(content.trim()).to.not.be.empty
  })
})
