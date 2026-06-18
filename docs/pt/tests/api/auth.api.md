# API — Autenticação (POST /api/auth/login)

**Arquivo fonte:** [`auth.api.test.js`](../../../../tests/api/auth.api.test.js)

---

## Objetivo

Este módulo cobre **testes de contrato e integração** do endpoint de login. Valida:

- Contrato de resposta de sucesso (status, content-type, timing, token, user)
- Usabilidade do token em requisições autenticadas subsequentes
- Respostas 401 para credenciais inválidas
- Respostas 4xx para payloads malformados
- Integração UI + rede com toggle de API e erro 500 stubado

Testes puros de API usam `publicRequest()` neste arquivo. Contratos browser + CDP estão em [`contracts.test.js`](../../../../tests/network/contracts.test.js) — veja [contracts.md](../network/contracts.md).

---

## Pré-requisitos

| Item | Detalhe |
|------|---------|
| **TestFlow** | Backend respondendo em `POST /api/auth/login` |
| **Credenciais** | `DEMO_EMAIL` e `DEMO_PASSWORD` em variáveis de ambiente |
| **Execução** | `npm run test:api` (executa todos os specs de API) |

---

## Tags utilizadas

Este spec não possui tags Selenium explícitas. Roda no projeto `api`.

---

## Conceitos do Selenium

| Conceito | Uso neste arquivo |
|----------|-------------------|
| **`publicRequest()`** | Cliente HTTP sem browser (`support/api.js`) |
| **`before()`** | Login único compartilhado entre testes de credenciais válidas |
| **`validateWithSchema()`** | Validação Ajv no body da resposta |
| **Contratos de rede** | Spy/mock + schema em [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js) |

---

## Passo a passo — bloco a bloco

### Bloco 1 — Constantes e setup de credenciais válidas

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

- **Dado:** credenciais DEMO válidas.
- **Quando:** um único POST roda em `beforeAll`.
- **Então:** resposta, body e duration são compartilhados entre múltiplas assertions — reduz carga no servidor.

---

### Bloco 2 — Assertions de credenciais válidas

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

- **Dado:** a resposta de login compartilhada.
- **Quando:** cada teste inspeciona um aspecto diferente do contrato.
- **Então:** status 200, content-type JSON, resposta rápida, token válido e auth Bearer em `/api/users` passam.

---

### Bloco 3 — Credenciais inválidas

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

- **Dado:** senha inválida ou email desconhecido.
- **Quando:** POST é enviado com credenciais ruins.
- **Então:** status é 401 e body de erro contém mensagem.

---

### Bloco 4 — Requisição malformada

```typescript
  describe('Malformed request', () => {
    it('returns 4xx when body is empty', async ({ request }) => {
      const response = await request.post(ENDPOINT, { data: {} })
      expect(response.status()).toBeGreaterThanOrEqual(400)
      expect(response.status()).toBeLessThanOrEqual(422)
    })
  })
```

- **Dado:** payloads de login incompletos (body vazio, email ausente, senha ausente).
- **Quando:** POST é enviado.
- **Então:** status está na faixa 400–422.

---

### Bloco 5 — Contratos de rede (spec separado)

Testes de intercept + contrato Ajv movidos para [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js):

```javascript
helpers.net.spy('POST', ENDPOINT, { alias: 'loginCall' })
await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

const call = await waitForIntercept(helpers.net, 'loginCall')
assertResponseSchema(call, loadFixture('schemas/auth-login.json'))
```

Veja [network/contracts.md](../network/contracts.md) para o walkthrough completo.

---

## Como executar

```bash
npm run test:api
npx npm test tests/api/auth.api.test.js
```

---

## Referências relacionadas

- Contratos de rede: [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js)
- Login UI + stub 500: [`tests/auth/login.test.js`](../../../../tests/auth/login.test.js)
