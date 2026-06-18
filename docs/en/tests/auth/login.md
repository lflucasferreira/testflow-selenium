# Authentication — Login

**Source file:** [`login.test.js`](../../../../tests/auth/login.test.js)

---

## Purpose

This suite validates the **full authentication flow** of the TestFlow application through the login screen. It covers:

- Form structure and field attributes
- Successful login (pure UI and with API toggle)
- Session persistence in `sessionStorage`
- Rejection of invalid credentials
- HTML5 validation and "Remember me" checkbox behavior
- Route protection and post-login redirect
- Network intercept: API toggle spy and stubbed 500 (Phase 1 + 2)

It is the foundation for understanding how [`LoginPage`](../../../../pages/LoginPage.js) encapsulates reusable selectors and actions.

---

## Prerequisites

| Item | Detail |
|------|--------|
| **TestFlow** | Running at `http://localhost:5050` |
| **Dependencies** | `npm install` at the project root |
| **DEMO credentials** | `DEMO_EMAIL` and `DEMO_PASSWORD` in environment variables |
| **Fixture** | [`credentials.json`](../../../../fixtures/credentials.json) with valid/invalid pairs for negative tests |
| **Execution** | `npm run test:auth` |

---

## Tags used

This spec has no explicit Selenium tags. It runs under the `auth` project in `.mocharc.cjs`.

---

## Selenium / Mocha concepts

| Concept | Usage in this file |
|---------|-------------------|
| **Page Object** | [`LoginPage`](../../../../pages/LoginPage.js) — fluent methods (`loginWith`, `shouldRedirectToDashboard`, `toggleUseApi`) |
| **`describe` nesting** | Groups tests by theme (structure, valid credentials, invalid, network intercept) |
| **`helpers.net.spy()` + `interceptLogin()`** | Spies on `POST /api/auth/login` when "Use API" toggle is active |
| **`stubLoginFailure()` + `waitForIntercept()`** | Mocks 500 on login endpoint (Phase 2) |
| **`helpers.readSessionStorage()`** | Inspects `sessionStorage` after login |
| **`credentials.json` fixture** | Loads valid/invalid email/password pairs for negative tests |
| **`clearSession()`** | Ensures unauthenticated state in `beforeEach` |

---

## Step-by-step — block by block

### Block 1 — Setup and Page Object

```javascript
const { getConfig } = require('../../support/driver')
const { clearSession } = require('../../support/auth')
const LoginPage = require('../../pages/LoginPage')

describe('Authentication @regression', function () {
  let loginPage

  beforeEach(async function () {
    const helpers = getHelpers()
    await clearSession(helpers)
    loginPage = new LoginPage(helpers)
    await loginPage.open()
  })
```

- **Given:** each test starts on the login page with a clean session.
- **When:** `LoginPage.open()` navigates to `/web/login.html`.
- **Then:** no prior auth data is assumed.

---

### Block 2 — Page structure

```typescript
  describe('Page structure', () => {
    it('renders all form elements', async ({ page }) => {
      const login = new LoginPage(page)
      await expect(login.emailInput()).toBeVisible()
      await expect(login.passwordInput()).toBeVisible()
      await expect(login.submitBtn()).toBeVisible()
      await expect(login.submitBtn()).toBeEnabled()
      await expect(login.rememberCheckbox()).toBeAttached()
      await expect(login.useApiCheckbox()).toBeAttached()
    })
```

- **Given:** the login page is loaded.
- **When:** form elements are queried via Page Object methods.
- **Then:** email, password, submit, remember-me, and API toggle are present and interactive.

---

### Block 3 — Valid credentials

```typescript
  describe('Valid credentials', () => {
    it('logs in via UI and redirects to dashboard', async ({ page }) => {
      const login = new LoginPage(page)
      await login.loginWith(DEMO_EMAIL, DEMO_PASSWORD)
      await login.shouldRedirectToDashboard()
    })
```

- **Given:** valid DEMO credentials.
- **When:** the user submits the login form.
- **Then:** the browser navigates to the dashboard.

**API toggle test (Phase 1 — spy):**

```javascript
const { interceptLogin } = require('../../support/network/presets')
const { waitForIntercept, assertRequestStatus } = require('../../support/network/assertions')

interceptLogin(helpers.net)
await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

const call = await waitForIntercept(helpers.net, 'loginApi')
assertRequestStatus(call, 200)
await loginPage.shouldRedirectToDashboard()
```

- **Given:** "Use API" checkbox is enabled (`toggleUseApi` clicks hidden input via JS).
- **When:** login is submitted.
- **Then:** CDP captures POST `/api/auth/login` with status 200 and user reaches dashboard.

**Network intercept — stub 500 (Phase 2 — mock):**

```javascript
const { stubLoginFailure } = require('../../support/network/presets')

await stubLoginFailure(helpers.net, 500)
await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

await waitForIntercept(helpers.net, 'loginFail')
await loginPage.shouldBeOnLoginPage()
```

- **Given:** login endpoint is mocked to return 500.
- **When:** API toggle login is submitted.
- **Then:** user stays on login page without crash.

**Session storage:**

```javascript
await loginPage.loginWith(config.demoEmail, config.demoPassword)
const raw = await helpers.readSessionStorage('sandbox-auth')
const auth = JSON.parse(raw)
expect(auth.email).to.equal(config.demoEmail)
```

---

### Block 4 — Invalid credentials

```typescript
  describe('Invalid credentials', () => {
    it('shows error for wrong password', async ({ page }) => {
      const login = new LoginPage(page)
      await login.loginWith(credentials.valid.email, credentials.invalid.password)
      await login.shouldShowError('Invalid credentials')
    })
```

- **Given:** a valid email with wrong password from the fixture.
- **When:** login is attempted.
- **Then:** an error message is displayed and the user stays on the login page.

---

### Block 5 — Form validation & Remember me

```typescript
  describe('Form validation', () => {
    it('requires email to not be empty (HTML5 validation)', async ({ page }) => {
      const login = new LoginPage(page)
      await login.fillPassword(DEMO_PASSWORD)
      await login.submit()
      const isValid = await login.emailInput().evaluate((el) => (el as HTMLInputElement).validity.valid)
      expect(isValid).toBe(false)
    })
  })
```

- **Given:** email field is empty.
- **When:** submit is clicked with only password filled.
- **Then:** HTML5 constraint validation fails on the email field.

---

### Block 6 — Redirect & Logout

```typescript
  describe('Redirect after login', () => {
    it('redirects to login when accessing a protected page unauthenticated', async ({ page }) => {
      await page.goto('/web/team.html')
      await expect(page).toHaveURL(/\/web\/login\.html/)

      await new LoginPage(page).loginWith(DEMO_EMAIL, DEMO_PASSWORD)
      await expect(page).not.toHaveURL(/\/web\/login\.html/)
    })
  })
```

- **Given:** an unauthenticated user tries to open `/web/team.html`.
- **When:** the app redirects to login and the user authenticates.
- **Then:** they are no longer on the login page.

---

## How to run

```bash
# Auth project
npm run test:auth

# This file only
npx npm test tests/auth/login.test.js

# Interactive UI mode
npm run test:ui -- tests/auth/login.test.js
```

---

## Related references

- Page Object: [`pages/LoginPage.js`](../../../../pages/LoginPage.js)
- Network presets: [`support/network/presets.js`](../../../../support/network/presets.js)
- Hard contracts: [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js)
- Credentials fixture: [`fixtures/credentials.json`](../../../../fixtures/credentials.json)
- Auth helpers: [`support/auth.js`](../../../../support/auth.js)
