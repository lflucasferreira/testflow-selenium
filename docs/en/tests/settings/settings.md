# Settings

**Source file:** [`settings.test.js`](../../../../tests/settings/settings.test.js)

---

## Purpose

This suite validates the **Settings page** — profile, notifications, security, integrations, and danger zone. It covers:

- Profile form pre-fill, save, and timezone selection
- Notification toggles, volume slider, and digest checkbox
- Password change validation and success
- Two-factor authentication toggle
- Active session display
- API token copy/rotate with network interception
- Webhook URL save
- Delete account confirmation dialog

It demonstrates [`SettingsPage`](../../../../pages/SettingsPage.js) and optional network spying via `interceptPasswordChange` / `interceptRotateToken`.

> **Note:** Password change and token rotate are **UI-only** in the current TestFlow app. Tests assert network payload only when `helpers.net.get(alias)` returns a call.

---

## Prerequisites

| Item | Detail |
|------|--------|
| **TestFlow** | Running at `http://localhost:5050` |
| **Dependencies** | `npm install` at the project root |
| **Credentials** | `DEMO_EMAIL` and `DEMO_PASSWORD` in environment variables |
| **Execution** | `npm run test:settings` |

---

## Tags used

This spec has no explicit Selenium tags. It runs under the `settings` project.

---

## Selenium / Mocha concepts

| Concept | Usage in this file |
|---------|-------------------|
| [`visitAuthenticated`](../../../../support/auth.ts) | API login + navigation to `/web/settings.html` |
| **Page Object** | [`SettingsPage`](../../../../pages/SettingsPage.ts) |
| **`interceptPasswordChange()`** | Spy POST `/api/**` — alias `passwordChange` |
| **`interceptRotateToken()`** | Spy any `/api/` call — alias `rotateRequest` |
| **`helpers.net.get(alias)`** | Optional intercept assert (UI-only flows) |

---

## Step-by-step — block by block

### Block 1 — Setup

```typescript
import { test, expect } from 'mocha + chai'
import { SettingsPage } from '../../pages/SettingsPage'
import { visitAuthenticated } from '../../support/auth'

describe('Settings', () => {
  beforeEach(async ({ page, request }) => {
    await visitAuthenticated(page, request, '/web/settings.html')
    await expect(new SettingsPage(page).pageRoot()).toBeVisible()
  })
```

- **Given:** each test starts authenticated on the Settings page.
- **When:** `visitAuthenticated` injects session and navigates.
- **Then:** `page-settings` root is visible.

---

### Block 2 — Profile section

```typescript
  describe('Profile section', () => {
    it('shows pre-filled values for name and email', async ({ page }) => {
      const settings = new SettingsPage(page)
      await expect(settings.nameInput()).toHaveValue('Demo User')
      await expect(settings.emailInput()).toHaveValue('demo@automation.io')
    })

    it('saves profile and shows success message', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.fillName('Demo User Updated')
      await settings.saveProfile()
      await settings.shouldShowSaveSuccess()
    })
  })
```

- **Given:** the profile form is pre-filled with demo data.
- **When:** the user edits and saves.
- **Then:** a success message and toast confirm the save.

---

### Block 3 — Notifications

```typescript
  describe('Notifications section', () => {
    it('push notifications start as Off', async ({ page }) => {
      await new SettingsPage(page).shouldShowNotificationsOff()
    })

    it('toggles notifications On', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.toggleNotifications()
      await settings.shouldShowNotificationsOn()
    })

    it('volume slider updates the displayed value', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.setSlider(75)
      await expect(settings.volumeValue()).toHaveText('75')
    })
  })
```

- **Given:** default notification settings.
- **When:** toggles and slider are adjusted.
- **Then:** UI reflects On/Off state and numeric volume.

---

### Block 4 — Security — password & 2FA

```typescript
  describe('Security — password change', () => {
    it('shows error when new password is too short', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.submitPasswordChange('Demo123!', 'short')
      await settings.shouldShowPasswordError('8 characters')
    })

    it('shows success when a valid new password is provided', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.submitPasswordChange('Demo123!', 'NewPass123!')
      await expect(settings.passwordResult()).toContainText('updated')
    })
  })
```

- **Given:** the password change form.
- **When:** invalid or valid passwords are submitted.
- **Then:** validation errors or success message appears; fields clear on success.

**2FA toggle** verifies `aria-checked` and status text change between Disabled and Enabled.

---

### Block 5 — Integrations — API token & Webhook

```typescript
  describe('Integrations — API token', () => {
    it('generates a new token on Rotate', async ({ page }) => {
      const settings = new SettingsPage(page)
      const original = await settings.apiKeyDisplay().innerText()
      await settings.rotateToken()
      await expect(settings.apiKeyDisplay()).not.toHaveText(original)
    })

    it('password change request contains currentPassword and newPassword when API-driven @api', async function () {
      interceptPasswordChange(helpers.net)
      await settings.submitPasswordChange('Demo123!', 'NewPass123!')

      const call = helpers.net.get('passwordChange')
      if (call) {
        const body = assertRequestBodyKeys(call, ['currentPassword', 'newPassword'])
        expect(body.newPassword).to.equal('NewPass123!')
      }
    })

    it('rotate token triggers a request with token response when API-driven @api', async function () {
      interceptRotateToken(helpers.net)
      await settings.rotateToken()

      const call = helpers.net.get('rotateRequest')
      if (call) {
        assertRequestStatus(call, 200)
        assertResponseHasToken(call)
      }
    })
  })
```

- **Given:** an existing API token is displayed.
- **When:** Rotate is clicked.
- **Then:** a new token appears and the API returns 200 with a token string.

---

### Block 6 — Danger zone

```typescript
  describe('Danger zone', () => {
    it('delete account shows confirmation dialog', async ({ page }) => {
      let confirmCalled = false
      page.once('dialog', async (dialog) => {
        confirmCalled = true
        expect(dialog.type()).toBe('confirm')
        await dialog.dismiss()
      })
      await new SettingsPage(page).deleteAccountBtn().click()
      expect(confirmCalled).toBe(true)
    })
  })
```

- **Given:** the danger zone section is visible.
- **When:** Delete account is clicked.
- **Then:** a native confirm dialog appears (dismissed in test).

---

## How to run

```bash
npm run test:settings
npx npm test tests/settings/settings.test.js
```

---

## Related references

- Page Object: [`pages/SettingsPage.js`](../../../../pages/SettingsPage.js)
- Network presets: [`support/network/presets.js`](../../../../support/network/presets.js)
