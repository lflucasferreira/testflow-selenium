# TestFlow Selenium — Training Documentation

Instructional material that explains **block by block** each test file in the project. Ideal for new students learning Selenium WebDriver, Page Objects, Mocha, and E2E/API automation.

Each document links to the corresponding test file with a relative path.

**Language:** English · [Português](../pt/README.md)

---

## How to use this material

1. Read the doc for the suite you will run or maintain.
2. Open the [test file](../..) linked at the top of the document.
3. Follow the explanation section by section while reading the code.
4. Run the suite locally:

```bash
npm test                                    # full suite (headless Chrome)
npm run test:headed                         # visible browser
npm run test:smoke                          # @smoke grep
npm run test:regression                     # @regression grep
npm run test:api                            # API specs only
npm run test:auth                           # auth suite
```

---

## Index by suite

### Smoke & Auth

| Suite | Documentation | Test file |
|-------|---------------|-----------|
| Smoke — navigation | [navigation.md](tests/smoke/navigation.md) | [`tests/smoke/navigation.test.js`](../../tests/smoke/navigation.test.js) |
| Auth — login | [login.md](tests/auth/login.md) | [`tests/auth/login.test.js`](../../tests/auth/login.test.js) |

### Authenticated pages

| Suite | Documentation | Test file |
|-------|---------------|-----------|
| Dashboard | [dashboard.md](tests/dashboard/dashboard.md) | [`tests/dashboard/dashboard.test.js`](../../tests/dashboard/dashboard.test.js) |
| Team | [team.md](tests/team/team.md) | [`tests/team/team.test.js`](../../tests/team/team.test.js) |
| Settings | [settings.md](tests/settings/settings.md) | [`tests/settings/settings.test.js`](../../tests/settings/settings.test.js) |
| Components | [components.md](tests/components/components.md) | [`tests/components/components.test.js`](../../tests/components/components.test.js) |
| Wizard | [wizard.md](tests/wizard/wizard.md) | [`tests/wizard/wizard.test.js`](../../tests/wizard/wizard.test.js) |
| Activity | [activity.md](tests/activity/activity.md) | [`tests/activity/activity.test.js`](../../tests/activity/activity.test.js) |
| Advanced | [advanced.md](tests/advanced/advanced.md) | [`tests/advanced/advanced.test.js`](../../tests/advanced/advanced.test.js) |
| UI States | [states.md](tests/states/states.md) | [`tests/states/states.test.js`](../../tests/states/states.test.js) |

### API & Network

| Suite | Documentation | Test file |
|-------|---------------|-----------|
| API — auth contract | [auth.api.md](tests/api/auth.api.md) | [`tests/api/auth.api.test.js`](../../tests/api/auth.api.test.js) |
| Network — hard contracts | [contracts.md](tests/network/contracts.md) | [`tests/network/contracts.test.js`](../../tests/network/contracts.test.js) |

> Smoke tests in [`navigation.test.js`](../../tests/smoke/navigation.test.js) also cover API health, login, users list, and error endpoints.

---

## Cross-cutting concepts

The docs cover, among other topics:

- **Mocha:** `describe`, `beforeEach`/`beforeAll`, tags in test titles (`@smoke`, `@regression`, `@api`)
- **Chai:** `expect` assertions with readable failure messages
- **Authentication:** `createAuthSession`, `visitWithSession` via [`support/auth.js`](../../support/auth.js)
- **Page Object Model:** classes in [`pages/`](../../pages/)
- **Helpers:** `getByTestId`, `clickByTestId`, explicit waits in [`support/helpers.js`](../../support/helpers.js)
- **API testing:** `publicRequest`, JSON Schema validation with Ajv
- **Network intercept (CDP):** `helpers.net` via [`NetworkInterceptor`](../../support/network/NetworkInterceptor.js) — spy, mock, `waitForIntercept`, presets in [`support/network/presets.js`](../../support/network/presets.js)
- **Test data:** JSON fixtures in [`fixtures/`](../../fixtures/), factories in [`support/factories/`](../../support/factories/)
- **Selectors:** `data-testid` via `helpers.getByTestId` — see [`selector-strategy.md`](../selector-strategy.md)
- **Reports:** mochawesome locally · Allure on CI/GitHub Pages

---

## Other materials in `docs/`

| Resource | Description |
|----------|-------------|
| [`slides/`](../slides/) | Introductory Selenium presentation (Reveal.js) |
| [`guia-completo.html`](../guia-completo.html) | Step-by-step guide in Portuguese (single page) |
| [`complete-guide.html`](../complete-guide.html) | Step-by-step guide in English (single page) |
| [`selector-strategy.md`](../selector-strategy.md) | `data-testid` via `helpers.getByTestId` |
| [`selenium-technical-interview-questions.md`](../selenium-technical-interview-questions.md) | Technical interview question bank (Portuguese) |

---

## Folder structure

```
docs/
├── README.md
├── guia-completo.html
├── complete-guide.html
├── selenium-technical-interview-questions.md
├── selector-strategy.md
├── en/
│   ├── README.md
│   └── tests/
├── pt/
│   ├── README.md
│   └── tests/
└── slides/
```

Each `.md` in `docs/en/tests/` mirrors the homonymous test under `tests/`.
