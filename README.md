# testflow-selenium

Selenium WebDriver E2E automation for [TestFlow](https://github.com/qaschoolbr/testflow) — a web sandbox for QA practice and automation learning. Mirrors the structure and coverage of `testflow-cypress` using pure Selenium (no WebDriverIO, no Nightwatch).

## Stack

| Tool | Version | Purpose |
|------|---------|---------|
| selenium-webdriver | 4.x | Browser automation |
| Mocha | 11.x | Test runner |
| Chai | 4.x | Assertions |
| mochawesome | 7.x | HTML/JSON reports |
| Ajv | 8.x | JSON Schema contract validation (API tests) |
| @faker-js/faker | 9.x | Test data factories |

## Test coverage

| Suite | Spec | Tags |
|-------|------|------|
| Smoke | `tests/smoke/navigation.test.js` | `@smoke` |
| Auth | `tests/auth/login.test.js` | `@regression` |
| Dashboard | `tests/dashboard/dashboard.test.js` | `@regression` |
| Team | `tests/team/team.test.js` | `@regression` |
| Settings | `tests/settings/settings.test.js` | `@regression` |
| Components | `tests/components/components.test.js` | `@regression` |
| Wizard | `tests/wizard/wizard.test.js` | `@regression` |
| Advanced | `tests/advanced/advanced.test.js` | `@regression` |
| Activity | `tests/activity/activity.test.js` | `@regression` |
| States | `tests/states/states.test.js` | `@regression` |
| API | `tests/api/*.test.js` | `@api`, `@regression` |

Traceable test case IDs use the `[TC-xxxx]` prefix — see `support/enums/testCases.js`.

## Prerequisites

- Node.js 20+
- Google Chrome (managed by Selenium Manager)
- TestFlow running on port `5050`:

```bash
docker run -p 5050:5050 qaschool/testflow:latest
```

## Setup

```bash
npm install
```

### Credentials

| Field | Value |
|-------|-------|
| Email | `demo@automation.io` |
| Password | `Demo123!` |

Override via environment variables:

```bash
export SELENIUM_DEMO_EMAIL=demo@automation.io
export SELENIUM_DEMO_PASSWORD=your-secret
```

### Environments

| ENV | Base URL | How to set |
|-----|----------|------------|
| `local` | `http://localhost:5050` | default |
| `ci` | `http://localhost:5050` | `SELENIUM_ENV=ci` |
| `staging` | custom | `SELENIUM_ENV=staging STAGING_URL=https://...` |

## Running tests

```bash
# Full suite
npm test

# Headed mode (visible browser)
npm run test:headed

# By tag (grep in test titles)
npm run test:smoke
npm run test:regression
npm run test:critical

# By suite
npm run test:auth
npm run test:dashboard
npm run test:team
npm run test:api

# Smoke + open HTML report
npm run test:smoke:report
```

## Selector strategy

E2E tests use TestFlow `data-testid` attributes, same as `testflow-cypress`.

## Project structure

```
testflow-selenium/
├── config/          # Environment resolution
├── fixtures/        # Test data + JSON Schemas
├── pages/           # Page Objects
├── support/         # Driver, helpers, auth, API, factories
├── tests/           # Mocha specs by feature
├── scripts/         # Run helpers
└── reports/         # mochawesome output (gitignored)
```

## CI/CD

Pipeline: `.github/workflows/selenium.yml`

| Job | What it runs |
|-----|--------------|
| `smoke` | `@smoke` grep gate |
| `regression` | `@regression` grep gate |
| `selenium-run` | Full E2E suite |
| `report` | Merged mochawesome HTML artifact |

## Differences from testflow-cypress

| Feature | Cypress | Selenium |
|---------|---------|----------|
| Component tests | Yes | No (E2E only) |
| Visual regression (Percy) | Yes | No |
| Accessibility (axe) | Yes | Not included |
| Network intercepts | `cy.intercept` | UI outcome assertions |
| Cypress Cloud | Yes | mochawesome artifacts |

## Technologies

Selenium WebDriver 4, Mocha, Chai, mochawesome, Ajv, GitHub Actions.

## License

Private — see repository owner.
