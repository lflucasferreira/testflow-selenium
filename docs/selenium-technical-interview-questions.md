# Selenium WebDriver — Perguntas Técnicas para Entrevistas

> Banco de perguntas para entrevistas com recrutadores técnicos, QA leads, SDETs e engenheiros de software.  
> Cobertura baseada no conteúdo dos slides (`docs/slides/index.html`), na suíte **testflow-selenium** (Selenium WebDriver 4 + Mocha 11 + Chai) e em tópicos frequentes em empresas brasileiras e internacionais.  
> **Respostas completas (PT/EN):** [`selenium-qa-pt.json`](./selenium-qa-pt.json) · [`selenium-qa-en.json`](./selenium-qa-en.json) · UI interativa no [curriculum](/interview/selenium)  
> **Legenda:** `[SLIDE]` = abordado na apresentação · `[PROJETO]` = presente na suíte TestFlow · `[EXTRA]` = comum em entrevistas, fora dos slides/projeto.

---

## Índice

1. [Conceitos Fundamentais](#1-conceitos-fundamentais)
2. [WebDriver Protocol e Arquitetura Interna](#2-webdriver-protocol-e-arquitetura-interna)
3. [Selenium Manager, Instalação e Configuração](#3-selenium-manager-instalação-e-configuração)
4. [Estrutura de Projeto e Organização](#4-estrutura-de-projeto-e-organização)
5. [Mocha, describe/it e Hooks](#5-mocha-describeit-e-hooks)
6. [Seletores e Localização de Elementos](#6-seletores-e-localização-de-elementos)
7. [Interações e Navegação](#7-interações-e-navegação)
8. [Chai Assertions e Explicit Waits (until)](#8-chai-assertions-e-explicit-waits-until)
9. [Network, Mock e Interceptação](#9-network-mock-e-interceptação)
10. [API Testing com fetch e support/api](#10-api-testing-com-fetch-e-supportapi)
11. [Autenticação e Sessão](#11-autenticação-e-sessão)
12. [Page Object Model (POM)](#12-page-object-model-pom)
13. [Fixtures JSON, Factories e Dados de Teste](#13-fixtures-json-factories-e-dados-de-teste)
14. [Organização de Specs e Tags Mocha](#14-organização-de-specs-e-tags-mocha)
15. [Shadow DOM, Iframe e Casos Especiais](#15-shadow-dom-iframe-e-casos-especiais)
16. [UI States, Wizard, Activity e Shell](#16-ui-states-wizard-activity-e-shell)
17. [Debug e Troubleshooting](#17-debug-e-troubleshooting)
18. [Multi-ambiente, CI/CD e Execução](#18-multi-ambiente-cicd-e-execução)
19. [Relatórios: mochawesome e allure-mocha](#19-relatórios-mochawesome-e-allure-mocha)
20. [Flakiness, Debugging e Estabilidade](#20-flakiness-debugging-e-estabilidade)
21. [Comparações Selenium vs Cypress vs Playwright](#21-comparações-selenium-vs-cypress-vs-playwright)
22. [Padrões Enterprise e API Avançada](#22-padrões-enterprise-e-api-avançada)
23. [Segurança e Boas Práticas](#23-segurança-e-boas-práticas)
24. [Cenários Comportamentais e Situação-Problema](#24-cenários-comportamentais-e-situação-problema)
25. [Perguntas de Recrutador / Screening](#25-perguntas-de-recrutador--screening)

---

## 1. Conceitos Fundamentais

| # | Pergunta | Tag |
|---|----------|-----|
| 1.1 | O que é Selenium WebDriver e quem o mantém? | `[SLIDE]` |
| 1.2 | Qual a diferença entre Selenium IDE, Selenium Grid e WebDriver? | `[SLIDE]` `[EXTRA]` |
| 1.3 | Para que tipos de teste o Selenium WebDriver foi projetado (E2E, UI, integração)? | `[SLIDE]` |
| 1.4 | Quais browsers o Selenium WebDriver 4 suporta nativamente? | `[SLIDE]` `[EXTRA]` |
| 1.5 | Qual a diferença entre teste E2E, teste de integração e teste de API no contexto Selenium? | `[SLIDE]` |
| 1.6 | O Selenium substitui testes unitários? Por quê? | `[EXTRA]` |
| 1.7 | Quais linguagens/bindings o Selenium suporta oficialmente? | `[SLIDE]` |
| 1.8 | O Selenium funciona com aplicações mobile nativas (iOS/Android)? | `[EXTRA]` |
| 1.9 | O Selenium consegue testar aplicações cross-origin e iframes? | `[SLIDE]` `[PROJETO]` |
| 1.10 | Qual a diferença entre `npm test`, `npm run test:headed` e `HEADLESS=false`? | `[SLIDE]` `[PROJETO]` |
| 1.11 | Por que o Selenium **não** tem auto-wait nativo como Playwright? | `[SLIDE]` `[EXTRA]` |
| 1.12 | O que é **implicit wait** vs **explicit wait** no Selenium? | `[SLIDE]` `[PROJETO]` |
| 1.13 | Por que o testflow-selenium define `implicit: 0` no driver? | `[PROJETO]` |
| 1.14 | Qual a diferença entre `selenium-webdriver` (library) e frameworks como WebdriverIO? | `[EXTRA]` |
| 1.15 | O Selenium é open source? Existe Selenium Grid comercial/cloud? | `[EXTRA]` |
| 1.16 | Em que cenário você escolheria Selenium em vez de Cypress ou Playwright? | `[EXTRA]` |
| 1.17 | O Selenium usa qual protocolo para comunicar com o browser? | `[SLIDE]` |
| 1.18 | O que é um **WebDriver session**? | `[EXTRA]` |
| 1.19 | Qual a diferença entre `driver`, `Browser` e `WebElement`? | `[EXTRA]` |
| 1.20 | É possível rodar testes de API sem abrir browser no testflow-selenium? | `[SLIDE]` `[PROJETO]` |

---

## 2. WebDriver Protocol e Arquitetura Interna

| # | Pergunta | Tag |
|---|----------|-----|
| 2.1 | O que é o **WebDriver Protocol (W3C)** e como o Selenium 4 o implementa? | `[SLIDE]` |
| 2.2 | Qual a diferença entre W3C WebDriver e o protocolo legado JSON Wire? | `[EXTRA]` |
| 2.3 | Descreva o fluxo: Test Script → WebDriver Client → Browser Driver → Browser. | `[SLIDE]` |
| 2.4 | O que é **ChromeDriver** e qual seu papel na automação? | `[SLIDE]` |
| 2.5 | Como o Selenium 4 se comunica com Chrome via **BiDi** (Bidirectional)? | `[EXTRA]` |
| 2.6 | Por que Selenium usa `async/await` em JavaScript em vez de command queue? | `[EXTRA]` |
| 2.7 | O que acontece se você esquecer `await` em `driver.findElement()`? | `[EXTRA]` |
| 2.8 | Como funciona o isolamento entre testes quando há um único driver compartilhado? | `[PROJETO]` |
| 2.9 | O Selenium injeta código na aplicação como o Cypress? | `[EXTRA]` |
| 2.10 | O que é **StaleElementReferenceException** e por que ocorre? | `[SLIDE]` `[EXTRA]` |
| 2.11 | Como o WebDriver representa um elemento no DOM (`WebElement`)? | `[EXTRA]` |
| 2.12 | O que é out-of-process browser automation vs in-browser? | `[EXTRA]` |
| 2.13 | Como `driver.executeScript()` executa JavaScript no contexto da página? | `[SLIDE]` `[PROJETO]` |
| 2.14 | Qual a diferença entre `driver.get()` e `driver.navigate().to()`? | `[EXTRA]` |
| 2.15 | Como o WebDriver gerencia cookies, storage e janelas/abas? | `[EXTRA]` |

---

## 3. Selenium Manager, Instalação e Configuração

| # | Pergunta | Tag |
|---|----------|-----|
| 3.1 | Quais são os pré-requisitos para rodar testflow-selenium (Node, Chrome)? | `[SLIDE]` `[PROJETO]` |
| 3.2 | O que é **Selenium Manager** e o que ele resolve automaticamente? | `[SLIDE]` |
| 3.3 | Selenium Manager substitui a instalação manual de ChromeDriver — como funciona? | `[SLIDE]` `[PROJETO]` |
| 3.4 | Como resolver problemas de proxy corporativo (Zscaler) ao baixar drivers? | `[SLIDE]` `[EXTRA]` |
| 3.5 | Para que serve `NODE_EXTRA_CA_CERTS` vs `NODE_TLS_REJECT_UNAUTHORIZED=0`? | `[SLIDE]` `[EXTRA]` |
| 3.6 | O que é `.mocharc.cjs` e quais opções são essenciais no testflow-selenium? | `[SLIDE]` `[PROJETO]` |
| 3.7 | Para que serve `baseUrl` em `config/env.js`? | `[SLIDE]` `[PROJETO]` |
| 3.8 | Qual a função de `spec: 'tests/**/*.test.js'` no Mocha? | `[SLIDE]` `[PROJETO]` |
| 3.9 | Como configurar viewport via `windowWidth` / `windowHeight`? | `[SLIDE]` `[PROJETO]` |
| 3.10 | O que faz `timeout: 120000` no `.mocharc.cjs` vs timeouts do WebDriver? | `[SLIDE]` `[PROJETO]` |
| 3.11 | Como configurar `retries` via `TEST_RETRIES` ou CI? | `[SLIDE]` `[PROJETO]` |
| 3.12 | Como passar variáveis via `process.env` (`BASE_URL`, `DEMO_PASSWORD`)? | `[SLIDE]` `[PROJETO]` |
| 3.13 | Como configurar múltiplos ambientes (`local`, `ci`, `staging`)? | `[SLIDE]` `[PROJETO]` |
| 3.14 | O que faz `HEADLESS=false` para execução headed? | `[SLIDE]` `[PROJETO]` |
| 3.15 | Como definir browser específico via `BROWSER=chrome`? | `[PROJETO]` |
| 3.16 | Como configurar Chrome options (`--headless=new`, `--no-sandbox`)? | `[SLIDE]` `[PROJETO]` |
| 3.17 | O que faz `driver.manage().setTimeouts({ implicit, pageLoad, script })`? | `[SLIDE]` `[PROJETO]` |
| 3.18 | Por que `--disable-dev-shm-usage` é comum em CI/Docker? | `[PROJETO]` |
| 3.19 | Como filtrar specs com `--grep '@smoke'` ou `--spec 'tests/auth/**'`? | `[SLIDE]` `[PROJETO]` |
| 3.20 | Qual a diferença entre `scripts/wd-run.sh` e `npx mocha` direto? | `[PROJETO]` |

---

## 4. Estrutura de Projeto e Organização

| # | Pergunta | Tag |
|---|----------|-----|
| 4.1 | Descreva a estrutura do **testflow-selenium** (`pages/`, `support/`, `tests/`, `fixtures/`). | `[SLIDE]` `[PROJETO]` |
| 4.2 | Qual a diferença entre `pages/` (POM) e `support/` (helpers, auth, driver)? | `[SLIDE]` `[PROJETO]` |
| 4.3 | Onde colocar fixtures JSON estáticas vs factories JavaScript? | `[SLIDE]` `[PROJETO]` |
| 4.4 | Como organizar specs por feature vs por tipo (smoke, regression)? | `[SLIDE]` `[PROJETO]` |
| 4.5 | Qual convenção de nomenclatura para arquivos `.test.js`? | `[SLIDE]` `[PROJETO]` |
| 4.6 | Um arquivo de spec deve testar uma feature ou múltiplas? Justifique. | `[SLIDE]` `[PROJETO]` |
| 4.7 | Como separar testes API (`tests/api/`) de E2E UI? | `[SLIDE]` `[PROJETO]` |
| 4.8 | Onde colocar enums, timeouts e constantes compartilhadas (`support/enums/`)? | `[SLIDE]` `[PROJETO]` |
| 4.9 | Como versionar credenciais sem commitar secrets? | `[SLIDE]` `[PROJETO]` |
| 4.10 | Qual estratégia para monorepos com múltiplos frontends? | `[EXTRA]` |
| 4.11 | Como espelhar estrutura Cypress/Playwright (`testflow-cypress`, `testflow-playwright`)? | `[SLIDE]` `[PROJETO]` |
| 4.12 | Quando criar subpastas por área (`tests/wizard/`, `tests/states/`)? | `[PROJETO]` |
| 4.13 | O que colocar em `config/env.js` vs `support/driver.js`? | `[PROJETO]` |
| 4.14 | Para que serve `support/elements/index.js`? | `[PROJETO]` |

---

## 5. Mocha, describe/it e Hooks

| # | Pergunta | Tag |
|---|----------|-----|
| 5.1 | O que é Mocha e qual seu papel no testflow-selenium? | `[SLIDE]` `[PROJETO]` |
| 5.2 | Qual a diferença entre `describe`, `it` e `context`? | `[SLIDE]` |
| 5.3 | O que são **Mocha hooks** (`before`, `beforeEach`, `afterEach`, `afterAll`)? | `[SLIDE]` `[PROJETO]` |
| 5.4 | Como `tests/hooks.js` inicializa o WebDriver globalmente? | `[SLIDE]` `[PROJETO]` |
| 5.5 | O que faz `mochaHooks.beforeAll` com `getDriver()` e `new Helpers(driver)`? | `[PROJETO]` |
| 5.6 | Por que `global.getHelpers()` expõe helpers para os specs? | `[PROJETO]` |
| 5.7 | Como `beforeEach` em hooks.js chama `skipOnboardingTour()`? | `[PROJETO]` |
| 5.8 | Como `afterEach` captura screenshot em falha e anexa ao Allure? | `[PROJETO]` |
| 5.9 | Qual a diferença entre `beforeAll` e `beforeEach` no Mocha? | `[SLIDE]` `[PROJETO]` |
| 5.10 | Quando usar `before` (sync) vs `before(async function())`? | `[SLIDE]` `[PROJETO]` |
| 5.11 | O que acontece se um hook falhar no setup? | `[EXTRA]` |
| 5.12 | Como compartilhar estado entre testes de forma segura (evitar)? | `[EXTRA]` |
| 5.13 | Qual a diferença entre `it.only`, `it.skip` e `describe.skip`? | `[EXTRA]` |
| 5.14 | Como condicionar skip com `this.skip()` dentro do teste? | `[EXTRA]` |
| 5.15 | O que é `this.currentTest` nos hooks Mocha? | `[PROJETO]` |
| 5.16 | Como `afterAll` encerra o driver com `quitDriver()`? | `[PROJETO]` |
| 5.17 | Por que API tests usam `before` para response compartilhada? | `[SLIDE]` `[PROJETO]` |

---

## 6. Seletores e Localização de Elementos

| # | Pergunta | Tag |
|---|----------|-----|
| 6.1 | Por que `data-testid` é preferível a classes CSS? | `[SLIDE]` `[PROJETO]` |
| 6.2 | Como usar `helpers.getByTestId('login-email')`? | `[SLIDE]` `[PROJETO]` |
| 6.3 | Qual a hierarquia recomendada: testid → role/label → text → CSS? | `[SLIDE]` `[EXTRA]` |
| 6.4 | Como funciona `testIdSelector()` em `support/helpers.js`? | `[PROJETO]` |
| 6.5 | Qual a diferença entre `By.css`, `By.id`, `By.xpath` e `By.name`? | `[SLIDE]` `[EXTRA]` |
| 6.6 | Como encadear busca com `element.findElement(By.css(...))`? | `[SLIDE]` `[PROJETO]` |
| 6.7 | Como selecionar múltiplos elementos com `findElements()`? | `[SLIDE]` `[PROJETO]` |
| 6.8 | Como selecionar células de tabela por `data-row-id` (`cell-name-{id}`)? | `[SLIDE]` `[PROJETO]` |
| 6.9 | Como evitar seletores acoplados a texto que muda com i18n? | `[SLIDE]` `[EXTRA]` |
| 6.10 | O Selenium suporta XPath? Quando usar? | `[EXTRA]` |
| 6.11 | O que é `getByHook()` com fallback `data-cy-hook` / `data-testid`? | `[PROJETO]` |
| 6.12 | Como lidar com elementos duplicados no DOM? | `[EXTRA]` |
| 6.13 | O que é um seletor brittle? Dê exemplos do TestFlow. | `[PROJETO]` |
| 6.14 | Como usar `By.css('[data-testid="x"]')` vs helper encapsulado? | `[PROJETO]` |
| 6.15 | Qual a diferença entre `elementLocated` e `elementIsVisible`? | `[SLIDE]` `[PROJETO]` |

---

## 7. Interações e Navegação

| # | Pergunta | Tag |
|---|----------|-----|
| 7.1 | Para que serve `BasePage.visit(path)` com `baseUrl`? | `[SLIDE]` `[PROJETO]` |
| 7.2 | Qual a diferença entre `element.clear()` + `sendKeys()` vs `sendKeys` direto? | `[SLIDE]` `[PROJETO]` |
| 7.3 | O que faz `element.click()` e quando usar `Actions`? | `[SLIDE]` `[PROJETO]` |
| 7.4 | Como interagir com `<select>` usando `Select` do selenium-webdriver? | `[SLIDE]` `[PROJETO]` |
| 7.5 | Como marcar checkbox/radio com `.click()`? | `[SLIDE]` `[PROJETO]` |
| 7.6 | Como simular teclas com `Key.ENTER`, `Key.ESCAPE` e `Actions`? | `[SLIDE]` `[PROJETO]` |
| 7.7 | Como fechar modal com `helpers.pressEscape()`? | `[SLIDE]` `[PROJETO]` |
| 7.8 | Como usar `executeScript()` para sessionStorage/localStorage? | `[SLIDE]` `[PROJETO]` |
| 7.9 | Como fazer upload de arquivo com `sendKeys('/path/to/file')`? | `[EXTRA]` |
| 7.10 | Como testar download no Selenium (limitações vs Playwright)? | `[EXTRA]` |
| 7.11 | Como interagir com hover usando `Actions().move()`? | `[EXTRA]` |
| 7.12 | Como testar drag-and-drop com `Actions().dragAndDrop()`? | `[EXTRA]` |
| 7.13 | Como abrir e trocar para nova aba com `getAllWindowHandles()`? | `[EXTRA]` |
| 7.14 | Como usar `driver.navigate().back()` e `.forward()`? | `[EXTRA]` |
| 7.15 | Como lidar com alertas nativos (`switchTo().alert()`)? | `[PROJETO]` |
| 7.16 | Como scrollar elemento into view antes de clicar? | `[EXTRA]` |
| 7.17 | Como interagir com elementos `contenteditable`? | `[EXTRA]` |

---

## 8. Chai Assertions e Explicit Waits (until)

| # | Pergunta | Tag |
|---|----------|-----|
| 8.1 | Qual a diferença entre Chai `expect` e assertions nativas do Mocha? | `[SLIDE]` |
| 8.2 | Como validar visibilidade com `element.isDisplayed()` + Chai? | `[SLIDE]` `[PROJETO]` |
| 8.3 | Como validar URL com `expect(url).to.include('/dashboard')`? | `[SLIDE]` `[PROJETO]` |
| 8.4 | Como validar texto com `getText()` e `expect(text).to.include(...)`? | `[SLIDE]` `[PROJETO]` |
| 8.5 | Como contar elementos com `findElements().length`? | `[SLIDE]` `[PROJETO]` |
| 8.6 | Como validar atributos com `getAttribute()`? | `[SLIDE]` `[PROJETO]` |
| 8.7 | Como validar valor de input com `getValueByTestId()`? | `[SLIDE]` `[PROJETO]` |
| 8.8 | O que é `until.elementLocated()` e quando usar? | `[SLIDE]` `[PROJETO]` |
| 8.9 | O que é `until.elementIsVisible()` vs `elementLocated`? | `[SLIDE]` `[PROJETO]` |
| 8.10 | Como `waitForVisible()` em Helpers combina located + visible? | `[PROJETO]` |
| 8.11 | O que é `until.urlContains()`, `until.titleIs()`, `until.alertIsPresent()`? | `[SLIDE]` `[EXTRA]` |
| 8.12 | Por que evitar `driver.sleep(5000)` na maioria dos casos? | `[SLIDE]` `[EXTRA]` |
| 8.13 | Como implementar poll manual com loop + `until` para estados async? | `[SLIDE]` `[PROJETO]` |
| 8.14 | Como validar payload API com `expect(body).to.deep.include({...})`? | `[SLIDE]` `[PROJETO]` |
| 8.15 | Como usar `expect(...).to.eventually` com Chai-as-promised? | `[EXTRA]` |
| 8.16 | Como validar que elemento desapareceu após ação async? | `[SLIDE]` `[PROJETO]` |
| 8.17 | Como usar `existsByTestId()` vs `isVisibleByTestId()`? | `[PROJETO]` |
| 8.18 | Qual timeout usar: Mocha test timeout vs WebDriver wait timeout? | `[PROJETO]` |

---

## 9. Network, Mock e Interceptação

| # | Pergunta | Tag |
|---|----------|-----|
| 9.1 | O Selenium WebDriver tem equivalente nativo a `page.route()` do Playwright? | `[SLIDE]` `[EXTRA]` |
| 9.2 | Quais alternativas para mock de rede em Selenium (CDP, proxy, stub JS)? | `[EXTRA]` |
| 9.3 | Como testar UI que chama API real vs mockada no testflow-selenium? | `[PROJETO]` |
| 9.4 | Como usar Chrome DevTools Protocol (CDP) para interceptar requests? | `[EXTRA]` |
| 9.5 | Como simular erro 500 na UI sem route handler nativo? | `[EXTRA]` |
| 9.6 | Como validar que botão disparou fetch real (`activity.test.js`)? | `[PROJETO]` |
| 9.7 | Qual a diferença entre spy (observar) e mock (simular resposta)? | `[SLIDE]` |
| 9.8 | Como inspecionar network logs via CDP `Network.enable`? | `[EXTRA]` |
| 9.9 | Como stubar `fetch` via `executeScript` antes da ação? | `[EXTRA]` |
| 9.10 | Quando mock de API mascara bug real — como equilibrar? | `[EXTRA]` |
| 9.11 | Como testar retry de API na UI com mocks sequenciais? | `[EXTRA]` |
| 9.12 | Route/intercept funciona em API tests com `fetch` direto? | `[PROJETO]` |
| 9.13 | O que faz `NetworkInterceptor.attach(driver)` no `beforeAll`? | `[PROJETO]` |
| 9.14 | Qual a diferença entre `waitForIntercept()` e `helpers.net.get()`? | `[PROJETO]` |
| 9.15 | Quais presets existem em `support/network/presets.js`? | `[PROJETO]` |
| 9.16 | Por que interceptação CDP exige Chrome no testflow-selenium? | `[PROJETO]` |
| 9.17 | Como validar contrato REST capturado na UI com Ajv (`assertResponseSchema`)? | `[PROJETO]` |

---

## 10. API Testing com fetch e support/api

| # | Pergunta | Tag |
|---|----------|-----|
| 10.1 | Qual a diferença entre testar API com `fetch` vs Postman/Newman? | `[SLIDE]` `[EXTRA]` |
| 10.2 | O `publicRequest()` em `support/api.js` passa pelo browser? | `[SLIDE]` `[PROJETO]` |
| 10.3 | Como fazer POST login e validar token na resposta? | `[SLIDE]` `[PROJETO]` |
| 10.4 | Como validar status code e shape do body em API tests? | `[SLIDE]` `[PROJETO]` |
| 10.5 | Como implementar `validateWithSchema()` com Ajv para contratos REST? | `[SLIDE]` `[PROJETO]` |
| 10.6 | Como medir SLA com `Date.now()` e `expect(duration).to.be.below(ms)`? | `[SLIDE]` `[EXTRA]` |
| 10.7 | Como usar `before()` para compartilhar response entre testes API? | `[SLIDE]` `[PROJETO]` |
| 10.8 | Qual a arquitetura "write API + read API" para validar persistência? | `[SLIDE]` |
| 10.9 | Como testar endpoints de erro (401, 404, 422)? | `[SLIDE]` `[PROJETO]` |
| 10.10 | Como implementar request autenticado com Bearer token? | `[SLIDE]` `[PROJETO]` |
| 10.11 | Como criar request sem Authorization para testes negativos? | `[SLIDE]` |
| 10.12 | Como validar contrato com JSON Schema vs golden fixtures? | `[SLIDE]` |
| 10.13 | Como encadear criar → ler → deletar em API tests? | `[EXTRA]` |
| 10.14 | Quando API tests são suficientes sem E2E UI? | `[SLIDE]` `[EXTRA]` |
| 10.15 | Como `loadFixture('schemas/auth-login.json')` organiza contratos? | `[PROJETO]` |

---

## 11. Autenticação e Sessão

| # | Pergunta | Tag |
|---|----------|-----|
| 11.1 | Como fazer login via UI vs via API no testflow-selenium? | `[SLIDE]` `[PROJETO]` |
| 11.2 | O que faz `loginViaApi()` em `support/auth.js`? | `[SLIDE]` `[PROJETO]` |
| 11.3 | Como injetar token com `seedAuthSession()` + sessionStorage? | `[SLIDE]` `[PROJETO]` |
| 11.4 | Qual a diferença entre `loginViaUI`, `visitWithSession` e `clearSession`? | `[PROJETO]` |
| 11.5 | O que é cache JWT em `cachedAuth` Map? | `[PROJETO]` |
| 11.6 | Como `clearAuthCache()` no `afterAll` evita vazamento entre suites? | `[PROJETO]` |
| 11.7 | Como testar fluxos MFA/2FA? | `[EXTRA]` |
| 11.8 | Como testar SSO/OAuth (Auth0, Okta, PKCE)? | `[SLIDE]` `[EXTRA]` |
| 11.9 | Como usar diferentes perfis de usuário por suite? | `[SLIDE]` |
| 11.10 | Como bypassar auth via `process.env.AUTH_TOKEN`? | `[SLIDE]` |
| 11.11 | Como validar sessionStorage após login UI? | `[PROJETO]` |
| 11.12 | Como limpar cookies/storage entre testes (`clearSession`)? | `[PROJETO]` |
| 11.13 | Qual equivalente Selenium ao `storageState` do Playwright? | `[EXTRA]` |

---

## 12. Page Object Model (POM)

| # | Pergunta | Tag |
|---|----------|-----|
| 12.1 | O que é Page Object Model e quais problemas resolve? | `[SLIDE]` |
| 12.2 | O que deve ir no Page Object: locators, actions ou assertions? | `[SLIDE]` `[PROJETO]` |
| 12.3 | Page Object deve receber `helpers` no constructor — por quê? | `[SLIDE]` `[PROJETO]` |
| 12.4 | Como estruturar métodos que retornam `this` para fluent API? | `[SLIDE]` `[PROJETO]` |
| 12.5 | Como o spec fica legível com POM + Given/When/Then? | `[SLIDE]` `[PROJETO]` |
| 12.6 | Qual a diferença entre POM (UI) e helpers de API? | `[SLIDE]` |
| 12.7 | Como testar wizard multi-step com `WizardPage`? | `[PROJETO]` |
| 12.8 | Como encapsular tabela com `getTableRows()` e `getTableCell()`? | `[SLIDE]` `[PROJETO]` |
| 12.9 | Screenplay Pattern vs POM — quando migrar? | `[EXTRA]` |
| 12.10 | Quais Page Objects existem no testflow-selenium? | `[PROJETO]` |
| 12.11 | Assertions devem ficar no POM (`shouldRedirectToDashboard`) ou no spec? | `[PROJETO]` |
| 12.12 | Como `BasePage` centraliza `visit()` e config? | `[PROJETO]` |

---

## 13. Fixtures JSON, Factories e Dados de Teste

| # | Pergunta | Tag |
|---|----------|-----|
| 13.1 | O que são fixtures JSON em `fixtures/`? | `[SLIDE]` `[PROJETO]` |
| 13.2 | Como importar fixtures com `loadFixture()` nos specs? | `[PROJETO]` |
| 13.3 | Qual a diferença entre fixture estática e factory dinâmica (Faker)? | `[SLIDE]` `[PROJETO]` |
| 13.4 | Quando usar dados fixos vs Faker/random? | `[SLIDE]` `[EXTRA]` |
| 13.5 | Como evitar PII real em fixtures? | `[SLIDE]` `[EXTRA]` |
| 13.6 | Como resetar estado de dados entre testes? | `[SLIDE]` `[EXTRA]` |
| 13.7 | Como organizar fixtures por domínio (`wizard.json`, schemas)? | `[SLIDE]` `[PROJETO]` |
| 13.8 | Como usar golden fixtures para contratos API? | `[SLIDE]` |
| 13.9 | Como lidar com dados compartilhados que causam dependência entre testes? | `[EXTRA]` |

---

## 14. Organização de Specs e Tags Mocha

| # | Pergunta | Tag |
|---|----------|-----|
| 14.1 | Como estruturar `describe` aninhados por feature? | `[SLIDE]` `[PROJETO]` |
| 14.2 | Quando usar `beforeEach` vs `before`/`beforeAll`? | `[SLIDE]` `[PROJETO]` |
| 14.3 | Como gerar testes data-driven com `for...of` sobre array? | `[SLIDE]` `[PROJETO]` |
| 14.4 | Como parametrizar smoke de todas as rotas (PAGES array)? | `[SLIDE]` `[PROJETO]` |
| 14.5 | Como usar tags no título (`@smoke`, `@critical`, `@api`)? | `[SLIDE]` `[PROJETO]` |
| 14.6 | Como filtrar com `--grep '@smoke'` e `--grep-invert`? | `[SLIDE]` `[PROJETO]` |
| 14.7 | Um cenário por `it()` — por que essa regra? | `[SLIDE]` `[PROJETO]` |
| 14.8 | Como nomear testes rastreáveis com `[TC-xxxx]` via `tc()` helper? | `[SLIDE]` `[PROJETO]` |
| 14.9 | Como mapear npm scripts por suite (`test:team`, `test:wizard`)? | `[PROJETO]` |
| 14.10 | Quando usar modo serial vs paralelo no Mocha? | `[EXTRA]` |

---

## 15. Shadow DOM, Iframe e Casos Especiais

| # | Pergunta | Tag |
|---|----------|-----|
| 15.1 | Como acessar Shadow DOM no Selenium? | `[PROJETO]` |
| 15.2 | Por que `executeScript` + `shadowRoot` é comum para Web Components? | `[PROJETO]` |
| 15.3 | O Selenium pierce Shadow DOM automaticamente? | `[EXTRA]` |
| 15.4 | Como testar iframe com `switchTo().frame()`? | `[EXTRA]` |
| 15.5 | Como validar atributo `src` e `title` de iframe? | `[PROJETO]` |
| 15.6 | Como testar link externo com `target="_blank"`? | `[PROJETO]` |
| 15.7 | Por que validar `rel="noopener"` em links externos? | `[PROJETO]` |
| 15.8 | Como testar canvas, charts (Chart.js, D3)? | `[EXTRA]` |
| 15.9 | Como testar editores rich text (TinyMCE, Quill)? | `[EXTRA]` |
| 15.10 | Como testar infinite scroll e lazy loading? | `[EXTRA]` |
| 15.11 | Como lidar com CAPTCHA em E2E? | `[EXTRA]` |
| 15.12 | Como testar aplicações com Service Workers / PWA? | `[EXTRA]` |

---

## 16. UI States, Wizard, Activity e Shell

| # | Pergunta | Tag |
|---|----------|-----|
| 16.1 | Como testar estados skeleton, empty, error e success? | `[PROJETO]` |
| 16.2 | Como testar wizard multi-step com validação por etapa? | `[PROJETO]` |
| 16.3 | Como verificar preservação de dados ao voltar step no wizard? | `[PROJETO]` |
| 16.4 | Como testar fetch API via botão na UI (activity page)? | `[PROJETO]` |
| 16.5 | Como testar counter increment/decrement/reset? | `[PROJETO]` |
| 16.6 | Como testar conteúdo dinâmico carregado após delay? | `[PROJETO]` |
| 16.7 | Como testar navegação da sidebar data-driven? | `[PROJETO]` |
| 16.8 | Como testar modal new run no dashboard? | `[PROJETO]` |
| 16.9 | Como testar inline edit e invite modal no team? | `[PROJETO]` |
| 16.10 | Como testar toggles de settings? | `[PROJETO]` |
| 16.11 | Como testar toast, tabs, accordion e modal em components? | `[PROJETO]` |
| 16.12 | Como testar Select2, SweetAlert2 e dragenter em advanced? | `[PROJETO]` |

---

## 17. Debug e Troubleshooting

| # | Pergunta | Tag |
|---|----------|-----|
| 17.1 | Como debugar testes em modo headed (`npm run test:headed`)? | `[SLIDE]` `[PROJETO]` |
| 17.2 | Como usar screenshots em falha (`takeScreenshot()`)? | `[PROJETO]` |
| 17.3 | Qual a diferença entre headless e headed no Selenium? | `[SLIDE]` `[PROJETO]` |
| 17.4 | Como debugar teste que passa headed mas falha headless? | `[EXTRA]` |
| 17.5 | Como usar `console.log` do browser via `executeScript`? | `[EXTRA]` |
| 17.6 | Como pausar execução com `debugger` + Node inspect? | `[EXTRA]` |
| 17.7 | Como inspecionar page source em falha (`driver.getPageSource()`)? | `[EXTRA]` |
| 17.8 | O Selenium tem equivalente ao Trace Viewer do Playwright? | `[EXTRA]` |
| 17.9 | Como usar Chrome DevTools manualmente durante teste headed? | `[EXTRA]` |
| 17.10 | Quando gravar vídeo ajuda (ferramentas externas)? | `[EXTRA]` |

---

## 18. Multi-ambiente, CI/CD e Execução

| # | Pergunta | Tag |
|---|----------|-----|
| 18.1 | Como rodar suite específica (`npm run test:auth`)? | `[SLIDE]` `[PROJETO]` |
| 18.2 | Como o CI executa a suite completa (`npm test`)? | `[SLIDE]` `[PROJETO]` |
| 18.3 | Como configurar GitHub Actions com cache e artifacts? | `[SLIDE]` `[PROJETO]` |
| 18.4 | O que publicar como artifact em falha (report, screenshots, allure-results)? | `[SLIDE]` `[PROJETO]` |
| 18.5 | Como rodar Selenium com Docker service (TestFlow container)? | `[PROJETO]` |
| 18.6 | Como configurar health check antes dos testes (`curl /health`)? | `[PROJETO]` |
| 18.7 | Como passar secrets do CI (`DEMO_PASSWORD`) sem expor em logs? | `[SLIDE]` `[PROJETO]` |
| 18.8 | Como executar smoke vs regression em pipelines diferentes? | `[SLIDE]` `[EXTRA]` |
| 18.9 | Por que serializar testes (`parallel: false`) em alguns projetos Selenium? | `[EXTRA]` |
| 18.10 | Como rodar testes contra ambiente remoto (`BASE_URL`, `STAGING_URL`)? | `[SLIDE]` `[PROJETO]` |
| 18.11 | Como integrar com GitLab CI / Azure DevOps / Jenkins? | `[EXTRA]` |
| 18.12 | Qual estratégia de gate: bloquear merge se smoke falhar? | `[EXTRA]` |

---

## 19. Relatórios: mochawesome e allure-mocha

| # | Pergunta | Tag |
|---|----------|-----|
| 19.1 | Quais reporters o testflow-selenium usa local vs CI? | `[SLIDE]` `[PROJETO]` |
| 19.2 | Como `.mocharc.cjs` alterna `mochawesome` (local) e `allure-mocha` (CI)? | `[PROJETO]` |
| 19.3 | O que é **mochawesome** e quais artefatos gera (HTML, JSON)? | `[SLIDE]` `[PROJETO]` |
| 19.4 | Onde ficam os reports locais (`reports/selenium-report.html`)? | `[PROJETO]` |
| 19.5 | Como abrir report local com `npm run report:open`? | `[PROJETO]` |
| 19.6 | O que é **allure-mocha** e como integra com Mocha 11? | `[SLIDE]` `[PROJETO]` |
| 19.7 | Como configurar `reporter-option: resultsDir=allure-results`? | `[PROJETO]` |
| 19.8 | Como gerar report Allure com `npm run report:allure`? | `[PROJETO]` |
| 19.9 | Como anexar screenshot de falha ao Allure via `allure-js-commons`? | `[PROJETO]` |
| 19.10 | Qual a diferença entre report HTML mochawesome e Allure? | `[SLIDE]` |
| 19.11 | Como `mochawesome-merge` consolida JSON de múltiplas execuções? | `[EXTRA]` |
| 19.12 | Como integrar resultados Allure com GitHub Pages (`pages:build`)? | `[PROJETO]` |
| 19.13 | Como filtrar specs por tags reflete no report? | `[SLIDE]` |
| 19.14 | Como adicionar contexto customizado (build ID, ambiente) no Allure? | `[EXTRA]` |
| 19.15 | Como medir duração e identificar testes mais lentos no report? | `[EXTRA]` |

---

## 20. Flakiness, Debugging e Estabilidade

| # | Pergunta | Tag |
|---|----------|-----|
| 20.1 | O que é test flakiness e por que E2E Selenium é suscetível? | `[EXTRA]` |
| 20.2 | Quais causas comuns de flaky no Selenium? | `[EXTRA]` |
| 20.3 | Por que evitar `driver.sleep(5000)`? | `[EXTRA]` |
| 20.4 | O que usar no lugar de wait fixo (`until`, `waitForVisible`)? | `[SLIDE]` `[PROJETO]` |
| 20.5 | Como debugar `StaleElementReferenceException`? | `[EXTRA]` |
| 20.6 | Como debugar `ElementClickInterceptedException`? | `[EXTRA]` |
| 20.7 | Como isolar teste flaky com `it.only` (e remover depois)? | `[EXTRA]` |
| 20.8 | Como `TEST_RETRIES` no CI ajuda vs mascara bugs? | `[PROJETO]` |
| 20.9 | Como lidar com race condition entre UI e API? | `[SLIDE]` `[PROJETO]` |
| 20.10 | Como estabilizar testes dependentes de data/hora? | `[EXTRA]` |
| 20.11 | Qual estratégia quando 10% da suíte é flaky antes de release? | `[EXTRA]` |
| 20.12 | Como lidar com animações que impedem click? | `[EXTRA]` |
| 20.13 | Por que `implicit: 0` + explicit waits reduz flakiness? | `[PROJETO]` |

---

## 21. Comparações Selenium vs Cypress vs Playwright

| # | Pergunta | Tag |
|---|----------|-----|
| 21.1 | Selenium vs Cypress — prós e contras? | `[SLIDE]` `[EXTRA]` |
| 21.2 | Selenium vs Playwright — prós e contras? | `[SLIDE]` `[EXTRA]` |
| 21.3 | Cypress vs Playwright vs Selenium — tabela comparativa (protocolo, linguagens, auto-wait)? | `[EXTRA]` |
| 21.4 | Por que empresas ainda usam Selenium em 2026? | `[EXTRA]` |
| 21.5 | Qual o equivalente Cypress `cy.intercept` no Selenium? | `[PROJETO]` |
| 21.6 | Qual o equivalente Playwright `page.route` no Selenium? | `[PROJETO]` |
| 21.7 | Qual o equivalente Cypress `cy.session` no Selenium? | `[EXTRA]` |
| 21.8 | Qual o equivalente Playwright `storageState` no Selenium? | `[EXTRA]` |
| 21.9 | Qual o equivalente Cypress `cy.request` / Playwright `request` no testflow-selenium? | `[SLIDE]` `[PROJETO]` |
| 21.10 | Qual o equivalente `cy.get('[data-cy=…]')` / `getByTestId`? | `[SLIDE]` `[PROJETO]` |
| 21.11 | O que muda na mentalidade: command queue (Cypress) vs async/await (Selenium)? | `[EXTRA]` |
| 21.12 | Playwright tem auto-wait — como Selenium compensa com `until`? | `[SLIDE]` `[PROJETO]` |
| 21.13 | Cypress roda in-browser — Selenium roda out-of-process. Impactos? | `[EXTRA]` |
| 21.14 | Quando migrar de Selenium para Playwright (ou vice-versa)? | `[EXTRA]` |
| 21.15 | É possível usar Selenium e Playwright no mesmo repo? | `[EXTRA]` |
| 21.16 | Selenium vs WebdriverIO / Nightwatch — por que testflow-selenium usa library pura? | `[PROJETO]` |
| 21.17 | Como mapear npm scripts Cypress (`cy:run:team`) para Selenium (`test:team`)? | `[PROJETO]` |

---

## 22. Padrões Enterprise e API Avançada

| # | Pergunta | Tag |
|---|----------|-----|
| 22.1 | Como centralizar paths e enums em `support/enums/`? | `[SLIDE]` `[PROJETO]` |
| 22.2 | O que são test case IDs `[TC-xxxx]` em `testCases.js`? | `[PROJETO]` |
| 22.3 | Como validar JWT e claims em API tests? | `[SLIDE]` `[EXTRA]` |
| 22.4 | Como usar golden fixtures e comparação profunda com Chai? | `[SLIDE]` |
| 22.5 | Como testar idempotência de endpoints? | `[SLIDE]` |
| 22.6 | Como usar `Correlation-Id` para rastreabilidade? | `[SLIDE]` |
| 22.7 | Como aplicar pirâmide de testes com Selenium + API? | `[EXTRA]` |
| 22.8 | Como decidir o que automatizar primeiro (risk-based)? | `[EXTRA]` |
| 22.9 | Como testar feature flags em E2E? | `[EXTRA]` |
| 22.10 | Como estruturar suíte com 500+ specs? | `[EXTRA]` |
| 22.11 | Como testar microfrontends com Selenium? | `[EXTRA]` |
| 22.12 | Como lidar com multi-tenant em E2E? | `[EXTRA]` |
| 22.13 | Como implementar contract testing (Pact) além de API tests? | `[EXTRA]` |

---

## 23. Segurança e Boas Práticas

| # | Pergunta | Tag |
|---|----------|-----|
| 23.1 | Como evitar expor senhas nos logs e reports? | `[SLIDE]` |
| 23.2 | Como gerenciar secrets em CI (GitHub Secrets, Vault)? | `[SLIDE]` `[PROJETO]` |
| 23.3 | É seguro rodar E2E contra produção? | `[EXTRA]` |
| 23.4 | Como sanitizar fixtures para não conter PII real? | `[SLIDE]` |
| 23.5 | Quais dados nunca commitar (`.env`, tokens)? | `[EXTRA]` |
| 23.6 | Por que validar `rel=noopener` em links externos? | `[PROJETO]` |
| 23.7 | Quais anti-patterns você evita em Page Objects? | `[EXTRA]` |
| 23.8 | Por que não usar implicit wait alto + explicit wait juntos? | `[PROJETO]` |

---

## 24. Cenários Comportamentais e Situação-Problema

> Perguntas abertas frequentes em entrevistas sênior/lead — sem resposta única.

| # | Cenário |
|---|---------|
| 24.1 | Um teste de login passa localmente mas falha no CI com timeout em `getByTestId('login-submit')`. Como você investiga? |
| 24.2 | O time quer rodar 300 E2E Selenium em 15 minutos. Qual sua estratégia? |
| 24.3 | O frontend migrou de REST para GraphQL. Como adaptar os testes Selenium existentes? |
| 24.4 | Um dev removeu todos os `data-testid`. Como você reage? |
| 24.5 | Testes dependem de estado criado por outro módulo. Como refatorar para isolamento? |
| 24.6 | O PO pede cobertura E2E de 100%. Como negociar escopo? |
| 24.7 | Você herda suíte Selenium com 40% flakiness. Primeiros 30 dias? |
| 24.8 | Como validar PATCH assíncrono se read API demora até 30s? |
| 24.9 | Dois QAs criaram POMs duplicados para o mesmo modal. Como padronizar? |
| 24.10 | CI quebrou: Selenium não alcança app em `localhost:5050`. Como corrigir? |
| 24.11 | Como migrar 150 specs Cypress para Selenium incrementalmente? |
| 24.12 | Wizard com 12 steps é difícil de manter. Como simplificar? |
| 24.13 | Mock de API está mascarando bug real. Como equilibrar mock vs integração? |
| 24.14 | Badge de notificação some após "mark all read" — como assertar sem flaky? |
| 24.15 | StaleElementReferenceException frequente em tabela dinâmica. Qual estratégia? |
| 24.16 | Como introduzir explicit waits em suite legada cheia de `driver.sleep()`? |
| 24.17 | ChromeDriver version mismatch após update do Chrome. Como resolver com Selenium Manager? |
| 24.18 | Proxy Zscaler bloqueia download de drivers. O que fazer? |
| 24.19 | Como documentar convenções Selenium para onboarding de QAs? |
| 24.20 | Time debate Selenium vs Playwright para greenfield. Como conduzir a decisão? |

---

## 25. Perguntas de Recrutador / Screening

> Perguntas iniciais de triagem — recrutadores e tech recruiters.

| # | Pergunta |
|---|----------|
| 25.1 | Você já trabalhou com Selenium WebDriver? Em qual versão e contexto (E2E, Grid)? |
| 25.2 | Quantos anos de experiência com automação de testes você tem? |
| 25.3 | Qual foi o maior projeto de automação que participou (specs, time)? |
| 25.4 | Já integrou Selenium em CI/CD? Qual ferramenta? |
| 25.5 | Conhece Page Object Model? Já implementou do zero? |
| 25.6 | Qual a diferença entre QA manual e SDET na sua visão? |
| 25.7 | Você programa em JavaScript/Node? Qual nível (1–5)? |
| 25.8 | Conhece Mocha e Chai? Já configurou hooks globais? |
| 25.9 | Já escreveu testes de API com fetch, Postman ou RestAssured? |
| 25.10 | Conhece explicit waits (`until.elementLocated`)? |
| 25.11 | Como lida com testes instáveis (flaky)? |
| 25.12 | Já trabalhou com BDD (Cucumber/Gherkin)? |
| 25.13 | Tem experiência com Docker em testes (app containerizado)? |
| 25.14 | Já usou mochawesome, Allure ou relatório HTML de outra ferramenta? |
| 25.15 | Qual ferramenta domina além do Selenium (Cypress, Playwright)? |
| 25.16 | Já migrou suite de Selenium para Playwright (ou vice-versa)? |
| 25.17 | Já mentorou QAs em automação? |
| 25.18 | Conhece Selenium Manager e WebDriver W3C protocol? |
| 25.19 | Tem certificação ou curso (CTFL, Test Automation University)? |
| 25.20 | Conhece `async/await` e Promises em JavaScript? |
| 25.21 | Já trabalhou com GitHub Actions ou pipelines similares? |
| 25.22 | Confortável em code review de testes automatizados? |
| 25.23 | Já usou `data-testid` convencionado com devs frontend? |
| 25.24 | Conhece Selenium Grid para execução paralela distribuída? |
| 25.25 | Por que Selenium nesta vaga especificamente? |

---

## Respostas de referência — Network & comparações `[PROJETO]`

Respostas curtas alinhadas ao **testflow-selenium** (camada `support/network/`).

### 9. Network, Mock e Interceptação

| # | Resposta |
|---|----------|
| **9.1** | Não nativamente no W3C WebDriver. No projeto usamos **CDP** via `driver.createCDPConnection('page')` encapsulado em `NetworkInterceptor`. |
| **9.2** | **CDP** (`Network.enable` spy + `Fetch.fulfillRequest` mock), proxy MITM (BrowserMob), ou stub de `fetch` via `executeScript` (frágil). O projeto usa CDP. |
| **9.3** | Toggle **Use API** no login dispara `fetch` real → spy. Activity **Fetch users** → spy GET `/api/users`. Erros/limites → mock (`stubLoginFailure`, `mockApiGet`). Team/Settings → UI-only hoje; spy opcional com `if (call)`. |
| **9.4** | `NetworkInterceptor`: `Network.enable` captura request/response; `Fetch.enable` + `Fetch.fulfillRequest` para mock; listener em `driver._cdpWsConnection.on('message')`. |
| **9.5** | `await stubLoginFailure(helpers.net, 500)` antes do login com API toggle — mock via CDP Fetch. |
| **9.6** | `interceptGetUsers(helpers.net)` → click `fetch-users-btn` → `waitForIntercept(helpers.net, 'getUsers')` → `assertRequestStatus(call, 200)`. |
| **9.7** | **Spy** observa tráfego real (CDP Network). **Mock** substitui resposta (`Fetch.fulfillRequest`) ou atrasa passthrough (`interceptSlowApi`). |
| **9.8** | `await connection.send('Network.enable', {})` + handler em `Network.requestWillBeSent`, `Network.responseReceived`, `Network.loadingFinished` + `Network.getResponseBody`. |
| **9.9** | `executeScript` para sobrescrever `window.fetch` antes da navegação — útil sem CDP, mas quebra fácil e não cobre XHR. Preferir CDP no Chrome. |
| **9.10** | Spy + contrato Ajv em happy path real; mock só para erros, listas vazias, slow API ou indisponibilidade — nunca mockar 100% dos fluxos críticos. |
| **9.11** | Registrar dois `mock()` sequenciais com aliases distintos ou reset + nova regra entre tentativas; `helpers.net.reset()` no `beforeEach`. |
| **9.12** | **Não.** `publicRequest()` usa Node `fetch` fora do browser — CDP não vê. API pura em `tests/api/`; intercept UI em `tests/auth`, `tests/activity`, `tests/network/contracts`. |
| **9.13** | Cria `NetworkInterceptor`, abre CDP, habilita Network, registra listener de mensagens; expõe `helpers.net` para todos os specs via `tests/hooks.js`. |
| **9.14** | `waitForIntercept` **bloqueia** até capturar (poll 100ms, timeout 8s). `get()` retorna última captura **sem esperar** — ideal para asserts opcionais (Team/Settings UI-only). |
| **9.15** | `interceptLogin`, `interceptGetUsers`, `interceptInvite`, `interceptPutUser`, `interceptPatchUser`, `interceptPasswordChange`, `interceptRotateToken`, `stubLoginFailure`, `stubEmptyUsersList`, `mockApiGet`, `interceptSlowApi`. |
| **9.16** | CDP é protocolo Chromium; Firefox/Safari não expõem a mesma API via Selenium 4. CI roda Chrome headless. |
| **9.17** | Capturar com spy → `assertResponseSchema(call, loadFixture('schemas/auth-login.json'))` em `support/network/assertions.js` (Ajv). Spec: `tests/network/contracts.test.js`. |

### 21. Comparações — equivalentes no projeto

| # | Resposta |
|---|----------|
| **21.5** | `helpers.net.spy()` + presets (`interceptLogin`) + `waitForIntercept(net, alias)` — espelha `cy.intercept` + `cy.wait('@alias')`. Mock: `helpers.net.mock()` / `stubLoginFailure`. |
| **21.6** | Mesma camada CDP: `mock()` ≈ `route.fulfill`, `interceptSlowApi({ passthrough: true })` ≈ `route.continue` com delay. Implementação em `NetworkInterceptor.js`. |
| **21.9** | `publicRequest()` e `apiRequest()` em `support/api.js` (Node fetch, sem browser). |
| **21.10** | `helpers.getByTestId('login-email')` → `[data-testid="login-email"]` em `support/helpers.js`. |

---

## Mapa rápido — testflow-selenium

| Suite | Spec | Tópicos para entrevista |
|-------|------|-------------------------|
| Smoke | `tests/smoke/navigation.test.js` | Data-driven pages, health API, tags `@smoke` |
| Auth | `tests/auth/login.test.js` | UI login, sessionStorage, CDP spy/mock login |
| Dashboard | `tests/dashboard/dashboard.test.js` | KPIs, activity feed, new run modal |
| Team | `tests/team/team.test.js` | Tabela, search, invite, spy opcional |
| Settings | `tests/settings/settings.test.js` | Form, toggles, spy password/rotate opcional |
| Components | `tests/components/components.test.js` | Toast, tabs, accordion, modal |
| Wizard | `tests/wizard/wizard.test.js` | Multi-step, validação, review, factory |
| Activity | `tests/activity/activity.test.js` | Spy GET users, slow API, mock empty list |
| Network | `tests/network/contracts.test.js` | Hard contract Ajv, login/users schema |
| Advanced | `tests/advanced/advanced.test.js` | Shadow DOM, iframe, external links |
| States | `tests/states/states.test.js` | Skeleton, empty, error, partial loading |
| API | `tests/api/auth.api.test.js` | REST, Ajv schema, Bearer token, `before()` |

**Stack de referência:** `selenium-webdriver` 4 · Mocha 11 · Chai 4 · Ajv · CDP `NetworkInterceptor` · mochawesome 7 · allure-mocha 3 · `.mocharc.cjs` · `tests/hooks.js` · `support/network/` · `support/helpers.js`

---

## Estatísticas

| Métrica | Valor |
|---------|-------|
| Total de perguntas | **369** |
| Cobertas nos slides `[SLIDE]` | ~120 |
| Presentes no projeto `[PROJETO]` | ~90 |
| Complementares `[EXTRA]` | ~70 |
| Cenários situacionais | 20 |
| Perguntas de screening | 25 |

---

## Como usar este material

1. **Preparação para entrevista:** escolha 3–5 categorias alinhadas à vaga (ex.: explicit waits + POM + CI + comparação Playwright).
2. **Mock interview:** sorteie 10 perguntas de categorias diferentes + 1 cenário situacional.
3. **Gap analysis:** marque `[ ]` nas perguntas que não sabe responder e estude nos slides ou na doc oficial.
4. **Evolução dos slides:** perguntas `[EXTRA]` e `[PROJETO]` sem slide são candidatas a novos tópicos na apresentação.
5. **Pair com a suíte:** rode `npm run test:<suite>` e relate cada pergunta `[PROJETO]` ao spec correspondente.

---

## Referências sugeridas para estudo

- [Documentação oficial Selenium](https://www.selenium.dev/documentation/)
- [Selenium WebDriver JavaScript bindings](https://www.selenium.dev/selenium/docs/api/javascript/)
- [Selenium Manager](https://www.selenium.dev/documentation/selenium_manager/)
- [W3C WebDriver Specification](https://w3c.github.io/webdriver/)
- [Mocha docs](https://mochajs.org/)
- [Chai assertion library](https://www.chaijs.com/)
- [Allure Report + Mocha](https://allurereport.org/docs/mocha/)
- Slides do projeto: `docs/slides/index.html`
- Espelhos: `testflow-cypress`, `testflow-playwright`
- Suíte local: `README.md`, `.mocharc.cjs`, `support/network/`, `pages/`, `support/helpers.js`, `tests/hooks.js`

---

*Gerado para o projeto TestFlow Selenium — Junho 2026*
