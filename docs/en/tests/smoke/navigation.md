# Smoke — Navigation and API Health

**Source file:** [`navigation.test.js`](../../../../tests/smoke/navigation.test.js)

---

## Purpose

This **smoke** suite verifies that the TestFlow application is operational after authentication. It covers four complementary dimensions:

1. **Page loading** — each authenticated route opens without error and exposes the expected root element.
2. **Sidebar navigation** — links and active state behave according to the UI contract.
3. **Logout** — session is cleared and the user is redirected to login.
4. **API health** — critical endpoints respond with the correct status and payload.

The suite is designed to be **fast**: it uses API login (`createAuthSession` / `createAuthSession`) to avoid repeating UI auth in every test and checks only the root of each page, without deep flows.

---

## Prerequisites

| Item | Detail |
|------|--------|
| **TestFlow** | Application running at `http://localhost:5050` (or the `BASE_URL` configured in `.mocharc.cjs`) |
| **Dependencies** | `npm install` executed at the project root |
| **Credentials** | `DEMO_EMAIL` and `DEMO_PASSWORD` defined in environment variables or `.env` |
| **Execution** | `npm run test:smoke` or `npx npm test tests/smoke/navigation.test.js` |

---

## Tags used

| Tag | Where it appears | Meaning |
|-----|------------------|---------|
| `@smoke` | Page navigation, sidebar, logout, API health blocks | Fast post-deploy sanity checks |
| `@api` | "Smoke — API health" block | HTTP tests via `request` fixture, no browser UI |

---

## Selenium / Mocha concepts

