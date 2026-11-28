/**
 * Gera as páginas da wiki do GitHub (Markdown) a partir de dados.mjs e automacao.mjs.
 *
 * Uso: node docs/wiki/gerar.mjs [pasta de saída]
 * Sem argumento, grava em .wiki/ na raiz do repositório (pasta fora do git).
 * Passo a passo de publicação em docs/wiki/README.md.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUTOMACAO, totalAutomatizados } from './automacao.mjs';
import { EPICOS, REPO, US } from './dados.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SAIDA = resolve(process.argv[2] ?? join(RAIZ, '.wiki'));
mkdirSync(SAIDA, { recursive: true });

// Fora de blocos e trechos de código, "<nome>" seria lido como tag HTML e sumiria na wiki
function escaparMarcadores(texto) {
  let emBloco = false;
  return texto
    .split('\n')
    .map((linha) => {
      if (linha.startsWith('```')) emBloco = !emBloco;
      if (emBloco || linha.startsWith('```')) return linha;
      return linha
        .split('`')
        .map((trecho, i) => (i % 2 === 0 ? trecho.replace(/<([^<>\n]+)>/g, '&lt;$1&gt;') : trecho))
        .join('`');
    })
    .join('\n');
}
const gravar = (nome, texto) => writeFileSync(join(SAIDA, `${nome}.md`), escaparMarcadores(texto.trimStart()));

const tc = (i) => `TC${String(i + 1).padStart(2, '0')}`;
const ct = (n) => `CT${String(n).padStart(2, '0')}`;
const usPorCod = Object.fromEntries(US.map((u) => [u.cod, u]));
const epicoDe = (u) => EPICOS.find((e) => e.n === u.epico);
const nomeEpico = (e) => `Épico ${e.n} — ${e.curto}`;

function tabelaCTs(u) {
  return [
    '| ID | Condição | Resultado Esperado | Camada |',
    '|---:|---|---|---|',
    ...u.cts.map(([c, r, cam], i) => `| ${i + 1} | ${c} | ${r} | ${cam} |`),
  ].join('\n');
}

const TESTES = `${REPO}/tree/main/tests`;
const WORKFLOW = `${REPO}/actions/workflows/testes.yml`;
const SELO = `[![Testes](${WORKFLOW}/badge.svg?event=pull_request)](${WORKFLOW})`;

function secaoAutomacaoUS(u) {
  const a = AUTOMACAO[u.cod];
  if (!a) {
    return `Ainda não automatizada. Os casos acima são executados manualmente ou pela IA no navegador.

Candidatos a automação: ${u.candidatos}.`;
  }
  const cobertos = a.casos.filter(Boolean).length;
  return `Automatizada com **Playwright + TypeScript** (pasta [\`tests/\`](${TESTES}) do repositório): **${totalAutomatizados(u.cod)} testes**, cobrindo ${cobertos} de ${u.tcs.length} casos de teste. A coluna **Automatizado** da tabela de casos mostra em que camada cada um roda.

| Arquivo | Camada | Testes |
|---|---|---|
${a.arquivos.map(([arq, cam, n]) => `| [\`${arq}\`](${REPO}/blob/main/${arq}) | ${cam} | ${n} |`).join('\n')}

Cada teste cria a própria massa pela API (veículo com placa aleatória e OS nova), então os testes são independentes entre si e dos dados de teste.

**Como rodar** (na raiz do repositório):

\`\`\`bash
npm run test:api   # só API
npm run test:e2e   # só tela
npm test           # as duas camadas
\`\`\`

**Integração contínua:** os testes rodam no GitHub Actions em todo pull request para a \`main\` (${SELO}).`;
}

/* ------------------------------ Páginas de US ------------------------------ */
for (const u of US) {
  const e = epicoDe(u);
  const corpo = u.corpo ? `\n**Exemplo de corpo da requisição** (\`${u.endpoints.find(([m]) => m !== 'GET')?.[1] ?? ''}\`):\n\`\`\`json\n${JSON.stringify(u.corpo, null, 2)}\n\`\`\`\n` : '';
  gravar(u.pagina, `
# ${u.cod} — ${u.titulo}

**Épico:** [${nomeEpico(e)}](${e.pagina}) · **Perfil:** ${u.perfil}

## User Story

**Como** ${u.como},
**quero** ${u.quero},
**para** ${u.para}.

---

## Critérios de Aceitação

${u.criterios.map((c) => `- ${c}`).join('\n')}

> As regras completas, com as mensagens e os códigos de erro, estão em [docs/REGRAS-DE-NEGOCIO.md](${REPO}/blob/main/docs/REGRAS-DE-NEGOCIO.md).

---

## Condições de Teste

${tabelaCTs(u)}

---

## Casos de Teste

| TC | Título | Tipo | Camada | CTs cobertas | Automatizado |
|---|---|---|---|---|---|
${u.tcs.map(([t, tipo, cam, cts], i) => `| ${tc(i)} | ${t} | ${tipo} | ${cam} | ${cts.map(ct).join(', ')} | ${AUTOMACAO[u.cod]?.casos[i] ?? '—'} |`).join('\n')}

---

## Endpoints Relacionados

| Método | Endpoint | Descrição |
|---|---|---|
${u.endpoints.map(([m, p, d]) => `| ${m} | \`${p}\` | ${d} |`).join('\n')}
${corpo}
---

