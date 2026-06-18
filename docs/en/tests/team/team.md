# Team

**Source file:** [`team.test.js`](../../../../tests/team/team.test.js)

---

## Purpose

This suite validates the **Team page** — a data-rich table with search, filters, sorting, pagination, inline editing, and an invite-member modal. It covers:

- Table structure and row counts
- Search by name and email
- Role and status filters
- Column sorting (ascending/descending)
- Pagination controls
- Invite member modal with validation
- Inline row editing with optional API interception
- Framework list filter

It demonstrates [`TeamPage`](../../../../pages/TeamPage.js) and optional network spying with `helpers.net` presets.

> **Note:** In the current TestFlow build, invite and inline edit are **UI-only** (no real `/api/` calls). Spy assertions use `helpers.net.get(alias)` with `if (call)` — same pattern as Cypress optional intercept checks.

---

## Prerequisites

| Item | Detail |
|------|--------|
| **TestFlow** | Running at `http://localhost:5050` |
| **Dependencies** | `npm install` at the project root |
| **Credentials** | `DEMO_EMAIL` and `DEMO_PASSWORD` in environment variables |
| **Fixture** | [`team-member.json`](../../../../fixtures/team-member.json) for invite form data |
| **Execution** | `npm run test:team` |

---

## Tags used

This spec has no explicit Selenium tags. It runs under the `team` project.

---

## Selenium / Mocha concepts

| Concept | Usage in this file |
|---------|-------------------|
| [`visitWithSession`](../../../../support/auth.js) | API login + navigation to `/web/team.html` |
| **Page Object** | [`TeamPage`](../../../../pages/TeamPage.js) |
| **`interceptInvite()`** | Spy POST `/api/**` — alias `inviteApi` |
| **`interceptPutUser()` / `interceptPatchUser()`** | Spy write requests on inline edit |
| **`helpers.net.get(alias)`** | Optional assert when API is actually called |
| **`assertRequestBodyKeys(call, keys)`** | Validates captured request payload |

---

## Step-by-step — block by block

### Block 1 — Setup

```typescript
import { test, expect } from 'mocha + chai'
import { TeamPage } from '../../pages/TeamPage'
import { visitAuthenticated } from '../../support/auth'
import teamMember from '../../fixtures/team-member.json'

describe('Team', () => {
  beforeEach(async ({ page, request }) => {
    await visitAuthenticated(page, request, '/web/team.html')
    await expect(new TeamPage(page).pageRoot()).toBeVisible()
  })
```

- **Given:** each test starts authenticated on the Team page.
- **When:** `visitAuthenticated` injects session and navigates.
- **Then:** `page-team` root is visible.

---

### Block 2 — Page structure

```typescript
  describe('Page structure', () => {
    it('shows the page header with member count', async ({ page }) => {
      await expect(new TeamPage(page).teamSummary()).toContainText('6 members')
    })

    it('renders the correct number of rows on page 1', async ({ page }) => {
      await new TeamPage(page).shouldHaveRowCount(4)
    })
  })
```

- **Given:** the team table is loaded with demo data.
- **When:** header and row counts are inspected.
- **Then:** 6 total members, 4 visible on page 1.

---

### Block 3 — Search & filters

```typescript
  describe('Search', () => {
    it('filters rows by member name', async ({ page }) => {
      const team = new TeamPage(page)
      await team.search('Alice')
      await team.shouldHaveRowCount(1)
      await expect(team.nameCell(1)).toContainText('Alice QA')
    })

    it('returns all rows when search is cleared', async ({ page }) => {
      const team = new TeamPage(page)
      await team.search('Alice')
      await team.shouldHaveRowCount(1)
      await team.clearSearch()
      await team.shouldHaveRowCount(4)
    })
  })
```

- **Given:** the full team table is displayed.
- **When:** the user types in the search box.
- **Then:** rows filter in real time; clearing restores all rows.

**Role and status filters** use `filterByRole()` and `filterByStatus()` and verify each visible row matches the selected attribute.

---

### Block 4 — Sorting & Pagination

```typescript
  describe('Sorting', () => {
    it('sorts rows by name descending on first click', async ({ page }) => {
      const team = new TeamPage(page)
      await team.sortByName()
      const names = await team.tableRows().evaluateAll((rows) =>
        rows.map((row) =>
          (row.querySelector('[data-testid^="cell-name-"]')?.textContent ?? '').trim(),
        ),
      )
      expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)))
    })
  })
```

- **Given:** default sort order.
- **When:** the name column header is clicked.
- **Then:** rows reorder descending; second click sorts ascending.

```typescript
  describe('Pagination', () => {
    it('navigates to page 2 showing remaining rows', async ({ page }) => {
      const team = new TeamPage(page)
      await team.goToNextPage()
      await expect(team.pageInfo()).toContainText('Page 2')
      await team.shouldHaveRowCount(2)
    })
  })
```

- **Given:** page 1 with 4 rows and "Next" enabled.
- **When:** Next is clicked.
- **Then:** page 2 shows the remaining 2 rows.

---

### Block 5 — Invite with optional network spy

```javascript
const { interceptInvite } = require('../../support/network/presets')
const { assertRequestBodyKeys } = require('../../support/network/assertions')

interceptInvite(helpers.net)
await teamPage.openInviteModal()
await teamPage.fillInviteForm(member)
await teamPage.submitInvite()

const call = helpers.net.get('inviteApi')
if (call) {
  const body = assertRequestBodyKeys(call, ['name', 'email'])
  expect(body.email).to.equal(member.email)
}
```

- **Given:** invite spy is registered.
- **When:** invite succeeds in UI.
- **Then:** if the app calls the API, payload is validated; otherwise test still passes.

### Block 6 — Inline edit with optional write spy

```javascript
interceptPutUser(helpers.net)
interceptPatchUser(helpers.net)
await teamPage.startEdit(1)
await teamPage.editName(1, 'Alice QA Intercepted')
await teamPage.saveEdit(1)

const call = helpers.net.get('putUser') || helpers.net.get('patchUser')
if (call) {
  expect(parseRequestBody(call)).to.have.property('name')
}
```

---

## How to run

```bash
npm run test:team
npx npm test tests/team/team.test.js
```

---

## Related references

- Page Object: [`pages/TeamPage.js`](../../../../pages/TeamPage.js)
- Network presets: [`support/network/presets.js`](../../../../support/network/presets.js)
