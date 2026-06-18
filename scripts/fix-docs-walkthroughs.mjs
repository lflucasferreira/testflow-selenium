import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docs = path.join(root, 'docs')

const MD_REPLACEMENTS = [
  ['getAuthToken', 'createAuthSession'],
  ['visitWithToken', 'visitWithSession'],
  ['loginViaApi', 'createAuthSession'],
  ['playwright.config.ts', '.mocharc.cjs'],
  ['config/env.js', 'config/env.js'],
  ['Selenium concepts', 'Selenium / Mocha concepts'],
  ['Selenium native test tags', 'Mocha grep tags in test titles'],
  ["{ tag: '@smoke' }", "'@smoke' in test title"],
  ['request fixture', 'publicRequest helper'],
  ['page.evaluate()', 'helpers.executeScript() / readSessionStorage()'],
  ['npx selenium test tests/', 'npx mocha tests/'],
  ['npm run test:grep:smoke', 'npm run test:smoke'],
  ['npm run test:a11y', 'npm test'],
  ['tests/a11y/a11y.test.js', 'tests/states/states.test.js'],
  ['a11y/a11y.md', 'states/states.md'],
  ['Cross-browser smoke (Firefox / WebKit)', 'Smoke gate in CI (selenium.yml)'],
  ['# Smoke cross-browser (Firefox / WebKit)', '# Smoke gate'],
  ['page-load tests', 'page-load tests'],
  ['BASE_URL configured in `.mocharc.cjs`', 'BASE_URL configured in `config/env.js`'],
  ['DEMO_EMAIL and DEMO_PASSWORD', 'SELENIUM_DEMO_EMAIL and SELENIUM_DEMO_PASSWORD'],
]

function walkMd(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkMd(full)
    else if (entry.name.endsWith('.md')) {
      let content = fs.readFileSync(full, 'utf8')
      for (const [from, to] of MD_REPLACEMENTS) {
        content = content.replaceAll(from, to)
      }
      content = content.replace(/- A11y suite[^\n]*\n/g, '')
      content = content.replace(/- Suite A11y[^\n]*\n/g, '')
      fs.writeFileSync(full, content)
    }
  }
}

walkMd(path.join(docs, 'en'))
walkMd(path.join(docs, 'pt'))
console.log('Walkthrough markdown files updated for Selenium')
