/** Itens do orçamento usados nos testes da US02 */
export const itens = {
  trocaDePastilhas: { tipo: 'Serviço', descricao: 'Troca de pastilhas', quantidade: 1, valorUnitario: 150 },
  pastilhaDeFreio: { tipo: 'Peça', descricao: 'Pastilha de freio', quantidade: 2, valorUnitario: 89.9 },
  regulagem: { tipo: 'Serviço', descricao: 'Regulagem', quantidade: 1, valorUnitario: 10.05 },
  arruela: { tipo: 'Peça', descricao: 'Arruela', quantidade: 3, valorUnitario: 0.33 },
  retifica: { tipo: 'Serviço', descricao: 'Retífica do motor', quantidade: 1, valorUnitario: 1234.56 },
};

export type ItemOS = (typeof itens)[keyof typeof itens];

/** 1 × 150,00 + 2 × 89,90 = 329,80; com 5% de desconto: 16,49 de desconto e total 313,31 */
export const orcamentoPadrao = {
  itens: [itens.trocaDePastilhas, itens.pastilhaDeFreio],
  subtotal: 329.8,
  desconto: 5,
  valorDesconto: 16.49,
  total: 313.31,
};

export const abertura = {
  km: 45200,
  relato: 'Barulho no freio ao frear',
};

/** Mensagens da API (api/src/common/regras-negocio.ts) */
export const mensagens = {
  kmObrigatorio: 'Informe o km atual.',
  kmFormato: 'O km deve ser um número inteiro, sem pontos (ex.: 45200).',
  kmMenor: (km: string, numero: number) => `O km não pode ser menor que ${km} (informado na OS nº ${numero}).`,
  relatoObrigatorio: 'Informe o relato do cliente.',
  veiculoNaoCadastrado: 'Veículo não cadastrado.',
  osEmAndamento: (numero: number) => `Este veículo já tem a OS nº ${numero} em andamento`,
  tipoInvalido: 'Escolha Serviço ou Peça.',
  descricaoObrigatoria: 'Informe a descrição.',
  quantidadeInvalida: 'A quantidade deve ser um número inteiro maior que zero.',
  valorInvalido: 'O valor deve ser maior que zero, com no máximo 2 casas decimais (ex.: 150,00).',
  descontoForaDoLimite: 'O desconto deve ser de 0% a 10%.',
  descontoInvalido: 'Informe um percentual válido (ex.: 5 ou 7,5).',
  soComOsAberta: 'Itens e desconto só podem ser alterados com a OS Aberta.',
};
