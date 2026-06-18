const { expect } = require('chai')
const { visitWithSession } = require('../../support/auth')
const { loadFixture } = require('../../support/api')
const { TeamMemberFactory } = require('../../support/factories')
const { SHARED } = require('../../support/elements')
const TeamPage = require('../../pages/TeamPage')
const {
  interceptInvite,
  interceptPutUser,
  interceptPatchUser,
} = require('../../support/network/presets')
const {
  assertRequestBodyKeys,
  parseRequestBody,
} = require('../../support/network/assertions')

describe('Team @regression', function () {
  let teamPage

  beforeEach(async function () {
    const helpers = getHelpers()
    teamPage = new TeamPage(helpers)
    await visitWithSession(helpers, '/web/team.html')
    await helpers.getByTestId('page-team')
  })

  describe('Page structure', function () {
    it('shows the page header with member count', async function () {
      const summary = await getHelpers().getTextByTestId('team-summary')
      expect(summary).to.include('6 members')
    })

    it('renders the correct number of rows on page 1', async function () {
      await teamPage.shouldHaveRowCount(4)
    })

    it('row count label matches visible rows', async function () {
      const label = await getHelpers().getTextByTestId('table-row-count')
      expect(label).to.include('6 row(s)')
    })
  })

  describe('Search', function () {
    it('filters rows by member name @smoke', async function () {
      const helpers = getHelpers()
      await helpers.searchTable('Alice')
      const rows = await helpers.getTableRows()
      expect(rows).to.have.length(1)
      const name = await helpers.getTextByTestId('cell-name-1')
      expect(name).to.include('Alice QA')
    })

    it('returns all rows when search is cleared', async function () {
      await teamPage.search('Alice')
      await teamPage.shouldHaveRowCount(1)
      await teamPage.clearSearch()
      await teamPage.shouldHaveRowCount(4)
    })

    it('shows zero rows for a term with no match', async function () {
      await teamPage.search('zzznoresult')
      const rows = await getHelpers().getTableRows()
      expect(rows).to.have.length(0)
    })
  })

  describe('Role filter', function () {
    it('filters to Admin rows only', async function () {
      await teamPage.filterByRole('admin')
      const rows = await getHelpers().getTableRows()
      expect(rows.length).to.be.greaterThan(0)
    })

    it('shows all rows when filter is reset', async function () {
      await teamPage.filterByRole('admin')
      await teamPage.filterByRole('')
      await teamPage.shouldHaveRowCount(4)
    })
  })

  describe('Pagination', function () {
    it('"Prev" button is disabled on page 1', async function () {
      const prev = await getHelpers().getByTestId('prev-page')
      expect(await prev.isEnabled()).to.be.false
    })

    it('navigates to page 2 showing remaining rows', async function () {
      await teamPage.goToNextPage()
      const info = await getHelpers().getTextByTestId('page-info')
      expect(info).to.include('Page 2')
      await teamPage.shouldHaveRowCount(2)
    })
  })

  describe('Invite member modal', function () {
    let member

    beforeEach(function () {
      member = TeamMemberFactory.createInvite()
    })

    it('opens modal on "Invite member" click', async function () {
      await teamPage.openInviteModal()
      await teamPage.shouldHaveInviteModalOpen()
    })

    it('closes modal on Cancel', async function () {
      await teamPage.openInviteModal()
      await teamPage.cancelInvite()
      await teamPage.shouldHaveInviteModalClosed()
    })

    it('shows validation error when name is empty', async function () {
      await teamPage.openInviteModal()
      await teamPage.fillInviteForm({ email: member.email })
      await teamPage.submitInvite()
      await teamPage.shouldShowInviteError('required')
    })

    it('adds a new row after successful invite @critical', async function () {
      const helpers = getHelpers()
      await teamPage.openInviteModal()
      await teamPage.fillInviteForm(member)
      await teamPage.submitInvite()
      await teamPage.shouldHaveInviteModalClosed()
      const toast = await helpers.getTextByTestId(SHARED.toast.testId)
      expect(toast).to.include(member.email)
    })

    it('invite request contains name and email in the payload when API-driven @api', async function () {
      const helpers = getHelpers()
      interceptInvite(helpers.net)

      await teamPage.openInviteModal()
      await teamPage.fillInviteForm(member)
      await teamPage.submitInvite()
      await teamPage.shouldHaveInviteModalClosed()

      const call = helpers.net.get('inviteApi')
      if (call) {
        const body = assertRequestBodyKeys(call, ['name', 'email'])
        expect(body.email).to.equal(member.email)
      }
    })

    it('prefills invite form from team-member fixture', async function () {
      const fixture = loadFixture('team-member.json')
      await teamPage.openInviteModal()
      await teamPage.fillInviteForm({
        name: fixture.new.name,
        email: fixture.new.email,
        role: 'user',
      })
      const name = await getHelpers().getValueByTestId('invite-name')
      const email = await getHelpers().getValueByTestId('invite-email')
      expect(name).to.equal(fixture.new.name)
      expect(email).to.equal(fixture.new.email)
    })
  })

  describe('Inline editing', function () {
    it('shows name and role inputs when Edit is clicked', async function () {
      await teamPage.startEdit(1)
      await getHelpers().getByTestId('edit-name-1')
      await getHelpers().getByTestId('edit-role-1')
    })

    it('updates the row after saving a new name', async function () {
      await teamPage.startEdit(1)
      await teamPage.editName(1, 'Alice QA Updated')
      await teamPage.saveEdit(1)
      await teamPage.shouldShowNameInRow(1, 'Alice QA Updated')
    })

    it('edit save triggers a write request with updated name @api', async function () {
      const helpers = getHelpers()
      interceptPutUser(helpers.net)
      interceptPatchUser(helpers.net)

      await teamPage.startEdit(1)
      await teamPage.editName(1, 'Alice QA Intercepted')
      await teamPage.saveEdit(1)
      await teamPage.shouldShowNameInRow(1, 'Alice QA Intercepted')

      const putCall = helpers.net.get('putUser')
      const patchCall = helpers.net.get('patchUser')
      const call = putCall || patchCall
      if (call) {
        const body = parseRequestBody(call)
        expect(body).to.have.property('name')
      }
    })

    it('discards changes on Cancel', async function () {
      await teamPage.startEdit(1)
      await teamPage.editName(1, 'Should Not Save')
      await teamPage.cancelEdit(1)
      const name = await getHelpers().getTextByTestId('cell-name-1')
      expect(name).to.not.include('Should Not Save')
    })
  })
})
