const BasePage = require('./BasePage')

class TeamPage extends BasePage {
  async search(term) {
    await this.helpers.typeByTestId('table-search', term)
    return this
  }

  async clearSearch() {
    await this.helpers.clearFieldByTestId('table-search')
    return this
  }

  async filterByRole(role) {
    await this.helpers.selectByTestId('role-filter', role)
    return this
  }

  async filterByStatus(status) {
    await this.helpers.selectByTestId('status-filter', status)
    return this
  }

  async sortByName() {
    await this.helpers.clickByTestId('table-sort-name')
    return this
  }

  async goToNextPage() {
    await this.helpers.clickByTestId('next-page')
    return this
  }

  async goToPrevPage() {
    await this.helpers.clickByTestId('prev-page')
    return this
  }

  async openInviteModal() {
    await this.helpers.clickByTestId('invite-btn')
    await this.helpers.getByTestId('invite-modal')
    return this
  }

  async fillInviteForm({ name, email, role }) {
    if (name) await this.helpers.typeByTestId('invite-name', name)
    if (email) await this.helpers.typeByTestId('invite-email', email)
    if (role) await this.helpers.selectByTestId('invite-role', role)
    return this
  }

  async submitInvite() {
    await this.helpers.clickByTestId('invite-confirm')
    return this
  }

  async cancelInvite() {
    await this.helpers.clickByTestId('invite-cancel')
    return this
  }

  async startEdit(id) {
    await this.helpers.clickByTestId(`edit-row-${id}`)
    await this.helpers.getByTestId(`edit-name-${id}`)
    return this
  }

  async editName(id, newName) {
    await this.helpers.typeByTestId(`edit-name-${id}`, newName)
    return this
  }

  async editRole(id, role) {
    await this.helpers.selectByTestId(`edit-role-${id}`, role)
    return this
  }

  async saveEdit(id) {
    await this.helpers.clickByTestId(`save-row-${id}`)
    return this
  }

  async cancelEdit(id) {
    await this.helpers.clickByTestId(`cancel-row-${id}`)
    return this
  }

  async shouldHaveRowCount(n) {
    const rows = await this.helpers.getTableRows()
    if (rows.length !== n) {
      throw new Error(`Expected ${n} rows, got ${rows.length}`)
    }
    return this
  }

  async shouldHaveInviteModalOpen() {
    await this.helpers.getByTestId('invite-modal')
    return this
  }

  async shouldHaveInviteModalClosed() {
    const visible = await this.helpers.isVisibleByTestId('invite-modal', 2000)
    if (visible) throw new Error('Invite modal is still visible')
    return this
  }

  async shouldShowInviteError(text) {
    const message = await this.helpers.getTextByTestId('invite-error')
    if (!message.includes(text)) {
      throw new Error(`Expected invite error "${text}", got "${message}"`)
    }
    return this
  }

  async shouldShowNameInRow(id, name) {
    const cell = await this.helpers.getTextByTestId(`cell-name-${id}`)
    if (!cell.includes(name)) {
      throw new Error(`Expected row ${id} to contain "${name}", got "${cell}"`)
    }
    return this
  }
}

module.exports = TeamPage
