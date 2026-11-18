Objetivo:
Crie uma aplicação Web de controle para oficinas mecânicas

Contexto:
Essa aplicação Web deverá permitir ao atendente da oficina registrar as Ordens de Serviço (OS) dos veículos atendidos e acompanhar cada OS desde a chegada do veículo até a entrega ao cliente.

1. Cliente e veículo pela placa
- A placa é a porta de entrada: ao digitar a placa, o sistema mostra o veículo, o cliente dono e o histórico de OS daquele veículo
- Se a placa não estiver cadastrada, abre um cadastro rápido com: placa, marca/modelo, ano, nome do cliente e WhatsApp
- A placa deve ser aceita no formato antigo (ABC1234 ou ABC-1234) e no formato Mercosul (ABC1D23), sem diferenciar maiúsculas de minúsculas, e sempre gravada em maiúsculas e sem hífen
- Não pode existir duas vezes a mesma placa cadastrada
- O ano do veículo deve estar entre 1950 e o ano atual + 1
- O WhatsApp deve ter DDD + número (10 ou 11 dígitos)

2. Abertura da OS e lançamento de itens
- A OS é composta por: número sequencial gerado automaticamente, placa, data/hora de abertura, km atual, relato do cliente, itens, desconto e status
- O km é obrigatório e não pode ser menor que o km informado na última OS do mesmo veículo
- O relato do cliente é obrigatório
- Um veículo só pode ter uma OS em andamento por vez (qualquer status diferente de Entregue ou Cancelada)
- Cada item tem: tipo (Serviço ou Peça), descrição, quantidade (número inteiro maior que zero) e valor unitário (maior que zero)
- Total da OS = soma de (quantidade × valor unitário) de todos os itens, menos o desconto
- O desconto é um percentual de 0% a 10% sobre a soma dos itens
- Valores são exibidos em reais (R$) com duas casas decimais
- Itens e desconto só podem ser incluídos, alterados ou removidos enquanto a OS estiver com status Aberta

3. Andamento da OS
- A OS segue os status: Aberta → Aguardando aprovação → Em execução → Pronta → Entregue
- A OS só pode avançar para "Aguardando aprovação" se tiver ao menos um item
- Em "Aguardando aprovação", o atendente pode marcar o orçamento como aprovado (vai para Em execução) ou devolvê-lo para Aberta para ajustar os itens
- Em "Aguardando aprovação", um botão "Enviar pelo WhatsApp" abre o link `https://wa.me/55<DDD+número>?text=<mensagem>`, com a mensagem codificada para URL e contendo: número da OS, placa, modelo, lista de itens com valores e o total
- Uma OS pode ser cancelada em qualquer status antes de Entregue, e o motivo do cancelamento é obrigatório
- Entregue e Cancelada são status finais: a OS não pode mais ser alterada
- Toda mudança de status fica registrada no histórico da OS com data/hora

4. Painel da oficina
- Ao entrar na aplicação, o usuário vê um quadro com uma coluna para cada status em andamento: Aberta, Aguardando aprovação, Em execução e Pronta, com a quantidade de OS em cada coluna
- Cada cartão mostra: número da OS, placa, modelo, nome do cliente, total e há quanto tempo a OS está naquele status
- Dentro de cada coluna, as OS mais antigas aparecem primeiro
- As OS Entregues e Canceladas saem do quadro e ficam em uma lista separada, com busca por placa
- O usuário pode avançar o status direto pelo cartão, sem precisar abrir a OS

5. Aprovação do orçamento pelo próprio cliente (link)
- Ao ir para "Aguardando aprovação", a OS ganha um link de aprovação novo, enviado junto com a mensagem do WhatsApp; o atendente também pode copiar o link
- O link abre uma página pública, sem login, pensada para celular, com: número da OS, modelo, placa, itens com valores, subtotal, desconto, total e validade do link
- O link vale por 7 dias e só enquanto a OS estiver em "Aguardando aprovação"
- Devolver a OS para Aberta ou cancelá-la invalida o link; ao reenviar para aprovação, sai um link novo (o cliente nunca aprova um orçamento desatualizado)
- Para aprovar, o cliente informa o nome e confirma "Li e aprovo o orçamento"; a OS vai para Em execução
- Para recusar, o cliente informa o nome e o motivo; a OS volta para Aberta com o aviso "Recusado pelo cliente" e o motivo
- O orçamento só pode ser respondido uma vez; abrir o link depois mostra a resposta já dada
- O atendente continua podendo aprovar manualmente; vale quem responder primeiro
- O histórico registra se a aprovação ou recusa veio do cliente pelo link ou do atendente
- A página do link mostra só o primeiro nome do cliente e o telefone mascarado
- O link é um código longo e impossível de adivinhar; a página pública limita o número de tentativas por minuto
- No painel, o cartão mostra "Aprovado pelo cliente" ou "Recusado pelo cliente" quando for o caso

Fora do escopo (não implementar): login e usuários, estoque, caixa e financeiro, notas fiscais, fotos e checklist, várias lojas, relatórios, aprovação item a item e venda avulsa (balcão).

Regras:

- Stack web:

Framework	Vue 3 (Composition API, <script setup>)
Build	Vite
Linguagem	TypeScript
Estilo	Tailwind CSS
Rotas	Vue Router
Estado	Pinia
HTTP	Axios (com interceptors)



- Stack API:

Framework	NestJS 
Linguagem	TypeScript
Banco    	Em memória, estilo mongodb-memory-server.
Autenticação	JWT (via middleware)
Documentação	Swagger / OpenAPI 3
Validação	class-validator

 Organização modular por domínio — cada módulo isola controller, service e DTOs, favorecendo escalabilidade e testabilidade.


- Você deverá usar o esquema de cores escuro com tons de laranja
Es- sa aplicação deve funcionar tanto para quem usa computador de mesa quanto para quem usa um dispositivo mobile.

- Criar um arquivo README com: O que é esta aplicação, Como instalar, Como executar, Quais dados de teste estão incluídos, apontar arquivo onde estão as regras de negócio, Quais são as URLs importantes para acessar a aplicação.

- Não crie testes automatizados
