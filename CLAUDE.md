# Controle de Oficina

Monorepo da aplicação de Ordens de Serviço para oficinas mecânicas (projeto de portfólio).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `api/` | API NestJS 11 + TypeScript, MongoDB em memória, JWT via middleware, Swagger. Regras de negócio em `api/src/common/regras-negocio.ts` |
| `web/` | Front-end Vue 3 + Vite + TypeScript + Tailwind, Vue Router, Pinia e Axios |
| `tests/` | Testes automatizados com Playwright + TypeScript (camadas de API e E2E), com `package.json` próprio |
| `docs/` | Requisitos (`PROMPT-OFICINA.md`) e regras de negócio (`REGRAS-DE-NEGOCIO.md`) |
| `docs/wiki/` | Gerador das páginas da wiki (`npm run wiki:gerar`); edite os dados aqui, não direto na wiki |
| `.github/workflows/` | CI no GitHub Actions: `testes.yml` roda as suítes de API e E2E em todo pull request para a `main` |

As User Stories, condições e casos de teste ficam na wiki: https://github.com/Weberthsm/controle-de-oficina/wiki. Ao automatizar uma US, registre-a em `docs/wiki/automacao.mjs`, gere e publique a wiki (passo a passo em `docs/wiki/README.md`).

## Fluxo de trabalho

Mudanças entram na `main` sempre por pull request: crie uma branch, envie e abra o PR. O CI (`testes.yml`) roda só em pull request, não em push direto na `main`.

## Comandos

```bash
npm run instalar        # dependências da raiz, api, web e tests
npm run dev             # sobe API (3000) e front (5173)
npm test --prefix tests # roda as suítes de API e E2E
```

Dentro de `tests/`: `npm run test:api`, `npm run test:e2e`, `npm run report`, `npm run verificar-tipos`.

## Testes (`tests/`)

- **Estrutura por módulo:** `tests/<modulo>/{actions,data,api,web}/` (módulos atuais: `auth`, `veiculos`, `ordens`). Fixtures compartilhadas em `tests/support/fixtures.ts`.
- **Padrão actions + fixtures** (modelo do projeto velo): cada action é uma função `create<Contexto>Actions(page | request, ...)` que devolve um objeto com métodos; nada de classes. A fixture `api` reúne as actions de API já autenticadas e a fixture `app` reúne as actions de tela.
- **Nomes de arquivo:** kebab-case com sufixo — `*.actions.ts`, `*.data.ts`, `*.api.spec.ts` (projeto `api`) e `*.web.spec.ts` (projeto `web`).
- **Títulos de teste em português**, no formato "deve …", dentro de um `describe` com o código da US.
- **Testes independentes:** cada teste cria a própria massa pela API (veículo com placa aleatória começando com `T`, OS nova). Nenhum teste depende dos dados de teste da API nem de outro teste; as suítes rodam em paralelo.
- **Telas:** localizar por papel e rótulo acessível (`getByRole`, `getByLabel`); a sessão do atendente é colocada no navegador pela action `sessao.entrarComoAtendente()`.
- O `playwright.config.ts` sobe API e front se não estiverem no ar (reaproveita os que já estiverem). Relatórios em `tests/playwright-report/` e `tests/test-results/` (fora do git).