## Automação

${secaoAutomacaoUS(u)}
`);
}

/* ------------------------------ Planos por épico ------------------------------ */
for (const e of EPICOS) {
  const lista = e.us.map((c) => usPorCod[c]);
  gravar(e.pagina, `
# Plano e Estratégia de Testes — Épico ${e.n}: ${e.titulo}

**User Stories:** ${lista.map((u) => `[${u.cod}](${u.pagina}) (${u.titulo})`).join(', ')}

---

## 1. Épico e Estimativa Geral de Esforço em Testes

### Descrição do Épico

${e.descricao}

### Estimativa de Esforço

| Épico | Esforço |
|---|---|
| ${e.curto} | ${e.esforco} |

---

## 2. User Stories e Estimativa de Esforço em Testes

| Código | Descrição | Esforço |
|---|---|---|
${lista.map((u) => `| ${u.cod} | ${u.titulo} | ${u.esforco} |`).join('\n')}

---

## 3. Condições de Teste e Camadas

${lista.map((u) => `### ${u.cod} — ${u.titulo}\n\n${tabelaCTs(u)}`).join('\n\n')}

---

## 4. Missões de Teste Exploratório

${e.missoes.map(([alvo, recursos, info]) => `**Explore** ${alvo}\n**Com** ${recursos}\n**Para** ${info}`).join('\n\n---\n\n')}

---

## 5. Testes Não Funcionais

| Tipo | Teste | Resultado Esperado |
|---|---|---|
${e.naoFuncionais.map(([t, teste, r]) => `| **${t}** | ${teste} | ${r} |`).join('\n')}

---

## 6. Automação de Testes

Testes automatizados com **Playwright + TypeScript** (camadas de API e tela), na pasta [\`tests/\`](${TESTES}) do repositório, rodando no GitHub Actions em todo pull request para a \`main\`.

| User Story | Situação | Camadas | Testes | Casos cobertos |
|---|---|---|---|---|
${lista.map((u) => {
  const a = AUTOMACAO[u.cod];
  if (!a) return `| [${u.cod}](${u.pagina}) | Pendente — candidatos: ${u.candidatos} | — | — | — |`;
  const camadas = [...new Set(a.arquivos.map(([, c]) => c.toLowerCase().replace('api', 'API')))].join(' e ');
  return `| [${u.cod}](${u.pagina}) | Automatizada | ${camadas} | ${totalAutomatizados(u.cod)} | ${a.casos.filter(Boolean).length} de ${u.tcs.length} |`;
}).join('\n')}

Arquivos, cobertura por caso de teste e comandos estão na seção **Automação** de cada User Story.

---

## 7. Mapeamento dos Dados de Teste

| Dado | Tipo | Responsável | Status |
|---|---|---|---|
${e.dados.map((d) => `| ${d.join(' | ')} |`).join('\n')}

> Os dados de teste são recriados a cada início da API (banco em memória). Lista completa no [README](${REPO}#dados-de-teste-inclu%C3%ADdos).

---

## 8. Defeitos Conhecidos

| ID | Defeito | Camada |
|---|---|---|
${e.defeitos.map(([d, cam], i) => `| ${String(i + 1).padStart(3, '0')} | ${d} | ${cam} |`).join('\n')}
`);
}

/* ------------------------------ Índice de US ------------------------------ */
const tipos = ['Positivo', 'Negativo', 'Borda', 'Permissão'];
const contagem = Object.fromEntries(tipos.map((t) => [t, US.reduce((s, u) => s + u.tcs.filter((x) => x[1] === t).length, 0)]));
const totalTCs = US.reduce((s, u) => s + u.tcs.length, 0);
const totalCTs = US.reduce((s, u) => s + u.cts.length, 0);