| Concept | Usage in this file |
|---------|-------------------|
| [`createAuthSession`](../../../../support/auth.ts) | Fetches Bearer token once in `beforeAll` for page-load tests |
| [`visitWithSession`](../../../../support/auth.ts) | Injects token into `sessionStorage` and navigates to a path |
| [`createAuthSession`](../../../../support/auth.ts) | Full API login + dashboard visit for sidebar tests |
| [`helpers.getByTestId`](../../../../docs/selector-strategy.md) | Stable selectors via `data-testid` |
| [`request` fixture](https://selenium.dev/docs/api-testing) | Direct HTTP calls without opening a page |
| `'@smoke' in test title` | Mocha grep tags in test titles for grep filtering |
| `helpers.executeScript() / readSessionStorage()` | Reads `sessionStorage` after logout |

---

## Step-by-step — block by block

### Block 1 — Imports and page list

```typescript
import { test, expect } from 'mocha + chai'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../../support/helpers'
import { createAuthSession, createAuthSession, visitWithSession } from '../../support/auth'

const PAGES = [
  { path: '/web/dashboard.html', testId: 'page-dashboard', title: 'Dashboard' },
  // ... remaining pages
]
```

- **Given:** the project imports auth helpers and demo credentials.
- **When:** `PAGES` defines the contract for each route — path, root `testId`, and expected `<title>`.
- **Then:** adding a new page requires only one array entry, without duplicating logic.

**Pages covered:** Dashboard, Team, Settings, Classic Widgets, Components, Activity, Advanced, Wizard, UI States.

---

### Block 2 — Smoke: page navigation

```typescript
describe('Smoke — page navigation', '@smoke' in test title, () => {
  let authToken: string

  beforeAll(async ({ request }) => {
    authToken = await createAuthSession(request)
  })

  for (const { path, testId, title } of PAGES) {
    it(`${title} page loads without error`, async ({ page }) => {
      await visitWithSession(page, path, authToken)
      await expect(helpers.getByTestId(testId)).toBeVisible()
      await expect(page).toHaveTitle(new RegExp(title))
    })
  }
})
```

- **Given:** a valid auth token is obtained once via API in `beforeAll`.
- **When:** each test visits a path with pre-injected session data.
- **Then:** the page root is visible and the browser title matches — minimal proof of rendering.

---

### Block 3 — Smoke: sidebar navigation

```typescript
describe('Smoke — sidebar navigation', '@smoke' in test title, () => {
  beforeEach(async ({ page, request }) => {
    await createAuthSession(page, request)
    await expect(helpers.getByTestId('page-dashboard')).toBeVisible()
  })

  it('navigates from dashboard to team via sidebar', async ({ page }) => {
    await helpers.getByTestId('nav-team').click()
    await expect(helpers.getByTestId('page-team')).toBeVisible()
    await expect(page).toHaveURL(/\/web\/team\.html/)
  })
```

- **Given:** an authenticated user is on the dashboard with the sidebar visible.
- **When:** they click the `nav-team` link.
- **Then:** the URL changes to `/web/team.html` and `page-team` appears.

**Active link test:**

```typescript
  it('highlights the active nav link', async ({ page }) => {
    await expect(helpers.getByTestId('nav-dashboard')).toHaveClass(/active/)
  })
```

- **Given:** the dashboard is the current route.
- **When:** the corresponding menu item is inspected.
- **Then:** it has the CSS class `active` — visual navigation feedback.

---

### Block 4 — Smoke: logout

```typescript
describe('Smoke — logout', '@smoke' in test title, () => {
  it('logout clears session and redirects to login', async ({ page }) => {
    await page.goto('/web/login.html')
    await helpers.getByTestId('login-email').fill(DEMO_EMAIL)
    await helpers.getByTestId('login-password').fill(DEMO_PASSWORD)
    await helpers.getByTestId('login-submit').click()
    await helpers.getByTestId('page-dashboard').waitFor()

    await helpers.getByTestId('nav-logout').click()
    await expect(page).toHaveURL(/\/web\/index\.html/)
    expect(await page.evaluate(() => sessionStorage.getItem('sandbox-auth'))).toBeNull()
  })
})
```

- **Given:** an active session created via UI login.
- **When:** the user clicks logout.
- **Then:** they are redirected to the home page and `sandbox-auth` is removed from `sessionStorage`.

---

### Block 5 — Smoke: API health

```typescript
describe('Smoke — API health', { tag: ['@smoke', '@api'] }, () => {
  it('GET /health returns 200', async ({ request }) => {
    const response = await request.get('/health')
    expect(response.status()).toBe(200)
  })
```

- **Given:** the TestFlow backend is reachable.
- **When:** `GET /health` is executed.
- **Then:** the HTTP status is 200.

**Login via API:**

```typescript
  it('POST /api/auth/login returns token', async ({ request }) => {
    const response = await request.post('/api/auth/login', {
      data: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
    })
    expect(response.status()).toBe(200)
    const body = await response.json()
    expect(body.token).toBeTruthy()
    expect(body.user.email).toBe(DEMO_EMAIL)
  })
```

- **Given:** valid DEMO credentials.
- **When:** `POST /api/auth/login` with a JSON body.
- **Then:** response is 200, token is present, and user email matches.

**Error endpoints:**

```typescript
  it('GET /api/errors/404 returns 404 status', async ({ request }) => {
    const response = await request.get('/api/errors/404')
    expect(response.status()).toBe(404)
  })
```

- **Given:** simulated error routes exist on the backend.
- **When:** request is made to `/api/errors/404` or `/api/errors/422`.
- **Then:** the asserted status matches (404 or 422).

---

## How to run

```bash
# Full smoke project
npm run test:smoke

# This file only
npx npm test tests/smoke/navigation.test.js

# @smoke tag across smoke + api projects
npm run test:smoke

# Smoke gate in CI (selenium.yml)
npm run test:smoke-firefox
npm run test:smoke-webkit
```

---

## Related references

- Auth helpers: [`support/auth.ts`](../../../../support/auth.ts)
- Selenium config projects: [`.mocharc.cjs`](../../../../.mocharc.cjs)
- Selector strategy: [`docs/selector-strategy.md`](../../../../selector-strategy.md)
