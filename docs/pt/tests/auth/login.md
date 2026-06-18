# Autenticação — Login

**Arquivo fonte:** [`login.test.js`](../../../../tests/auth/login.test.js)

---

## Objetivo

Esta suite valida o **fluxo completo de autenticação** da aplicação TestFlow pela tela de login. Ela cobre:

- Estrutura do formulário e atributos dos campos
- Login bem-sucedido (UI pura e com toggle de API)
- Persistência de sessão no `sessionStorage`
- Rejeição de credenciais inválidas
- Validação HTML5 e comportamento do checkbox "Remember me"
- Proteção de rotas e redirect pós-login
- Interceptação de rede: spy com toggle de API e stub 500 (Fases 1 + 2)

É a base para entender como [`LoginPage`](../../../../pages/LoginPage.js) encapsula seletores e ações reutilizáveis.

---

## Pré-requisitos

| Item | Detalhe |
|------|---------|
| **TestFlow** | Rodando em `http://localhost:5050` |
| **Dependências** | `npm install` na raiz do projeto |
| **Credenciais DEMO** | `DEMO_EMAIL` e `DEMO_PASSWORD` em variáveis de ambiente |
| **Fixture** | [`credentials.json`](../../../../fixtures/credentials.json) com pares válidos/inválidos para testes negativos |
| **Execução** | `npm run test:auth` |

---

## Tags utilizadas

Este spec não possui tags Selenium explícitas. Roda no projeto `auth` em `.mocharc.cjs`.

---

## Conceitos do Selenium

| Conceito | Uso neste arquivo |
|----------|-------------------|
| **Page Object** | [`LoginPage`](../../../../pages/LoginPage.js) — métodos fluentes (`loginWith`, `shouldRedirectToDashboard`, `toggleUseApi`) |
| **Aninhamento de `describe`** | Agrupa testes por tema (estrutura, credenciais válidas, inválidas, network intercept) |
| **`helpers.net.spy()` + `interceptLogin()`** | Espiona `POST /api/auth/login` com toggle "Use API" |
| **`stubLoginFailure()` + `waitForIntercept()`** | Mock 500 no login (Fase 2) |
| **`helpers.readSessionStorage()`** | Inspeciona `sessionStorage` após login |
| **Fixture `credentials.json`** | Pares email/senha válidos/inválidos |
| **`clearSession()`** | Garante estado não autenticado no `beforeEach` |

---

## Passo a passo — bloco a bloco

### Bloco 1 — Setup e Page Object

```javascript
const { getConfig } = require('../../support/driver')
const { clearSession } = require('../../support/auth')
const LoginPage = require('../../pages/LoginPage')

describe('Authentication @regression', function () {
  let loginPage

  beforeEach(async function () {
    const helpers = getHelpers()
    await clearSession(helpers)
    loginPage = new LoginPage(helpers)
    await loginPage.open()
  })
```

- **Dado:** cada teste começa na página de login com sessão limpa.
- **Quando:** `LoginPage.open()` navega para `/web/login.html`.
- **Então:** nenhum auth prévio é assumido.

---

### Bloco 2 — Estrutura da página

```javascript
await helpers.getLocatedByTestId('login-use-api') // checkbox oculto — attached, não visible
```

**Teste com toggle de API (Fase 1 — spy):**

```javascript
const { interceptLogin } = require('../../support/network/presets')
const { waitForIntercept, assertRequestStatus } = require('../../support/network/assertions')

interceptLogin(helpers.net)
await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

const call = await waitForIntercept(helpers.net, 'loginApi')
assertRequestStatus(call, 200)
await loginPage.shouldRedirectToDashboard()
```

**Network intercept — stub 500 (Fase 2 — mock):**

```javascript
await stubLoginFailure(helpers.net, 500)
await loginPage.toggleUseApi()
await loginPage.loginWith(config.demoEmail, config.demoPassword)

await waitForIntercept(helpers.net, 'loginFail')
await loginPage.shouldBeOnLoginPage()
```

**Session storage:**

```javascript
const raw = await helpers.readSessionStorage('sandbox-auth')
const auth = JSON.parse(raw)
expect(auth.email).to.equal(config.demoEmail)
```

---

### Bloco 4 — Credenciais inválidas

```typescript
  describe('Invalid credentials', () => {
    it('shows error for wrong password', async ({ page }) => {
      const login = new LoginPage(page)
      await login.loginWith(credentials.valid.email, credentials.invalid.password)
      await login.shouldShowError('Invalid credentials')
    })
```

- **Dado:** email válido com senha errada da fixture.
- **Quando:** tentativa de login.
- **Então:** mensagem de erro é exibida e o usuário permanece na página de login.

---

### Bloco 5 — Validação do formulário & Remember me

```typescript
  describe('Form validation', () => {
    it('requires email to not be empty (HTML5 validation)', async ({ page }) => {
      const login = new LoginPage(page)
      await login.fillPassword(DEMO_PASSWORD)
      await login.submit()
      const isValid = await login.emailInput().evaluate((el) => (el as HTMLInputElement).validity.valid)
      expect(isValid).toBe(false)
    })
  })
```

- **Dado:** o campo email está vazio.
- **Quando:** submit é clicado com apenas a senha preenchida.
- **Então:** a validação HTML5 falha no campo email.

---

### Bloco 6 — Redirect & Logout

```typescript
  describe('Redirect after login', () => {
    it('redirects to login when accessing a protected page unauthenticated', async ({ page }) => {
      await page.goto('/web/team.html')
      await expect(page).toHaveURL(/\/web\/login\.html/)

      await new LoginPage(page).loginWith(DEMO_EMAIL, DEMO_PASSWORD)
      await expect(page).not.toHaveURL(/\/web\/login\.html/)
    })
  })
```

- **Dado:** um usuário não autenticado tenta abrir `/web/team.html`.
- **Quando:** o app redireciona ao login e o usuário se autentica.
- **Então:** ele não está mais na página de login.

---

## Como executar

```bash
# Projeto auth
npm run test:auth

# Apenas este arquivo
npx npm test tests/auth/login.test.js

# Modo UI interativo
npm run test:ui -- tests/auth/login.test.js
```

---

## Referências relacionadas

- Page Object: [`pages/LoginPage.js`](../../../../pages/LoginPage.js)
- Network presets: [`support/network/presets.js`](../../../../support/network/presets.js)
- Contratos hard: [`tests/network/contracts.test.js`](../../../../tests/network/contracts.test.js)
- Fixture de credenciais: [`fixtures/credentials.json`](../../../../fixtures/credentials.json)
- Helpers de auth: [`support/auth.js`](../../../../support/auth.js)
