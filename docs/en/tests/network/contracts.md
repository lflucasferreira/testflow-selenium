# Network — Hard Contract Validation

**Source file:** [`contracts.test.js`](../../../../tests/network/contracts.test.js)

---

## Purpose

This suite validates **Phase 3 (hard contract)** of the network layer — captured request/response payloads validated with Ajv JSON Schema and Chai assertions. It covers:

- Login with API toggle: request body email + response `auth-login` schema
- GET `/api/users` from Activity page: response `users-list` schema
- Mocked login 500: forced status and error body shape (no token in schema)

It complements pure API tests in [`auth.api.test.js`](../../api/auth.api.md) by proving the **browser + CDP spy/mock** path, not only `publicRequest()`.

---

## Prerequisites

| Item | Detail |
|------|--------|
| **TestFlow** | Running at `http://localhost:5050` |
| **Browser** | Chrome (CDP required for `helpers.net`) |
| **Fixtures** | [`schemas/auth-login.json`](../../../../fixtures/schemas/auth-login.json), [`schemas/users-list.json`](../../../../fixtures/schemas/users-list.json) |
| **Execution** | `npm test -- --grep "Network contracts"` |

---

## Network layer (3 phases)

| Phase | Mechanism | Project API |
|-------|-----------|-------------|
| **1 — Spy** | CDP `Network.enable` | `helpers.net.spy(method, urlMatcher, { alias })` |
| **2 — Mock** | CDP `Fetch.fulfillRequest` | `helpers.net.mock(...)`, presets in [`presets.js`](../../../../support/network/presets.js) |
| **3 — Contract** | Ajv on captured JSON | [`assertions.js`](../../../../support/network/assertions.js) |

Lifecycle in [`tests/hooks.js`](../../../../tests/hooks.js):

- `beforeAll`: `helpers.net = await NetworkInterceptor.attach(driver)`
- `beforeEach`: `await helpers.net.reset()` (clears rules and captured calls)

---

## Selenium / Mocha concepts

| Concept | Usage in this file |
|---------|-------------------|
| **`helpers.net.spy()`** | Registers alias before UI action |
| **`waitForIntercept(net, alias)`** | Polls until CDP captured at least one call |
| **`parseRequestBody(call)`** | Parses `postData` JSON from captured request |
| **`assertResponseSchema(call, schema)`** | Ajv validation on response JSON |
| **`stubLoginFailure(net, 500)`** | Mock preset — Phase 2 + contract assert on error body |

---

## Step-by-step — block by block

### Block 1 — Login contract with spy

```javascript
const { ENDPOINT } = require('../../support/network/presets')
const { waitForIntercept, assertRequestStatus, assertResponseSchema, parseRequestBody } =
  require('../../support/network/assertions')

helpers.net.spy('POST', ENDPOINT, { alias: 'loginCall' })

await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

const call = await waitForIntercept(helpers.net, 'loginCall')
expect(parseRequestBody(call).email).to.equal(config.demoEmail)
assertRequestStatus(call, 200)
assertResponseSchema(call, loadFixture('schemas/auth-login.json'))
```

- **Given:** login page with "Use API" enabled.
- **When:** credentials are submitted.
- **Then:** POST body contains email and response matches `auth-login` schema.

---

### Block 2 — Users list schema from Activity

```javascript
await visitWithSession(helpers, '/web/activity.html')
helpers.net.spy('GET', /\/api\/users/, { alias: 'usersContract' })
await helpers.clickByTestId('fetch-users-btn')

const call = await waitForIntercept(helpers.net, 'usersContract')
assertRequestStatus(call, 200)
assertResponseSchema(call, loadFixture('schemas/users-list.json'))
```

- **Given:** authenticated Activity page.
- **When:** "Fetch users" is clicked.
- **Then:** real GET `/api/users` response validates against `users-list` schema.

---

### Block 3 — Mock 500 contract

```javascript
await stubLoginFailure(helpers.net, 500)
await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

const call = await waitForIntercept(helpers.net, 'loginFail')
assertRequestStatus(call, 500)
expect(call.response.json).to.have.property('error')
```

- **Given:** login endpoint stubbed to return 500.
- **When:** API toggle login is attempted.
- **Then:** captured mock response has status 500 and error payload (no token).

---

## How to run

```bash
npm test -- --grep "Network contracts"
npx mocha tests/network/contracts.test.js --require tests/hooks.js
```

---

## Related references

- Interceptor: [`support/network/NetworkInterceptor.js`](../../../../support/network/NetworkInterceptor.js)
- Presets: [`support/network/presets.js`](../../../../support/network/presets.js)
- Assertions: [`support/network/assertions.js`](../../../../support/network/assertions.js)
- Login intercept (Phase 1+2): [`tests/auth/login.test.js`](../../../../tests/auth/login.test.js)
- Activity spy/mock: [`tests/activity/activity.test.js`](../../../../tests/activity/activity.test.js)