gravar('Índice-de-User-Stories', `
# Índice de User Stories

## O que são User Stories?

User Stories são descrições curtas de uma funcionalidade sob a ótica de quem a usa, no formato **"Como [perfil], quero [funcionalidade], para [benefício]."**

No Controle de Oficina, as User Stories estão organizadas em **${EPICOS.length} épicos**, da busca pela placa até a aprovação do orçamento pelo cliente. Cada US tem critérios de aceitação ligados às regras de negócio (RN), condições de teste e casos de teste.

---

## Sumário das User Stories

| Código | Título | Épico | Perfil | Resumo | Automação | Link |
|---|---|---|---|---|---|---|
${US.map((u) => `| ${u.cod} | ${u.titulo} | ${nomeEpico(epicoDe(u))} | ${u.perfil} | ${u.resumo} | ${AUTOMACAO[u.cod] ? `${totalAutomatizados(u.cod)} testes` : 'Pendente'} | [${u.pagina.replaceAll('-', ' ')}](${u.pagina}) |`).join('\n')}

---

## Totais por Épico

| Épico | User Stories | Condições de teste | Casos de teste | Testes automatizados |
|---|---|---|---|---|
${EPICOS.map((e) => { const l = e.us.map((c) => usPorCod[c]); return `| ${nomeEpico(e)} | ${e.us.join(', ')} | ${l.reduce((s, u) => s + u.cts.length, 0)} | ${l.reduce((s, u) => s + u.tcs.length, 0)} | ${l.reduce((s, u) => s + totalAutomatizados(u.cod), 0)} |`; }).join('\n')}
| **Total** | **${US.length} USs** | **${totalCTs}** | **${totalTCs}** | **${US.reduce((s, u) => s + totalAutomatizados(u.cod), 0)}** |

---

## Distribuição por Tipo de Teste

| Tipo | Quantidade |
|---|---|
${tipos.map((t) => `| ${t} | ${contagem[t]} |`).join('\n')}
| **Total** | **${totalTCs}** |
`);

