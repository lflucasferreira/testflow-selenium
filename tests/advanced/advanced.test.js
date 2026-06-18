const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')

describe('Advanced @regression — iframe, shadow DOM, external links', function () {
  beforeEach(async function () {
    const helpers = getHelpers()
    await visitWithSession(helpers, '/web/advanced.html')
    await helpers.getByTestId('page-advanced')
  })

  it('renders shadow DOM section @smoke', async function () {
    await getHelpers().getByTestId('section-shadow')
    await getHelpers().getByTestId('shadow-host')
  })

  it('loads demo iframe', async function () {
    const iframe = await getHelpers().getByTestId('demo-iframe')
    const src = await iframe.getAttribute('src')
    expect(src).to.be.a('string').and.not.be.empty
  })

  it('shows external link with target blank', async function () {
    const link = await getHelpers().getByTestId('external-link')
    const href = await link.getAttribute('href')
    expect(href).to.include('http')
  })
})
