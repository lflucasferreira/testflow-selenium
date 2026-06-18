import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docs = path.join(root, 'docs')

const REMOVE_PATHS = [
  'en/tests/layout',
  'en/tests/widgets',
  'en/tests/visual',
  'en/tests/a11y',
  'en/tests/api/users.api.md',
  'en/tests/api/rules.api.md',
  'en/tests/api/env-diagnostics.md',
  'pt/tests/layout',
  'pt/tests/widgets',
  'pt/tests/visual',
  'pt/tests/a11y',
  'pt/tests/api/users.api.md',
  'pt/tests/api/rules.api.md',
  'pt/tests/api/env-diagnostics.md',
  'slides/assets/playwright-logo.svg',
  'playwright-technical-interview-questions.md',
]

const REPLACEMENTS = [
  ['testflow-playwright', 'testflow-selenium'],
  ['lflucasferreira/testflow-playwright', 'lflucasferreira/testflow-selenium'],
  ['playwright.yml', 'selenium.yml'],
  ['Playwright CI & Pages', 'Selenium CI & Pages'],
  ['Playwright E2E', 'Selenium E2E'],
  ['theme-playwright.css', 'theme-selenium.css'],
  ['playwright-logo.svg', 'selenium-logo.svg'],
  ['assets/playwright-logo.svg', 'assets/selenium-logo.svg'],
  ['slides/assets/playwright-logo.svg', 'slides/assets/selenium-logo.svg'],
  ['pw-docs-theme', 'wd-docs-theme'],
  ['--pw-', '--wd-'],
  ['playwright-technical-interview-questions.md', 'selenium-technical-interview-questions.md'],
  ['playwright.config.ts', '.mocharc.cjs'],
  ['globalSetup.ts', 'tests/hooks.js'],
  ['@playwright/test', 'mocha + chai'],
  ['playwright test', 'npm test'],
  ['npx playwright test', 'npx mocha'],
  ['page.getByTestId', 'helpers.getByTestId'],
  ['page.getByRole', 'helpers.getByTestId'],
  ['.spec.ts', '.test.js'],
  ['.spec.js', '.test.js'],
  ['navigation.spec.ts', 'navigation.test.js'],
  ['login.spec.ts', 'login.test.js'],
  ['dashboard.spec.ts', 'dashboard.test.js'],
  ['team.spec.ts', 'team.test.js'],
  ['settings.spec.ts', 'settings.test.js'],
  ['components.spec.ts', 'components.test.js'],
  ['wizard.spec.ts', 'wizard.test.js'],
  ['activity.spec.ts', 'activity.test.js'],
  ['advanced.spec.ts', 'advanced.test.js'],
  ['states.spec.ts', 'states.test.js'],
  ['auth.api.spec.ts', 'auth.api.test.js'],
  ['test.describe', 'describe'],
  ['test.beforeEach', 'beforeEach'],
  ['test.beforeAll', 'beforeAll'],
  ['test.afterEach', 'afterEach'],
  ['test.afterAll', 'afterAll'],
  ['test(', 'it('],
  ['https://playwright.dev/docs/intro', 'https://www.selenium.dev/documentation/'],
  ['Official docs', 'Selenium docs'],
  ['Playwright — Complete Guide', 'Selenium — Complete Guide'],
  ['Playwright — Guia Completo', 'Selenium — Guia Completo'],
  ['Playwright <span>Automation Suite</span>', 'Selenium <span>Automation Suite</span>'],
  ['Playwright Automation Suite', 'Selenium Automation Suite'],
  ['Playwright fundamentals', 'Selenium WebDriver fundamentals'],
  ['Introdução & Instalação', 'Introdução & Instalação'],
  ['testflow-playwright.', 'testflow-selenium.'],
  ['Playwright', 'Selenium'],
  ['playwright', 'selenium'],
]

function walkFiles(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else out.push(full)
  }
  return out
}

function applyReplacements(content) {
  let result = content
  for (const [from, to] of REPLACEMENTS) {
    result = result.replaceAll(from, to)
  }
  return result
}

for (const rel of REMOVE_PATHS) {
  const target = path.join(docs, rel)
  fs.rmSync(target, { recursive: true, force: true })
}

const themeSrc = path.join(docs, 'slides/css/theme-playwright.css')
const themeDest = path.join(docs, 'slides/css/theme-selenium.css')
if (fs.existsSync(themeSrc)) {
  let css = fs.readFileSync(themeSrc, 'utf8')
  css = css.replace(/Playwright-branded/g, 'Selenium-branded')
  css = css.replace(/playwright/gi, 'selenium')
  fs.writeFileSync(themeDest, css)
  fs.rmSync(themeSrc, { force: true })
}

const textExtensions = new Set([
  '.html', '.md', '.css', '.js', '.json', '.svg', '.sh', '.mjs',
])

for (const filePath of walkFiles(docs)) {
  const ext = path.extname(filePath)
  if (!textExtensions.has(ext)) continue
  if (filePath.endsWith('fetch-colored-logos.sh')) continue

  let content = fs.readFileSync(filePath, 'utf8')
  content = applyReplacements(content)
  fs.writeFileSync(filePath, content)
}

console.log('Docs adapted for testflow-selenium')