/* ------------------------------ Home ------------------------------ */
gravar('Home', `
# Controle de Oficina — Ordens de Serviço

O **Controle de Oficina** é uma aplicação web para oficinas mecânicas registrarem as **Ordens de Serviço (OS)** dos veículos atendidos e acompanharem cada OS desde a chegada do veículo até a entrega ao cliente. É composta por uma API **NestJS** e uma SPA **Vue 3**, com tema escuro em tons de laranja e funcionamento no computador e no celular.

Projeto de portfólio pessoal. Código em [Weberthsm/controle-de-oficina](${REPO}).

---

## Stack Tecnológica

### Backend (\`api/\`)
| Tecnologia | Uso |
|---|---|
| NestJS 11 + TypeScript | Framework da API, organizada em módulos por domínio |
| MongoDB em memória (mongodb-memory-server + Mongoose) | Banco recriado a cada início, com dados de teste |
| JWT (via middleware) | Proteção das rotas de veículos e OS |
| class-validator | Validação dos dados recebidos |
| Swagger / OpenAPI 3 | Documentação interativa |
| @nestjs/throttler | Limite de tentativas na página pública do cliente |

### Frontend (\`web/\`)
| Tecnologia | Uso |
|---|---|
| Vue 3 (Composition API, \`<script setup>\`) | Framework reativo |
| Vite + TypeScript | Build e servidor de desenvolvimento |
| Tailwind CSS 4 | Estilização |
| Vue Router | Rotas e proteção das telas |
| Pinia | Estado (sessão e avisos) |
| Axios (com interceptors) | Chamadas à API, token e sessão expirada |

### Testes (\`tests/\`)
| Tecnologia | Uso |
|---|---|
| Playwright + TypeScript | Testes de API e de tela (E2E), no padrão actions + fixtures |
| GitHub Actions | Roda as duas camadas em todo pull request para a \`main\` |

---

## Como Executar Localmente

Pré-requisito: **Node.js 20 ou superior**.

\`\`\`bash
# Instalar as dependências da raiz, da API, do front-end e dos testes
npm run instalar

# Subir API e front-end juntos
npm run dev
\`\`\`

A API sobe em \`http://localhost:3000/api\` e o front-end em \`http://localhost:5173\`. Na primeira instalação, o mongodb-memory-server baixa o binário do MongoDB (cerca de 100 MB).

> O banco é **em memória**: sempre que a API reinicia, os dados voltam ao estado inicial.

---

## Testes Automatizados

${SELO}

A pasta [\`tests/\`](${TESTES}) tem testes de **API** (\`*.api.spec.ts\`) e de **tela** (\`*.web.spec.ts\`), organizados por módulo (\`tests/<modulo>/{actions,data,api,web}/\`). Cada teste cria a própria massa pela API, então os testes são independentes e rodam em paralelo.

\`\`\`bash
# uma vez: navegador usado nos testes de tela
npm run instalar-navegador --prefix tests

npm test           # API e tela (sobe API e front se não estiverem no ar)
npm run test:api   # só API
npm run test:e2e   # só tela
\`\`\`

| User Story | Situação | Testes |
|---|---|---|
${US.map((u) => `| [${u.cod} — ${u.titulo}](${u.pagina}) | ${AUTOMACAO[u.cod] ? 'Automatizada' : 'Pendente'} | ${AUTOMACAO[u.cod] ? totalAutomatizados(u.cod) : '—'} |`).join('\n')}

No GitHub Actions ([workflow Testes](${WORKFLOW})), as duas camadas rodam em todo pull request para a \`main\`; o relatório do Playwright fica como artefato da execução. Detalhes no [README](${REPO}#testes).

---

## Usuário e Dados de Teste (Seed)

| Perfil | Usuário | Senha |
|---|---|---|
| Atendente (demonstração) | atendente | oficina123 |

| OS | Placa | Status | Útil para testar |
|---|---|---|---|
| 1 | ABC1234 | Entregue | OS encerrada e histórico do veículo |
| 2 | RIO7B34 | Cancelada | Motivo do cancelamento; link de aprovação invalidado |
| 3 | QWE4R56 | Em execução | Bloqueio de itens; etiqueta "Aprovado pelo cliente" |
| 4 | MNO5678 | Pronta | Entrega com confirmação |
| 5 | BRA2E19 | Aguardando aprovação | WhatsApp e link de aprovação do cliente |
| 6 | ABC1234 | Aberta (sem itens) | Envio sem itens bloqueado; km mínimo 45.200 |

A placa **KLM3N45** não tem OS (para abrir uma do zero). Para o cadastro rápido, use uma placa fora da lista, como **XYZ0A00**.

---

## Regras de Negócio Principais

- **Placa:** formato antigo (ABC1234 ou ABC-1234) ou Mercosul (ABC1D23), gravada em maiúsculas e sem hífen; não pode repetir
- **Abertura da OS:** km obrigatório e nunca menor que o da última OS; uma OS em andamento por veículo
- **Itens:** quantidade inteira maior que zero; valor maior que zero com até 2 casas; desconto de 0% a 10%
- **Fluxo:** Aberta → Aguardando aprovação → Em execução → Pronta → Entregue; cancelamento com motivo obrigatório
- **Status finais:** Entregue e Cancelada não podem mais ser alterados
- **Aprovação pelo cliente:** link público válido por 7 dias, respondido uma única vez, com dados pessoais mascarados

Lista completa em [docs/REGRAS-DE-NEGOCIO.md](${REPO}/blob/main/docs/REGRAS-DE-NEGOCIO.md) e, no código, em [api/src/common/regras-negocio.ts](${REPO}/blob/main/api/src/common/regras-negocio.ts).

---

## Links Rápidos

| Recurso | Acesso |
|---|---|
| Aplicação | \`http://localhost:5173\` |
| API | \`http://localhost:3000/api\` |
| Documentação Swagger | \`http://localhost:3000/api/docs\` |
| Especificação OpenAPI (JSON) | \`http://localhost:3000/api/docs-json\` |
| Página do cliente | \`http://localhost:5173/orcamento/<código>\` (link exibido na OS em Aguardando aprovação) |
| Relatório de testes | \`npm run report --prefix tests\` (local) ou artefato \`relatorio-playwright\` no [GitHub Actions](${WORKFLOW}) |
| Repositório GitHub | [Weberthsm/controle-de-oficina](${REPO}) |

---

## Navegação da Wiki

| Seção | Descrição |
|---|---|
| [User Stories](Índice-de-User-Stories) | Índice das ${US.length} User Stories, com totais de condições e casos de teste |
${EPICOS.map((e) => `| [Plano Épico ${e.n} — ${e.curto}](${e.pagina}) | ${e.us.join(', ')} |`).join('\n')}
`);

/* ------------------------------ Barra lateral ------------------------------ */
gravar('_Sidebar', `
**[Home](Home)**

---

**User Stories**
- [Índice de User Stories](Índice-de-User-Stories)
${US.map((u) => `- [${u.cod} — ${u.titulo}](${u.pagina})`).join('\n')}

---

**Plano de Testes**
${EPICOS.map((e) => `- [Épico ${e.n} — ${e.curto}](${e.pagina})`).join('\n')}
`);

console.log(`Páginas gravadas em ${SAIDA}`);
console.log(`Gerado: ${US.length} US, ${EPICOS.length} planos, ${totalCTs} condições, ${totalTCs} casos (${tipos.map((t) => `${t} ${contagem[t]}`).join(', ')})`);
