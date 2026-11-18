# Regras de Negócio — Controle de Oficina

Regras implementadas na aplicação, numeradas para rastreabilidade com os testes (`RN-NN.M`).

- **Origem:** [PROMPT-OFICINA.md](PROMPT-OFICINA.md)
- **No código:** as regras ficam na API, que é a única fonte de validação. O front-end só exibe as mensagens que a API devolve.

| Onde | Arquivo |
|---|---|
| Formatos, limites, status, transições, cálculo do total e mensagens | [`api/src/common/regras-negocio.ts`](../api/src/common/regras-negocio.ts) |
| Validação dos dados recebidos (campos obrigatórios e formatos) | `api/src/**/dto/*.ts` |
| Regras que dependem do banco (placa duplicada, OS em andamento, km, status) | [`api/src/veiculos/veiculos.service.ts`](../api/src/veiculos/veiculos.service.ts) e [`api/src/ordens/ordens.service.ts`](../api/src/ordens/ordens.service.ts) |
| Mensagem do orçamento pelo WhatsApp | [`api/src/ordens/whatsapp.ts`](../api/src/ordens/whatsapp.ts) |

---

## US-01 — Cliente e veículo pela placa

| Regra | Descrição | Resposta da API quando violada |
|---|---|---|
| RN-01.1 | A placa é aceita no formato antigo, com ou sem hífen (`ABC1234`, `ABC-1234`) | 400 — "Placa inválida. Use o formato ABC1234, ABC-1234 ou ABC1D23." |
| RN-01.2 | A placa é aceita no formato Mercosul (`ABC1D23`); Mercosul com hífen é recusada | 400 — mesma mensagem |
| RN-01.3 | Maiúsculas e minúsculas na placa não fazem diferença | — |
| RN-01.4 | A placa é gravada em maiúsculas e sem hífen | — |
| RN-01.5 | Não pode existir mais de um veículo com a mesma placa | 409 — "Já existe um veículo cadastrado com esta placa." |
| RN-01.6 | Placa cadastrada: mostra veículo, cliente e histórico de OS | — |
| RN-01.7 | Placa não cadastrada: leva ao cadastro rápido (placa, marca/modelo, ano, cliente e WhatsApp) | 404 — "Veículo não cadastrado." (com a placa normalizada) |
| RN-01.8 | Marca/modelo e nome do cliente são obrigatórios | 400 — "Informe a marca/modelo." / "Informe o nome do cliente." |
| RN-01.9 | O ano fica entre 1950 e o ano atual + 1 | 400 — "Informe um ano entre 1950 e <ano atual + 1>." |
| RN-01.10 | O WhatsApp tem DDD + número (10 ou 11 dígitos); parênteses, espaços e hífen são aceitos e removidos | 400 — "Informe DDD + número (10 ou 11 dígitos)." |

## US-02 — Abertura da OS e lançamento de itens

| Regra | Descrição | Resposta da API quando violada |
|---|---|---|
| RN-02.1 | Cada OS recebe um número sequencial automático, sem repetição | — |
| RN-02.2 | O km atual é obrigatório e é um número inteiro | 400 — "Informe o km atual." / "O km deve ser um número inteiro, sem pontos (ex.: 45200)." |
| RN-02.3 | O km não pode ser menor que o da última OS do mesmo veículo (inclusive cancelada) | 422 — "O km não pode ser menor que <km> (informado na OS nº <n>)." |
| RN-02.4 | O relato do cliente é obrigatório | 400 — "Informe o relato do cliente." |
| RN-02.5 | Um veículo só pode ter uma OS em andamento (status diferente de Entregue e Cancelada) | 409 — "Este veículo já tem a OS nº <n> em andamento (<status>)…" |
| RN-02.6 | Cada item tem tipo (Serviço ou Peça) e descrição | 400 — "Escolha Serviço ou Peça." / "Informe a descrição." |
| RN-02.7 | A quantidade é um número inteiro maior que zero | 400 — "A quantidade deve ser um número inteiro maior que zero." |
| RN-02.8 | O valor unitário é maior que zero, com no máximo 2 casas decimais | 400 — "O valor deve ser maior que zero, com no máximo 2 casas decimais (ex.: 150,00)." |
| RN-02.9 | Total = soma de (quantidade × valor unitário) − desconto, arredondado ao centavo | — |
| RN-02.10 | O desconto é um percentual de 0% a 10% sobre a soma dos itens | 400 — "O desconto deve ser de 0% a 10%." |
| RN-02.11 | Os valores são exibidos em reais com duas casas decimais | — |
| RN-02.12 | Itens e desconto só podem ser incluídos, alterados ou removidos com a OS Aberta | 422 — "Itens e desconto só podem ser alterados com a OS Aberta." |

## US-03 — Andamento da OS

| Regra | Descrição | Resposta da API quando violada |
|---|---|---|
| RN-03.1 | Fluxo: Aberta → Aguardando aprovação → Em execução → Pronta → Entregue | 422 — "Não é possível passar de "<atual>" para "<novo>"." |
| RN-03.2 | A OS só vai para Aguardando aprovação com ao menos um item | 422 — "Inclua ao menos um item antes de enviar para aprovação." |
| RN-03.3 | Em Aguardando aprovação, o orçamento é aprovado (Em execução) ou devolvido para Aberta | — |
| RN-03.4 | Em Aguardando aprovação, o orçamento é enviado pelo WhatsApp (`https://wa.me/55<DDD+número>?text=<mensagem>`) com número da OS, placa, modelo, itens com valores e total | 422 — "O orçamento só pode ser enviado pelo WhatsApp com a OS em Aguardando aprovação." |
| RN-03.5 | A OS pode ser cancelada em qualquer status antes de Entregue | — |
| RN-03.6 | O motivo do cancelamento é obrigatório | 422 — "Informe o motivo do cancelamento." |
| RN-03.7 | Entregue e Cancelada são status finais | 422 — "A OS nº <n> está <status> e não pode mais ser alterada." |
| RN-03.8 | Toda mudança de status fica no histórico com data/hora (e o motivo, no cancelamento) | — |

