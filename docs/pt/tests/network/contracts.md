# Network — Validação de Contrato (Hard Contract)

**Arquivo fonte:** [`contracts.test.js`](../../../../tests/network/contracts.test.js)

---

## Objetivo

Esta suite valida a **Fase 3 (hard contract)** da camada de rede — payloads capturados validados com JSON Schema (Ajv) e assertions Chai. Ela cobre:

- Login com toggle de API: email no body + schema `auth-login` na resposta
- GET `/api/users` na Activity: schema `users-list` na resposta
- Mock de login 500: status forçado e shape do body de erro (sem token no schema)

Complementa os testes puros de API em [`auth.api.test.js`](../../api/auth.api.md) provando o caminho **browser + CDP spy/mock**, não só `publicRequest()`.

---

## Pré-requisitos

| Item | Detalhe |
|------|---------|
| **TestFlow** | Rodando em `http://localhost:5050` |
| **Browser** | Chrome (CDP obrigatório para `helpers.net`) |
| **Fixtures** | [`schemas/auth-login.json`](../../../../fixtures/schemas/auth-login.json), [`schemas/users-list.json`](../../../../fixtures/schemas/users-list.json) |
| **Execução** | `npm test -- --grep "Network contracts"` |

---

## Camada de rede (3 fases)

| Fase | Mecanismo | API no projeto |
|------|-----------|----------------|
| **1 — Spy** | CDP `Network.enable` | `helpers.net.spy(method, urlMatcher, { alias })` |
| **2 — Mock** | CDP `Fetch.fulfillRequest` | `helpers.net.mock(...)`, presets em [`presets.js`](../../../../support/network/presets.js) |
| **3 — Contract** | Ajv no JSON capturado | [`assertions.js`](../../../../support/network/assertions.js) |

Ciclo de vida em [`tests/hooks.js`](../../../../tests/hooks.js):

- `beforeAll`: `helpers.net = await NetworkInterceptor.attach(driver)`
- `beforeEach`: `await helpers.net.reset()` (limpa regras e chamadas capturadas)

---

## Conceitos Selenium / Mocha

| Conceito | Uso neste arquivo |
|----------|-------------------|
| **`helpers.net.spy()`** | Registra alias antes da ação na UI |
| **`waitForIntercept(net, alias)`** | Poll até CDP capturar ao menos uma chamada |
| **`parseRequestBody(call)`** | Parse do JSON em `postData` |
| **`assertResponseSchema(call, schema)`** | Validação Ajv na resposta |
| **`stubLoginFailure(net, 500)`** | Preset mock — Fase 2 + assert de contrato no erro |

---

## Passo a passo — bloco a bloco

### Bloco 1 — Contrato de login com spy

```javascript
const { ENDPOINT } = require('../../support/network/presets')
const { waitForIntercept, assertRequestStatus, assertResponseSchema, parseRequestBody } =
  require('../../support/network/assertions')

helpers.net.spy('POST', ENDPOINT, { alias: 'loginCall' })

await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

const call = await waitForIntercept(helpers.net, 'loginCall')
expect(parseRequestBody(call).email).to.equal(config.demoEmail)
assertRequestStatus(call, 200)
assertResponseSchema(call, loadFixture('schemas/auth-login.json'))
```

- **Dado:** login com "Use API" habilitado.
- **Quando:** credenciais são enviadas.
- **Então:** body do POST contém email e resposta obedece ao schema `auth-login`.

---

### Bloco 2 — Schema da lista de users na Activity

```javascript
await visitWithSession(helpers, '/web/activity.html')
helpers.net.spy('GET', /\/api\/users/, { alias: 'usersContract' })
await helpers.clickByTestId('fetch-users-btn')

const call = await waitForIntercept(helpers.net, 'usersContract')
assertRequestStatus(call, 200)
assertResponseSchema(call, loadFixture('schemas/users-list.json'))
```

- **Dado:** Activity autenticada.
- **Quando:** botão "Fetch users" é clicado.
- **Então:** GET real `/api/users` valida contra schema `users-list`.

---

### Bloco 3 — Contrato de mock 500

```javascript
await stubLoginFailure(helpers.net, 500)
await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

const call = await waitForIntercept(helpers.net, 'loginFail')
assertRequestStatus(call, 500)
expect(call.response.json).to.have.property('error')
```

- **Dado:** endpoint de login stubado com 500.
- **Quando:** login com API toggle é tentado.
- **Então:** resposta mockada tem status 500 e payload de erro (sem token).

---

## Como executar

```bash
npm test -- --grep "Network contracts"
npx mocha tests/network/contracts.test.js --require tests/hooks.js
```

---

## Referências relacionadas

- Interceptor: [`support/network/NetworkInterceptor.js`](../../../../support/network/NetworkInterceptor.js)
- Presets: [`support/network/presets.js`](../../../../support/network/presets.js)
- Assertions: [`support/network/assertions.js`](../../../../support/network/assertions.js)
- Intercept login (Fases 1+2): [`tests/auth/login.test.js`](../../../../tests/auth/login.test.js)
- Spy/mock Activity: [`tests/activity/activity.test.js`](../../../../tests/activity/activity.test.js)
