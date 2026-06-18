# Selector Strategy — TestFlow E2E

This Selenium project interacts with the TestFlow sandbox app exclusively through **`data-testid`** attributes. There are **no component tests** in this repository — all specs are E2E or API.

## E2E (TestFlow app)

TestFlow renders UI with `data-testid`. Use the shared `Helpers` class:

```js
await helpers.getByTestId('login-email')
// equivalent: driver.findElement(By.css('[data-testid="login-email"]'))
```

Page Objects and E2E specs should prefer `getByTestId` when interacting with the real application.

## Page Objects

Page Object classes in [`pages/`](../pages/) receive `Helpers` and expose methods that wrap `getByTestId`:

```js
// pages/LoginPage.js
async fillEmail(email) {
  await this.helpers.typeByTestId('login-email', email)
  return this
}
```

This keeps selectors centralized and readable in spec files.

## When to use other locators

| Context | Preferred locator | Notes |
|---------|-------------------|-------|
| TestFlow UI elements | `helpers.getByTestId(...)` | Primary strategy — stable, app-defined |
| CSS classes (internal state) | `By.css('.class')` | Only when no test ID exists (e.g. `.active`, `.tab-panel.active`) |
| Shadow DOM / iframes | `helpers.executeScript(...)` | See [`advanced.test.js`](../tests/advanced/advanced.test.js) |
| Third-party widgets (Select2, SweetAlert2) | CSS selectors on vendor DOM | `.select2-container`, `.swal2-popup` — last resort |
| Native `<select>` | `helpers.selectByTestId(...)` | Uses Selenium `Select` class |

## What this repo does not use

- **Component test mount helpers** — no isolated component specs; all tests run against the full app at `http://localhost:5050`.
- **Visual regression (Percy/snapshots)** — not included in this Selenium suite.
- **Accessibility scans (axe)** — not included; see `testflow-playwright` or `testflow-cypress` for a11y coverage.

## Hook / test ID maps

Page Objects in [`pages/`](../pages/) are the single source of truth for element locators. When the app adds a new interactive element, add a method to the relevant Page Object rather than inlining selectors in specs.

## Onboarding tour

Tests call `helpers.skipOnboardingTour()` (via `BasePage.visit` and global hooks) to dismiss the first-run tour by setting `localStorage['onboarding-dismissed']`.
