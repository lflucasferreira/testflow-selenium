const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')

describe('UI States @regression — loading, error, empty', function () {
  beforeEach(async function () {
    const helpers = getHelpers()
    await visitWithSession(helpers, '/web/states.html')
    await helpers.getByTestId('page-states')
  })

  it('shows idle message before load @smoke', async function () {
    const idle = await getHelpers().getTextByTestId('skeleton-idle')
    expect(idle).to.include('Load cards')
  })

  it('loads metric cards after skeleton delay', async function () {
    const helpers = getHelpers()
    await helpers.clickByTestId('skeleton-trigger')
    await helpers.getByTestId('loaded-card')
    const count = await helpers.countByTestIdPrefix('loaded-card')
    expect(count).to.equal(4)
  })

  it('shows error state on failed fetch', async function () {
    const helpers = getHelpers()
    await helpers.clickByTestId('error-trigger')
    const error = await helpers.getTextByTestId('error-state')
    expect(error).to.include('Request failed')
  })

  it('renders empty state when search has no matches', async function () {
    const helpers = getHelpers()
    await helpers.typeByTestId('empty-search', 'xyzno match')
    await helpers.getByTestId('empty-state')
    const exists = await helpers.existsByTestId('result-list', 1000)
    expect(exists).to.be.false
  })
})
