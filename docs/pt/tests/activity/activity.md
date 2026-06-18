# Activity — UI dinâmica & interações com API

**Arquivo fonte:** [`activity.test.js`](../../../../tests/activity/activity.test.js)

---

## Objetivo

Esta suite valida a **página Activity** — padrões de UI dinâmica incluindo botões de fetch via API, stubbing de rede, contadores ao vivo, simulação de pipeline CI, upload de arquivo e dados de fixture. Ela cobre:

- Fetch de usuários via spy CDP (`interceptGetUsers`)
- API lenta com `interceptSlowApi` (passthrough + delay)
- Lista vazia mockada via `mockApiGet`
- Contador increment/decrement/reset
- Carregamento de conteúdo dinâmico

Demonstra interceptação via [`helpers.net`](../../../../support/network/NetworkInterceptor.js) (Chrome CDP).

---

## Pré-requisitos

| Item | Detalhe |
|------|---------|
| **TestFlow** | Rodando em `http://localhost:5050` |
| **Dependências** | `npm install` na raiz do projeto |
| **Credenciais** | `DEMO_EMAIL` e `DEMO_PASSWORD` em variáveis de ambiente |
| **Fixtures** | [`fixtures/sample-upload.txt`](../../../../fixtures/sample-upload.txt), [`lookups/countries.json`](../../../../fixtures/lookups/countries.json) |
| **Execução** | `npm run test:activity` |

---

## Tags utilizadas

Este spec não possui tags Selenium explícitas. O timeout da suite é estendido para 15 segundos via `describe.configure({ timeout: 15_000 })`.

---

## Conceitos do Selenium

| Conceito | Uso neste arquivo |
|----------|-------------------|
| [`visitWithSession`](../../../../support/auth.js) | Login via API + navegação para `/web/activity.html` |
| **`interceptGetUsers()`** | Spy Fase 1 em GET `/api/users` |
| **`interceptSlowApi(ms)`** | Passthrough com delay em GET `/api/slow` |
| **`mockApiGet(fixture, pattern)`** | Mock Fase 2 com fixture `users/empty-list.json` |
| **`waitForIntercept(net, alias)`** | Aguarda chamada capturada pelo CDP |
| **`assertRequestStatus(call, 200)`** | Assert de status HTTP na resposta capturada |

---

## Passo a passo — bloco a bloco

### Bloco 1 — Setup

```javascript
const { visitWithSession } = require('../../support/auth')

beforeEach(async function () {
  const helpers = getHelpers()
  await visitWithSession(helpers, '/web/activity.html')
  await helpers.getByTestId('page-activity')
})
```

---

### Bloco 2 — Interações com API (spy, mock, slow)

```javascript
const { interceptGetUsers, interceptSlowApi, mockApiGet } = require('../../support/network/presets')
const { waitForIntercept, assertRequestStatus } = require('../../support/network/assertions')

interceptGetUsers(helpers.net)
await helpers.clickByTestId('fetch-users-btn')
const call = await waitForIntercept(helpers.net, 'getUsers')
assertRequestStatus(call, 200)

await interceptSlowApi(helpers.net, 1500)
await helpers.clickByTestId('fetch-slow-btn')
await waitForIntercept(helpers.net, 'slowApi')

await mockApiGet(helpers.net, 'users/empty-list', /\/api\/users/)
await helpers.clickByTestId('fetch-users-btn')
await waitForIntercept(helpers.net, 'mock_users_empty-list')
```

- **Dado:** Activity com botões de fetch.
- **Quando:** presets spy/mock são registrados antes do clique.
- **Então:** CDP captura ou substitui a requisição; a UI reflete o resultado.

---

### Bloco 3 — Contador ao vivo

```javascript
await helpers.clickByTestId('counter-increment')
expect(await helpers.getTextByTestId('counter-value')).to.include('2')
```

---

## Como executar

```bash
npm run test:activity
npx npm test tests/activity/activity.test.js
```

---

## Referências relacionadas

- Camada de rede: [`support/network/NetworkInterceptor.js`](../../../../support/network/NetworkInterceptor.js)
- Contratos hard: [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js)
- Fixture lista vazia: [`fixtures/users/empty-list.json`](../../../../fixtures/users/empty-list.json)
