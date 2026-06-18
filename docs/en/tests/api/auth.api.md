# API — Authentication (POST /api/auth/login)

**Source file:** [`auth.api.test.js`](../../../../tests/api/auth.api.test.js)

---

## Purpose

This module covers **contract and integration tests** for the login endpoint. It validates:

- Success response contract (status, content-type, timing, token, user)
- Token usability on subsequent authenticated requests
- 401 responses for invalid credentials
- 4xx responses for malformed payloads
- UI + network integration with API toggle and stubbed 500 error

Pure API tests use `publicRequest()` in this file. Browser + CDP contract tests live in [`contracts.test.js`](../../../../tests/network/contracts.test.js) — see [contracts.md](../network/contracts.md).

---

## Prerequisites

| Item | Detail |
|------|--------|
| **TestFlow** | Backend responding on `POST /api/auth/login` |
| **Credentials** | `DEMO_EMAIL` and `DEMO_PASSWORD` in environment variables |
| **Execution** | `npm run test:api` (runs all API specs) |

---

## Tags used

This spec has no explicit Selenium tags. It runs under the `api` project.

---

## Selenium / Mocha concepts

| Concept | Usage in this file |
|---------|-------------------|
| **`publicRequest()`** | HTTP client without browser (`support/api.js`) |
| **`before()`** | Single login request shared across valid-credential tests |
| **`validateWithSchema()`** | Ajv validation on API response body |
| **Network contracts** | Spy/mock + schema in [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js) |

---

## Step-by-step — block by block

### Block 1 — Constants and valid credentials setup

```typescript
import { test, expect, APIResponse } from 'mocha + chai'
import { LoginPage } from '../../pages/LoginPage'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../../support/helpers'

const ENDPOINT = '/api/auth/login'
const VALID = { email: DEMO_EMAIL, password: DEMO_PASSWORD }

describe('API — POST /api/auth/login', () => {
  describe('Valid credentials', () => {
    let res: APIResponse
    let body: Record<string, unknown>
    let duration: number

    beforeAll(async ({ request }) => {
      const start = Date.now()
      res = await request.post(ENDPOINT, { data: VALID })
      duration = Date.now() - start
      body = await res.json()
    })
```

- **Given:** valid DEMO credentials.
- **When:** a single POST runs in `beforeAll`.
- **Then:** response, body, and duration are shared across multiple assertions — reduces server load.

---

### Block 2 — Valid credentials assertions

```typescript
    it('returns status 200', async () => {
      expect(res.status()).toBe(200)
    })

    it('responds within 2000ms', async () => {
      expect(duration).toBeLessThan(2000)
    })

    it('body has token as non-empty string', async () => {
      expect(typeof body.token).toBe('string')
      expect((body.token as string).length).toBeGreaterThan(0)
    })

    it('token can authenticate a subsequent request', async ({ request }) => {
      const response = await request.get('/api/users', {
        headers: { Authorization: `Bearer ${body.token}` },
      })
      expect(response.status()).toBe(200)
    })
```

- **Given:** the shared login response.
- **When:** each test inspects a different contract aspect.
- **Then:** status 200, JSON content-type, fast response, valid token, and Bearer auth on `/api/users` all pass.

---

### Block 3 — Invalid credentials

```typescript
  describe('Invalid credentials', () => {
    it('returns 401 for wrong password', async ({ request }) => {
      const response = await request.post(ENDPOINT, {
        data: { email: VALID.email, password: 'wrongpassword' },
      })
      expect(response.status()).toBe(401)
    })

    it('error response has a non-empty error or message field', async ({ request }) => {
      const response = await request.post(ENDPOINT, {
        data: { email: VALID.email, password: 'wrong' },
      })
      const body = await response.json()
      const errText = (body.message as string) ?? (body.error as { message?: string })?.message
      expect(typeof errText).toBe('string')
      expect(errText.length).toBeGreaterThan(0)
    })
  })
```

- **Given:** invalid password or unknown email.
- **When:** POST is sent with bad credentials.
- **Then:** status is 401 and error body contains a message.

---

### Block 4 — Malformed request

```typescript
  describe('Malformed request', () => {
    it('returns 4xx when body is empty', async ({ request }) => {
      const response = await request.post(ENDPOINT, { data: {} })
      expect(response.status()).toBeGreaterThanOrEqual(400)
      expect(response.status()).toBeLessThanOrEqual(422)
    })
  })
```

- **Given:** incomplete login payloads (empty body, missing email, missing password).
- **When:** POST is sent.
- **Then:** status is in the 400–422 range.

---

### Block 5 — Network contracts (separate spec)

Browser intercept + Ajv hard contract tests moved to [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js):

```javascript
helpers.net.spy('POST', ENDPOINT, { alias: 'loginCall' })
await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

const call = await waitForIntercept(helpers.net, 'loginCall')
assertResponseSchema(call, loadFixture('schemas/auth-login.json'))
```

See [network/contracts.md](../network/contracts.md) for full walkthrough.

---

## How to run

```bash
npm run test:api
npx npm test tests/api/auth.api.test.js
```

---

## Related references

- Network contracts: [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js)
- Login UI + stub 500: [`tests/auth/login.test.js`](../../../../tests/auth/login.test.js)
