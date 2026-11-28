# Controle de Oficina

[![Testes](https://github.com/Weberthsm/controle-de-oficina/actions/workflows/testes.yml/badge.svg?event=pull_request)](https://github.com/Weberthsm/controle-de-oficina/actions/workflows/testes.yml)

Aplicação web para oficinas mecânicas registrarem as **Ordens de Serviço (OS)** dos veículos atendidos e acompanharem cada OS desde a chegada do veículo até a entrega ao cliente.

Projeto de portfólio pessoal. Os requisitos estão em [docs/PROMPT-OFICINA.md](docs/PROMPT-OFICINA.md) e a documentação de testes na [wiki](https://github.com/Weberthsm/controle-de-oficina/wiki).

## O que a aplicação faz

- **Cliente e veículo pela placa:** ao digitar a placa (formato antigo ou Mercosul), a aplicação mostra o veículo, o cliente e o histórico de OS. Se a placa não existe, abre um cadastro rápido.
- **Abertura da OS e itens:** registra km, relato do cliente, serviços e peças, e aplica desconto de até 10%. O total é calculado automaticamente.
- **Andamento da OS:** a OS passa por Aberta → Aguardando aprovação → Em execução → Pronta → Entregue. O orçamento é enviado ao cliente pelo WhatsApp e o cancelamento exige motivo. Cada mudança fica no histórico.
- **Painel da oficina:** quadro com uma coluna por status em andamento, avanço de status direto pelo cartão e lista de OS encerradas com busca por placa.
- **Aprovação pelo próprio cliente:** a mensagem do WhatsApp leva um link para o cliente aprovar ou recusar o orçamento pelo celular, sem login. A OS muda de status sozinha e o histórico registra quem respondeu.
- Funciona no computador e no celular, com tema escuro em tons de laranja.

## Tecnologias

| Parte | Tecnologias |
|---|---|
| Front-end (`web/`) | Vue 3 (Composition API, `<script setup>`), Vite, TypeScript, Tailwind CSS 4, Vue Router, Pinia, Axios (com interceptors) |
| API (`api/`) | NestJS 11, TypeScript, MongoDB em memória (`mongodb-memory-server` + Mongoose), JWT (via middleware), Swagger / OpenAPI 3, class-validator |
| Testes (`tests/`) | Playwright + TypeScript, camadas de API e E2E, padrão actions + fixtures |

A API é organizada em módulos por domínio. Cada módulo tem seu controller, service e DTOs:

```
api/src/
├── auth/        login e middleware JWT
├── veiculos/    cadastro e busca de veículos pela placa
├── ordens/      OS, itens, desconto, status, WhatsApp e link de aprovação
├── publico/     página do cliente: consultar, aprovar e recusar o orçamento (sem token)
├── seed/        dados de teste carregados ao iniciar
├── database/    MongoDB em memória
└── common/      regras de negócio, validadores e formato dos erros
```

Os testes seguem a mesma divisão por módulo:

```
tests/
├── support/fixtures.ts           fixtures token, api e app
├── auth/{actions,data}/          sessão e login
├── veiculos/{actions,data}/      cadastro de veículo com placa aleatória
└── ordens/{actions,data,api,web}/  US02: abertura da OS, itens e desconto
```

## Como instalar

Pré-requisito: **Node.js 20 ou superior** (com npm).

```bash
npm run instalar
```

Esse comando instala as dependências da raiz, da API, do front-end e dos testes. Na primeira instalação, o `mongodb-memory-server` baixa o binário do MongoDB (cerca de 100 MB), por isso pode levar alguns minutos.

## Como executar

Para subir API e front-end juntos:

```bash
npm run dev
```

Também é possível subir cada parte em um terminal separado:

```bash
npm run dev:api
```

```bash
npm run dev:web
```

Depois, acesse **http://localhost:5173** e entre com o usuário de demonstração (abaixo).

> O banco é **em memória**: sempre que a API reinicia, os dados voltam ao estado inicial.

### Variáveis de ambiente (opcionais, da API)

| Variável | Padrão | Para que serve |
|---|---|---|
| `PORT` | `3000` | Porta da API |
| `JWT_SECRET` | segredo de desenvolvimento | Chave de assinatura dos tokens |
| `USUARIO_DEMO` / `SENHA_DEMO` | `atendente` / `oficina123` | Credenciais do usuário de demonstração |
| `SEED` | `true` | `false` sobe a API sem os dados de teste |
| `MONGO_URI` | — | Usa um MongoDB real no lugar do banco em memória |
| `CORS_ORIGIN` | `http://localhost:5173` | Origem liberada para chamar a API direto do navegador |
| `APP_URL` | `http://localhost:5173` | Endereço do front-end usado para montar o link de aprovação do cliente |
| `LINK_SECRET` | usa o `JWT_SECRET` | Chave usada para gerar os códigos dos links de aprovação |
| `VALIDADE_LINK_HORAS` | `168` (7 dias) | Validade do link de aprovação (use um valor pequeno para testar link vencido) |
| `LIMITE_TENTATIVAS` | `20` | Requisições por minuto, por IP, na página pública do orçamento |
| `NOME_OFICINA` | `Oficina Modelo` | Nome exibido na página do cliente |

## URLs importantes

| O quê | URL |
|---|---|
| Aplicação (front-end) | http://localhost:5173 |
| API | http://localhost:3000/api |
| Documentação Swagger | http://localhost:3000/api/docs |
| Especificação OpenAPI (JSON) | http://localhost:3000/api/docs-json |
| Saúde da API (sem token) | http://localhost:3000/api/health |
| Página do cliente (aprovação do orçamento) | http://localhost:5173/orcamento/&lt;código&gt; — o link completo aparece no detalhe da OS em Aguardando aprovação |

## Dados de teste incluídos

Carregados automaticamente a cada início da API ([api/src/seed/dados-iniciais.ts](api/src/seed/dados-iniciais.ts)).

### Usuário

| Usuário | Senha |
|---|---|
| `atendente` | `oficina123` |

Login e gestão de usuários estão fora do escopo: esse usuário existe só para obter o token JWT que protege a API.

### Veículos

| Placa | Formato | Modelo | Ano | Cliente | WhatsApp |
|---|---|---|---|---|---|
| `ABC1234` | Antigo | VW Gol 1.0 | 2018 | Ana Souza | (11) 98765-4321 |
| `BRA2E19` | Mercosul | Fiat Strada | 2022 | Carlos Lima | (21) 3456-7890 |
| `QWE4R56` | Mercosul | Honda CG 160 | 2024 | Bruna Alves | (31) 99876-5432 |
| `MNO5678` | Antigo | Chevrolet Onix | 2015 | Diego Rocha | (41) 98888-7777 |
| `RIO7B34` | Mercosul | Toyota Hilux | 2023 | Elisa Martins | (51) 3222-1111 |
| `KLM3N45` | Mercosul | Renault Kwid | 2020 | Fernanda Dias | (61) 99123-4567 |

### Ordens de Serviço

| OS | Placa | Status | Itens | Desconto | Total | Útil para testar |
|---|---|---|---|---|---|---|
| 1 | `ABC1234` | Entregue | Troca de óleo, óleo (4 L), filtro | 0% | R$ 290,10 | OS encerrada, histórico do veículo, busca em Encerradas |
| 2 | `RIO7B34` | Cancelada | Diagnóstico, 2 bieletas | 0% | R$ 340,00 | Motivo do cancelamento, busca em Encerradas; link de aprovação invalidado |
| 3 | `QWE4R56` | Em execução | Revisão, kit relação, óleo | 0% | R$ 467,90 | Bloqueio de itens fora do status Aberta; etiqueta "Aprovado pelo cliente" |
| 4 | `MNO5678` | Pronta | Alinhamento, balanceamento (4 rodas) | 10% | R$ 171,00 | Entrega com confirmação |
| 5 | `BRA2E19` | Aguardando aprovação | Diagnóstico, sensor de oxigênio | 5% | R$ 389,40 | WhatsApp com link de aprovação; aprovar, recusar ou devolver para Aberta |
| 6 | `ABC1234` | Aberta | — (sem itens) | 0% | R$ 0,00 | Envio sem itens bloqueado; km mínimo 45.200 para a próxima OS |

`KLM3N45` não tem OS: use essa placa para abrir uma OS do zero. Para testar o cadastro rápido, use uma placa que não está na lista (ex.: `XYZ0A00`).

### Link de aprovação do cliente

O código do link muda a cada início da API. Para testar a página do cliente:

1. Abra a **OS nº 5** (Aguardando aprovação).
2. Use **Copiar link** e abra o endereço numa janela anônima (ou no celular, na mesma rede). Não é preciso login.
3. Aprove ou recuse; volte ao painel para ver a OS mudar de coluna.

Pela API, o link está em `aprovacao.link` na resposta de `GET /api/ordens/5`.

## Regras de negócio

Estão descritas em **[docs/REGRAS-DE-NEGOCIO.md](docs/REGRAS-DE-NEGOCIO.md)**, com as mensagens e os códigos de erro da API.

No código, ficam em **[api/src/common/regras-negocio.ts](api/src/common/regras-negocio.ts)**: formatos, limites, status, transições, cálculo do total e mensagens.

## Usando a API pelo Swagger

1. Acesse http://localhost:3000/api/docs.
2. Em **Autenticação → POST /api/auth/login**, use *Try it out* com `{ "usuario": "atendente", "senha": "oficina123" }`.
3. Copie o `accessToken`, clique em **Authorize** e cole o token.
4. As rotas de **Veículos** e **Ordens de Serviço** passam a responder.

As rotas de **Orçamento do cliente** (`/api/publico/orcamentos/...`) não precisam de token: são as que a página do link usa.

## Testes

Os testes automatizados ficam em `tests/` (Playwright + TypeScript), com duas camadas:

| Camada | Projeto do Playwright | Arquivos | O que faz |
|---|---|---|---|
| API | `api` | `*.api.spec.ts` | Chama a API direto (`http://localhost:3000`), sem navegador |
| E2E de tela | `web` | `*.web.spec.ts` | Abre o front-end (`http://localhost:5173`) no Chromium |

A primeira história automatizada é a **US02 — Abertura da OS e lançamento de itens** (36 testes de API e 12 de tela).

### Preparar (uma vez)

```bash
# dependências (inclui a pasta tests/)
npm run instalar

# navegador usado nos testes de tela (Chromium, cerca de 150 MB)
npm run instalar-navegador --prefix tests
```

### Rodar

Na raiz do projeto:

| Comando | O que roda |
|---|---|
| `npm test` | Todas as suítes (API e tela) |
| `npm run test:api` | Só os testes de API |
| `npm run test:e2e` | Só os testes de tela |

Dentro de `tests/` dá para usar o Playwright direto:

```bash
cd tests

# um arquivo
npx playwright test ordens/api/itens-os.api.spec.ts

# testes cujo título contém um texto
npx playwright test -g "desconto"

# testes de tela com o navegador visível
npx playwright test --project=web --headed

# modo interativo (escolher, rodar e acompanhar cada teste)
npx playwright test --ui
```

### API e front durante os testes

Não é preciso subir nada antes. O `playwright.config.ts` verifica se a API (`/api/health`) e o front estão no ar:

- **Se não estiverem**, sobe os dois sozinho e encerra ao terminar.
- **Se já estiverem** (por exemplo, com `npm run dev` aberto), usa os que estão rodando.

Para apontar para outro endereço, use as variáveis `API_URL` e `WEB_URL`. Se a API rodar com usuário ou senha diferentes do padrão, informe também `USUARIO_DEMO` e `SENHA_DEMO`.

### Resultados

- O terminal mostra cada teste e o resumo no fim.
- O relatório HTML fica em `tests/playwright-report/` e abre com `npm run report --prefix tests`.
- Quando um teste falha, o trace (passo a passo com telas e chamadas) e o print ficam em `tests/test-results/`. Para abrir: `npx playwright show-trace <caminho do trace.zip>`.

### Integração contínua (GitHub Actions)

O workflow [`.github/workflows/testes.yml`](.github/workflows/testes.yml) roda as duas suítes **em todo pull request para a `main`**. Também pode ser disparado à mão na aba **Actions → Testes → Run workflow**.

O que ele faz:

1. Instala as dependências da API, do front-end e dos testes (com cache do npm, do binário do MongoDB e do Chromium).
2. Roda `npx playwright test`, que sobe a API e o front e executa os testes de API e de tela.
3. Publica o relatório HTML como artefato (`relatorio-playwright`). Se houver falha, publica também os traces e prints (`resultados-das-falhas`).

No CI, cada teste que falha é repetido até 2 vezes antes de ser considerado falho, e as falhas aparecem marcadas direto no pull request. O resultado fica na aba **Checks** do pull request e na aba **Actions** do repositório.

### Independência dos testes

Cada teste cria a própria massa pela API (veículo com placa aleatória começando com `T` e uma OS nova). Assim:

- nenhum teste depende de outro nem dos dados de teste carregados pela API;
- os testes rodam em paralelo (por padrão, um processo por núcleo do computador) e em qualquer ordem;
- não é preciso reiniciar a API entre uma execução e outra.

Convenções de escrita (actions, fixtures, nomes de arquivo) em [CLAUDE.md](CLAUDE.md).
