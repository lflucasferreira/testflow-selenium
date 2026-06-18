# TestFlow Selenium — Documentação de Treinamento

Material didático que explica **bloco a bloco** cada arquivo de teste do projeto. Ideal para novos alunos que estão aprendendo Selenium WebDriver, Page Objects, Mocha e automação E2E/API.

Cada documento aponta para o arquivo de teste correspondente com um link relativo.

**Idioma:** Português · [English](../en/README.md)

---

## Como usar este material

1. Leia o doc da suite que você vai executar ou manter.
2. Abra o [arquivo de teste](../..) linkado no topo do documento.
3. Siga a explicação seção por seção enquanto lê o código.
4. Execute a suite localmente:

```bash
npm test                                    # suite completa (Chrome headless)
npm run test:headed                         # browser visível
npm run test:smoke                          # grep @smoke
npm run test:regression                     # grep @regression
npm run test:api                            # specs de API
npm run test:auth                           # suite auth
```

---

## Índice por suite

### Smoke & Auth

| Suite | Documentação | Arquivo de teste |
|-------|--------------|------------------|
| Smoke — navegação | [navigation.md](tests/smoke/navigation.md) | [`tests/smoke/navigation.test.js`](../../tests/smoke/navigation.test.js) |
| Auth — login | [login.md](tests/auth/login.md) | [`tests/auth/login.test.js`](../../tests/auth/login.test.js) |

### Páginas autenticadas

| Suite | Documentação | Arquivo de teste |
|-------|--------------|------------------|
| Dashboard | [dashboard.md](tests/dashboard/dashboard.md) | [`tests/dashboard/dashboard.test.js`](../../tests/dashboard/dashboard.test.js) |
| Team | [team.md](tests/team/team.md) | [`tests/team/team.test.js`](../../tests/team/team.test.js) |
| Settings | [settings.md](tests/settings/settings.md) | [`tests/settings/settings.test.js`](../../tests/settings/settings.test.js) |
| Components | [components.md](tests/components/components.md) | [`tests/components/components.test.js`](../../tests/components/components.test.js) |
| Wizard | [wizard.md](tests/wizard/wizard.md) | [`tests/wizard/wizard.test.js`](../../tests/wizard/wizard.test.js) |
| Activity | [activity.md](tests/activity/activity.md) | [`tests/activity/activity.test.js`](../../tests/activity/activity.test.js) |
| Advanced | [advanced.md](tests/advanced/advanced.md) | [`tests/advanced/advanced.test.js`](../../tests/advanced/advanced.test.js) |
| UI States | [states.md](tests/states/states.md) | [`tests/states/states.test.js`](../../tests/states/states.test.js) |

### API & Network

| Suite | Documentação | Arquivo de teste |
|-------|--------------|------------------|
| API — contrato auth | [auth.api.md](tests/api/auth.api.md) | [`tests/api/auth.api.test.js`](../../tests/api/auth.api.test.js) |
| Network — contratos hard | [contracts.md](tests/network/contracts.md) | [`tests/network/contracts.test.js`](../../tests/network/contracts.test.js) |

> Os testes de smoke em [`navigation.test.js`](../../tests/smoke/navigation.test.js) também cobrem health, login, lista de users e endpoints de erro.

---

## Conceitos transversais

Os documentos cobrem, entre outros:

- **Mocha:** `describe`, `beforeEach`/`beforeAll`, tags no título (`@smoke`, `@regression`, `@api`)
- **Chai:** assertions com `expect` e mensagens claras de falha
- **Autenticação:** `createAuthSession`, `visitWithSession` via [`support/auth.js`](../../support/auth.js)
- **Page Object Model:** classes em [`pages/`](../../pages/)
- **Helpers:** `getByTestId`, `clickByTestId`, waits explícitos em [`support/helpers.js`](../../support/helpers.js)
- **Testes de API:** `publicRequest`, validação JSON Schema com Ajv
- **Interceptação de rede (CDP):** `helpers.net` via [`NetworkInterceptor`](../../support/network/NetworkInterceptor.js) — spy, mock, `waitForIntercept`, presets em [`support/network/presets.js`](../../support/network/presets.js)
- **Dados de teste:** fixtures JSON em [`fixtures/`](../../fixtures/), factories em [`support/factories/`](../../support/factories/)
- **Seletores:** `data-testid` via `helpers.getByTestId` — veja [`selector-strategy.md`](../selector-strategy.md)
- **Relatórios:** mochawesome local · Allure no CI/GitHub Pages

---

## Outros materiais em `docs/`

| Recurso | Descrição |
|---------|-----------|
| [`slides/`](../slides/) | Apresentação introdutória Selenium (Reveal.js) |
| [`guia-completo.html`](../guia-completo.html) | Guia passo a passo em português (página única) |
| [`complete-guide.html`](../complete-guide.html) | Step-by-step guide in English (single page) |
| [`selector-strategy.md`](../selector-strategy.md) | `data-testid` via `helpers.getByTestId` |
| [`selenium-technical-interview-questions.md`](../selenium-technical-interview-questions.md) | Banco de perguntas técnicas para entrevistas (Português) |

---

## Estrutura de pastas

```
docs/
├── README.md
├── guia-completo.html
├── complete-guide.html
├── selenium-technical-interview-questions.md
├── selector-strategy.md
├── pt/
│   ├── README.md
│   └── tests/
├── en/
│   ├── README.md
│   └── tests/
└── slides/
```

Cada `.md` em `docs/pt/tests/` espelha o teste homônimo em `tests/`.
