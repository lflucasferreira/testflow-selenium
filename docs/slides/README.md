# Selenium — Slides

Apresentação Reveal.js sobre Selenium WebDriver 4 + Mocha + Chai (E2E, API, POM, testflow-selenium).

## Arquivos

| Arquivo | Descrição |
|---------|-----------|
| `index.html` | Apresentação interativa (Reveal.js) |
| `css/theme-selenium.css` | Tema visual Selenium |
| `assets/selenium-logo.svg` | Logo Selenium ([Simple Icons](https://simpleicons.org/selenium)) |
| `assets/logos/` | Ícones de marca coloridos (Selenium, Mocha, Chai, Node, Docker, Git, etc.) |
| `assets/icons/` | Ícones compartilhados com landing e guias |
| `css/icons.css` | Estilos para ícones em slides e guias |
| `scripts/fetch-colored-logos.sh` | Baixa SVGs oficiais do Simple Icons CDN |

## Other materials

Training walkthroughs (block-by-block per test): [`docs/`](../) · [English](../en/README.md) · [Português](../pt/README.md)

Complete guides (single-page HTML): [`guia-completo.html`](../guia-completo.html) (PT) · [`complete-guide.html`](../complete-guide.html) (EN)

Interview questions: [`selenium-technical-interview-questions.md`](../selenium-technical-interview-questions.md)

## Visualizar no browser

```bash
npm run slides
# http://localhost:3337/docs/slides/              ← slides Reveal.js
# http://localhost:3337/docs/guia-completo.html   ← guia PT
# http://localhost:3337/docs/complete-guide.html  ← guide EN
```

Abrir direto:

```bash
npm run slides:open
```

## Atualizar ícones de marca

```bash
npm run docs:logos
```

Baixa SVGs coloridos oficiais (Selenium, Mocha, Chai, Node, npm, Docker, Chrome, GitHub Actions, etc.) em `assets/logos/` e `assets/icons/`.
