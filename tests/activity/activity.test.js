const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')

describe('Activity @regression — dynamic UI interactions', function () {
  beforeEach(async function () {
    const helpers = getHelpers()
    await visitWithSession(helpers, '/web/activity.html')
    await helpers.getByTestId('page-activity')
  })

  it('fetches users via API button @smoke @api', async function () {
    const helpers = getHelpers()
    await helpers.clickByTestId('fetch-users-btn')
    const result = await helpers.getTextByTestId('api-result')
    expect(result.trim()).to.not.be.empty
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