## US-04 — Painel da oficina

| Regra | Descrição |
|---|---|
| RN-04.1 | Uma coluna para cada status em andamento (Aberta, Aguardando aprovação, Em execução, Pronta), com a quantidade de OS |
| RN-04.2 | Cada cartão mostra número da OS, placa, modelo, cliente, total e há quanto tempo está no status |
| RN-04.3 | Em cada coluna, as OS mais antigas (pela data de abertura) aparecem primeiro |
| RN-04.4 | OS Entregues e Canceladas saem do quadro e vão para a lista de encerradas (mais recentes primeiro) |
| RN-04.5 | A lista de encerradas tem busca por placa (aceita parte da placa) |
| RN-04.6 | O status pode ser avançado pelo cartão, com as mesmas regras do detalhe (a entrega pede confirmação) |
| RN-04.7 | O cartão mostra "Aprovado pelo cliente" (OS em Execução aprovada pelo link) ou "Recusado pelo cliente" (OS Aberta após recusa) |

## US-05 — Aprovação do orçamento pelo próprio cliente

**Como** cliente da oficina **quero** aprovar ou recusar o orçamento pelo celular, sem precisar ligar **para que** o serviço comece mais rápido e fique registrado o que eu autorizei.

| Regra | Descrição | Resposta da API quando violada |
|---|---|---|
| RN-05.1 | Ao ir para Aguardando aprovação, a OS ganha um link de aprovação novo (`/orcamento/<código>`), incluído na mensagem do WhatsApp | — |
| RN-05.2 | O link vale por 7 dias (configurável em `VALIDADE_LINK_HORAS`) e só enquanto a OS está em Aguardando aprovação | 410 — "Este link venceu. Fale com a oficina para receber um novo." |
| RN-05.3 | Devolver para Aberta ou cancelar a OS invalida o link; reenviar para aprovação gera um link novo e o anterior deixa de valer | 410 — "Este link foi substituído ou cancelado. Fale com a oficina." |
| RN-05.4 | Para aprovar, o cliente informa o nome e confirma que leu e aprova o orçamento; a OS vai para Em execução | 400 — "Informe seu nome." / "Confirme que leu e aprova o orçamento." |
| RN-05.5 | Para recusar, o cliente informa o nome e o motivo; a OS volta para Aberta com o aviso "Recusado pelo cliente" | 400 — "Informe o motivo da recusa." |
| RN-05.6 | O orçamento só pode ser respondido uma vez; abrir o link depois mostra a resposta já dada | 409 — "Este orçamento já foi respondido." |
| RN-05.7 | O atendente continua podendo aprovar manualmente; vale quem responder primeiro | 409 — "Este orçamento já foi respondido." / "A OS foi alterada por outra pessoa. Recarregue a página." |
| RN-05.8 | O histórico registra a origem da aprovação ou recusa (cliente pelo link ou atendente), com o nome informado pelo cliente | — |
| RN-05.9 | A página do link mostra só o primeiro nome do cliente e o telefone mascarado | — |
| RN-05.10 | O link é um código aleatório longo; só o resumo (hash) do código fica gravado | 404 — "Link de orçamento não encontrado." |
| RN-05.11 | A página pública aceita no máximo 20 requisições por minuto por endereço IP (configurável em `LIMITE_TENTATIVAS`) | 429 — "Muitas tentativas. Aguarde um minuto e tente de novo." |

## Regras técnicas (definidas no prompt)

| Regra | Descrição |
|---|---|
| RT-01 | Todas as rotas de veículos e OS exigem token JWT (`Authorization: Bearer <token>`); sem token ou com token inválido → 401. As rotas `/api/publico/*` (link do cliente) não exigem token |
| RT-02 | Login e gestão de usuários estão fora do escopo: existe só o usuário de demonstração `atendente` / `oficina123` |
| RT-03 | O banco é em memória: os dados voltam ao estado inicial sempre que a API reinicia |

## Formato dos erros da API

Todas as respostas de erro têm o mesmo formato. Quando o erro é de um campo, `erros` indica qual:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Informe um ano entre 1950 e 2027.",
  "erros": { "ano": "Informe um ano entre 1950 e 2027." }
}
```

| Código | Quando |
|---|---|
| 400 | Dados fora do formato (validação dos campos) |
| 401 | Token ausente, inválido ou expirado; usuário ou senha inválidos |
| 404 | Veículo, OS, item ou link de orçamento não encontrado |
| 409 | Placa duplicada; veículo já tem OS em andamento; orçamento já respondido; OS alterada por outra pessoa |
| 410 | Link de orçamento vencido, substituído ou cancelado |
| 429 | Muitas tentativas na página pública do orçamento |
| 422 | Regra de negócio violada (km menor, OS sem itens, mudança de status não permitida, alteração fora do status Aberta) |
