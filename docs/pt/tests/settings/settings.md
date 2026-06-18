# Settings

**Arquivo fonte:** [`settings.test.js`](../../../../tests/settings/settings.test.js)

---

## Objetivo

Esta suite valida a **página Settings** — perfil, notificações, segurança, integrações e danger zone. Ela cobre:

- Pré-preenchimento, save e seleção de timezone no formulário de perfil
- Toggles de notificação, slider de volume e checkbox de digest
- Validação e sucesso na troca de senha
- Toggle de autenticação de dois fatores
- Exibição de sessão ativa
- Copiar/rotacionar token de API com interceptação de rede
- Save de URL de webhook
- Diálogo de confirmação de exclusão de conta

Demonstra [`SettingsPage`](../../../../pages/SettingsPage.js) e spy opcional via `interceptPasswordChange` / `interceptRotateToken`.

> **Nota:** Troca de senha e rotação de token são **somente UI** no TestFlow atual. Payload de rede só é validado quando `helpers.net.get(alias)` retorna uma chamada.

---

## Pré-requisitos

| Item | Detalhe |
|------|---------|
| **TestFlow** | Rodando em `http://localhost:5050` |
| **Dependências** | `npm install` na raiz do projeto |
| **Credenciais** | `DEMO_EMAIL` e `DEMO_PASSWORD` em variáveis de ambiente |
| **Execução** | `npm run test:settings` |

---

## Tags utilizadas

Este spec não possui tags Selenium explícitas. Roda no projeto `settings`.

---

## Conceitos do Selenium

| Conceito | Uso neste arquivo |
|----------|-------------------|
| [`visitAuthenticated`](../../../../support/auth.ts) | Login via API + navegação para `/web/settings.html` |
| **Page Object** | [`SettingsPage`](../../../../pages/SettingsPage.js) |
| **`interceptPasswordChange()`** | Spy POST `/api/**` — alias `passwordChange` |
| **`interceptRotateToken()`** | Spy em `/api/` — alias `rotateRequest` |
| **`helpers.net.get(alias)`** | Assert opcional (fluxos UI-only) |

---

## Passo a passo — bloco a bloco

### Bloco 1 — Setup

```typescript
import { test, expect } from 'mocha + chai'
import { SettingsPage } from '../../pages/SettingsPage'
import { visitAuthenticated } from '../../support/auth'

describe('Settings', () => {
  beforeEach(async ({ page, request }) => {
    await visitAuthenticated(page, request, '/web/settings.html')
    await expect(new SettingsPage(page).pageRoot()).toBeVisible()
  })
```

- **Dado:** cada teste começa autenticado na página Settings.
- **Quando:** `visitAuthenticated` injeta sessão e navega.
- **Então:** a raiz `page-settings` fica visível.

---

### Bloco 2 — Seção de perfil

```typescript
  describe('Profile section', () => {
    it('shows pre-filled values for name and email', async ({ page }) => {
      const settings = new SettingsPage(page)
      await expect(settings.nameInput()).toHaveValue('Demo User')
      await expect(settings.emailInput()).toHaveValue('demo@automation.io')
    })

    it('saves profile and shows success message', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.fillName('Demo User Updated')
      await settings.saveProfile()
      await settings.shouldShowSaveSuccess()
    })
  })
```

- **Dado:** o formulário de perfil está pré-preenchido com dados demo.
- **Quando:** o usuário edita e salva.
- **Então:** mensagem de sucesso e toast confirmam o save.

---

### Bloco 3 — Notificações

```typescript
  describe('Notifications section', () => {
    it('push notifications start as Off', async ({ page }) => {
      await new SettingsPage(page).shouldShowNotificationsOff()
    })

    it('toggles notifications On', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.toggleNotifications()
      await settings.shouldShowNotificationsOn()
    })

    it('volume slider updates the displayed value', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.setSlider(75)
      await expect(settings.volumeValue()).toHaveText('75')
    })
  })
```

- **Dado:** configurações padrão de notificação.
- **Quando:** toggles e slider são ajustados.
- **Então:** a UI reflete estado On/Off e volume numérico.

---

### Bloco 4 — Segurança — senha & 2FA

```typescript
  describe('Security — password change', () => {
    it('shows error when new password is too short', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.submitPasswordChange('Demo123!', 'short')
      await settings.shouldShowPasswordError('8 characters')
    })

    it('shows success when a valid new password is provided', async ({ page }) => {
      const settings = new SettingsPage(page)
      await settings.submitPasswordChange('Demo123!', 'NewPass123!')
      await expect(settings.passwordResult()).toContainText('updated')
    })
  })
```

- **Dado:** o formulário de troca de senha.
- **Quando:** senhas inválidas ou válidas são submetidas.
- **Então:** erros de validação ou mensagem de sucesso aparecem; campos limpam no sucesso.

**Toggle 2FA** verifica mudança de `aria-checked` e texto de status entre Disabled e Enabled.

---

### Bloco 5 — Integrações — token de API & Webhook

```typescript
  describe('Integrations — API token', () => {
    it('generates a new token on Rotate', async ({ page }) => {
      const settings = new SettingsPage(page)
      const original = await settings.apiKeyDisplay().innerText()
      await settings.rotateToken()
      await expect(settings.apiKeyDisplay()).not.toHaveText(original)
    })

    it('rotate token triggers a request and response contains new token', async ({ page }) => {
      const settings = new SettingsPage(page)
      interceptPasswordChange(helpers.net)
      await settings.submitPasswordChange('Demo123!', 'NewPass123!')

      const call = helpers.net.get('passwordChange')
      if (call) {
        const body = assertRequestBodyKeys(call, ['currentPassword', 'newPassword'])
        expect(body.newPassword).to.equal('NewPass123!')
      }
    })

    it('rotate token triggers a request with token response when API-driven @api', async function () {
      interceptRotateToken(helpers.net)
      await settings.rotateToken()

      const call = helpers.net.get('rotateRequest')
      if (call) {
        assertRequestStatus(call, 200)
        assertResponseHasToken(call)
      }
    })
  })
```

- **Dado:** um token de API existente está exibido.
- **Quando:** Rotate é clicado.
- **Então:** um novo token aparece e a API retorna 200 com string de token.

---

### Bloco 6 — Danger zone

```typescript
  describe('Danger zone', () => {
    it('delete account shows confirmation dialog', async ({ page }) => {
      let confirmCalled = false
      page.once('dialog', async (dialog) => {
        confirmCalled = true
        expect(dialog.type()).toBe('confirm')
        await dialog.dismiss()
      })
      await new SettingsPage(page).deleteAccountBtn().click()
      expect(confirmCalled).toBe(true)
    })
  })
```

- **Dado:** a seção danger zone está visível.
- **Quando:** Delete account é clicado.
- **Então:** um diálogo confirm nativo aparece (dispensado no teste).

---

## Como executar

```bash
npm run test:settings
npx npm test tests/settings/settings.test.js
```

---

## Referências relacionadas

- Page Object: [`pages/SettingsPage.js`](../../../../pages/SettingsPage.js)
- Network presets: [`support/network/presets.js`](../../../../support/network/presets.js)
