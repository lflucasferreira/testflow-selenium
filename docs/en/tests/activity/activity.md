# Activity — Dynamic UI & API Interactions

**Source file:** [`activity.test.js`](../../../../tests/activity/activity.test.js)

---

## Purpose

This suite validates the **Activity page** — dynamic UI patterns including API fetch buttons, network stubbing, live counters, CI pipeline simulation, file upload, and fixture data. It covers:

- Fetch users via API with CDP spy (`interceptGetUsers`)
- Slow API simulation with `interceptSlowApi` (passthrough + delay)
- Mocked empty list via `mockApiGet`
- Live counter increment/decrement/reset
- Dynamic content loading

It demonstrates network interception via [`helpers.net`](../../../../support/network/NetworkInterceptor.js) (Chrome CDP).

---

## Prerequisites

| Item | Detail |
|------|--------|
| **TestFlow** | Running at `http://localhost:5050` |
| **Dependencies** | `npm install` at the project root |
| **Credentials** | `DEMO_EMAIL` and `DEMO_PASSWORD` in environment variables |
| **Fixtures** | [`fixtures/sample-upload.txt`](../../../../fixtures/sample-upload.txt), [`lookups/countries.json`](../../../../fixtures/lookups/countries.json) |
| **Execution** | `npm run test:activity` |

---

## Tags used

This spec has no explicit Selenium tags. Suite timeout is extended to 15 seconds via `describe.configure({ timeout: 15_000 })`.

---

## Selenium / Mocha concepts

| Concept | Usage in this file |
|---------|-------------------|
| [`visitWithSession`](../../../../support/auth.js) | API login + navigation to `/web/activity.html` |
| **`interceptGetUsers()`** | Phase 1 spy on GET `/api/users` |
| **`interceptSlowApi(ms)`** | Phase 2 passthrough delay on GET `/api/slow` |
| **`mockApiGet(fixture, pattern)`** | Phase 2 mock with fixture `users/empty-list.json` |
| **`waitForIntercept(net, alias)`** | Waits for CDP-captured call |
| **`assertRequestStatus(call, 200)`** | Asserts HTTP status on captured response |

---

## Step-by-step — block by block

### Block 1 — Setup

```javascript
const { visitWithSession } = require('../../support/auth')

beforeEach(async function () {
  const helpers = getHelpers()
  await visitWithSession(helpers, '/web/activity.html')
  await helpers.getByTestId('page-activity')
})
```

---

### Block 2 — API interactions (spy, mock, slow)

```javascript
const { interceptGetUsers, interceptSlowApi, mockApiGet } = require('../../support/network/presets')
const { waitForIntercept, assertRequestStatus } = require('../../support/network/assertions')

// Spy — real GET /api/users
interceptGetUsers(helpers.net)
await helpers.clickByTestId('fetch-users-btn')
const call = await waitForIntercept(helpers.net, 'getUsers')
assertRequestStatus(call, 200)

// Slow API — passthrough with 1500ms delay
await interceptSlowApi(helpers.net, 1500)
await helpers.clickByTestId('fetch-slow-btn')
await waitForIntercept(helpers.net, 'slowApi')

// Mock — empty users list
await mockApiGet(helpers.net, 'users/empty-list', /\/api\/users/)
await helpers.clickByTestId('fetch-users-btn')
await waitForIntercept(helpers.net, 'mock_users_empty-list')
// UI shows "Fetched 0 users"
```

- **Given:** Activity page with fetch buttons.
- **When:** spy/mock presets are registered before click.
- **Then:** CDP captures or fulfills the request; UI reflects the result.

---

### Block 3 — Live counter

```javascript
await helpers.clickByTestId('counter-increment')
await helpers.clickByTestId('counter-increment')
expect(await helpers.getTextByTestId('counter-value')).to.include('2')
```

---

## How to run

```bash
npm run test:activity
npx npm test tests/activity/activity.test.js
```

---

## Related references

- Network layer: [`support/network/NetworkInterceptor.js`](../../../../support/network/NetworkInterceptor.js)
- Hard contracts: [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js)
- Empty list fixture: [`fixtures/users/empty-list.json`](../../../../fixtures/users/empty-list.json)
