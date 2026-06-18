const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')
const DashboardPage = require('../../pages/DashboardPage')

describe('Dashboard @regression', function () {
  let dashboard

  beforeEach(async function () {
    const helpers = getHelpers()
    dashboard = new DashboardPage(helpers)
    await visitWithSession(helpers, '/web/dashboard.html')
    await dashboard.shouldBeLoaded()
  })

  describe('Greeting', function () {
    it('shows time-based greeting with the user name @smoke', async function () {
      await dashboard.shouldShowGreeting()
      const greeting = await getHelpers().getTextByTestId('dash-greeting')
      expect(greeting).to.include('Demo User')
    })

    it('shows a non-empty subtitle', async function () {
      const subtitle = await getHelpers().getTextByTestId('dash-subtitle')
      expect(subtitle.trim()).to.not.be.empty
    })
  })

  describe('KPI cards', function () {
    it('renders all four KPI cards', async function () {
      await dashboard.shouldHaveAllKpiCards()
    })

    it('shows a numeric value in the runs card', async function () {
      const value = await getHelpers().getTextByTestId('kpi-runs-value')
      expect(parseInt(value, 10)).to.be.greaterThan(0)
    })

    it('shows a percentage in the pass rate card', async function () {
      const value = await getHelpers().getTextByTestId('kpi-passrate-value')
      expect(value).to.match(/^\d+(\.\d+)?%$/)
    })

    it('shows trend indicators on each card', async function () {
      for (const key of ['runs', 'passrate', 'members', 'issues']) {
        const trend = await getHelpers().getTextByTestId(`kpi-${key}-trend`)
        expect(trend.trim()).to.not.be.empty
      }
    })
  })

  describe('Recent activity', function () {
    it('shows 5 activity items', async function () {
      await dashboard.shouldHaveActivityItems(5)
    })

    it('"See all" link navigates to activity page', async function () {
      const helpers = getHelpers()
      await helpers.clickByTestId('activity-see-all')
      const url = await helpers.getCurrentUrl()
      expect(url).to.include('/web/activity.html')
    })
  })

  describe('Suite health', function () {
    it('shows Healthy status badge', async function () {
      const status = await getHelpers().getTextByTestId('health-status')
      expect(status.toLowerCase()).to.include('healthy')
    })

    it('renders three suite health bars', async function () {
      for (const suite of ['regression', 'smoke', 'e2e']) {
        await getHelpers().getByTestId(`health-${suite}`)
        const pct = await getHelpers().getTextByTestId(`health-${suite}-pct`)
        expect(pct).to.match(/^\d+%$/)
      }
    })
  })

  describe('"New test run" modal', function () {
    it('opens modal on button click', async function () {
      await dashboard.openNewRunModal()
      await dashboard.shouldShowRunModalOpen()
    })

    it('closes modal on Cancel', async function () {
      await dashboard.openNewRunModal()
      await dashboard.cancelRun()
      await dashboard.shouldShowRunModalClosed()
    })

    it('closes modal on Escape key', async function () {
      const helpers = getHelpers()
      await dashboard.openNewRunModal()
      await helpers.pressEscape()
      await dashboard.shouldShowRunModalClosed()
    })

    it('confirms a run and shows toast', async function () {
      const helpers = getHelpers()
      await dashboard.openNewRunModal()
      await dashboard.selectSuite('smoke')
      await dashboard.selectEnvironment('staging')
      await dashboard.confirmRun()
      await dashboard.shouldShowRunModalClosed()
      const toast = await helpers.getTextByTestId('toast-message')
      expect(toast.toLowerCase()).to.include('smoke')
    })
  })

  describe('Quick access navigation', function () {
    const links = [
      { testId: 'qa-team', path: '/web/team.html' },
      { testId: 'qa-settings', path: '/web/settings.html' },
      { testId: 'qa-wizard', path: '/web/wizard.html' },
    ]

    links.forEach(({ testId, path }) => {
      it(`"${testId}" navigates to ${path}`, async function () {
        const helpers = getHelpers()
        await visitWithSession(helpers, '/web/dashboard.html')
        await dashboard.shouldBeLoaded()
        await helpers.clickByTestId(testId)
        const url = await helpers.getCurrentUrl()
        expect(url).to.include(path)
      })
    })
  })
})
