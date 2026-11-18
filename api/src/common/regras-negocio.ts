/**
 * Regras de negócio do Controle de Oficina.
 *
 * Este arquivo é a fonte única das regras usadas pela API: formatos aceitos,
 * limites, mudanças de status permitidas, cálculo do total e mensagens.
 * A descrição em linguagem de negócio está em docs/REGRAS-DE-NEGOCIO.md.
 */

/* ---------------------------------------------------------------
 * Status da OS (RN-03.1)
 * ------------------------------------------------------------- */
export const STATUS = {
  ABERTA: 'Aberta',
  AGUARDANDO: 'Aguardando aprovação',
  EXECUCAO: 'Em execução',
  PRONTA: 'Pronta',
  ENTREGUE: 'Entregue',
  CANCELADA: 'Cancelada',
} as const;

export type StatusOS = (typeof STATUS)[keyof typeof STATUS];

export const TODOS_STATUS = Object.values(STATUS) as StatusOS[];

/** RN-02.5 — status considerados "em andamento" */
export const STATUS_EM_ANDAMENTO: StatusOS[] = [STATUS.ABERTA, STATUS.AGUARDANDO, STATUS.EXECUCAO, STATUS.PRONTA];

/** RN-03.7 — status finais: a OS não pode mais ser alterada */
export const STATUS_FINAIS: StatusOS[] = [STATUS.ENTREGUE, STATUS.CANCELADA];

/** RN-03.1, RN-03.3, RN-03.5 — mudanças de status permitidas a partir de cada status */
export const TRANSICOES: Record<StatusOS, StatusOS[]> = {
  [STATUS.ABERTA]: [STATUS.AGUARDANDO, STATUS.CANCELADA],
  [STATUS.AGUARDANDO]: [STATUS.EXECUCAO, STATUS.ABERTA, STATUS.CANCELADA],
  [STATUS.EXECUCAO]: [STATUS.PRONTA, STATUS.CANCELADA],
  [STATUS.PRONTA]: [STATUS.ENTREGUE, STATUS.CANCELADA],
  [STATUS.ENTREGUE]: [],
  [STATUS.CANCELADA]: [],
};

/* ---------------------------------------------------------------
 * Itens e valores (RN-02.6 a RN-02.11)
 * ------------------------------------------------------------- */
export const TIPOS_ITEM = ['Serviço', 'Peça'] as const;
export type TipoItem = (typeof TIPOS_ITEM)[number];

export const DESCONTO_MAXIMO = 10;
export const ANO_MINIMO = 1950;

/** RN-01.9 — o ano máximo é sempre o ano seguinte ao atual */
export function anoMaximo(): number {
  return new Date().getFullYear() + 1;
}

/* ---------------------------------------------------------------
 * Mensagens exibidas ao usuário
 * ------------------------------------------------------------- */
export const MENSAGENS = {
  PLACA_INVALIDA: 'Placa inválida. Use o formato ABC1234, ABC-1234 ou ABC1D23.',
  PLACA_DUPLICADA: 'Já existe um veículo cadastrado com esta placa.',
  VEICULO_NAO_CADASTRADO: 'Veículo não cadastrado.',
  MODELO_OBRIGATORIO: 'Informe a marca/modelo.',
  CLIENTE_OBRIGATORIO: 'Informe o nome do cliente.',
  ANO_INVALIDO: () => `Informe um ano entre ${ANO_MINIMO} e ${anoMaximo()}.`,
  WHATSAPP_INVALIDO: 'Informe DDD + número (10 ou 11 dígitos).',
  KM_OBRIGATORIO: 'Informe o km atual.',
  KM_FORMATO: 'O km deve ser um número inteiro, sem pontos (ex.: 45200).',
  KM_MENOR: (km: number, numero: number) =>
    `O km não pode ser menor que ${km.toLocaleString('pt-BR')} (informado na OS nº ${numero}).`,
  RELATO_OBRIGATORIO: 'Informe o relato do cliente.',
  OS_EM_ANDAMENTO: (numero: number, status: string) =>
    `Este veículo já tem a OS nº ${numero} em andamento (${status}). Só é possível abrir uma nova OS depois que ela for entregue ou cancelada.`,
  OS_NAO_ENCONTRADA: (numero: number) => `OS nº ${numero} não encontrada.`,
  NUMERO_OS_INVALIDO: 'Número da OS inválido.',
  TIPO_ITEM_INVALIDO: 'Escolha Serviço ou Peça.',
  DESCRICAO_OBRIGATORIA: 'Informe a descrição.',
  QUANTIDADE_INVALIDA: 'A quantidade deve ser um número inteiro maior que zero.',
  VALOR_INVALIDO: 'O valor deve ser maior que zero, com no máximo 2 casas decimais (ex.: 150,00).',
  ITEM_NAO_ENCONTRADO: 'Item não encontrado nesta OS.',
  DESCONTO_INVALIDO: 'Informe um percentual válido (ex.: 5 ou 7,5).',
  DESCONTO_FORA_DO_LIMITE: `O desconto deve ser de 0% a ${DESCONTO_MAXIMO}%.`,
  SO_COM_OS_ABERTA: 'Itens e desconto só podem ser alterados com a OS Aberta.',
  SEM_ITENS: 'Inclua ao menos um item antes de enviar para aprovação.',
  MOTIVO_OBRIGATORIO: 'Informe o motivo do cancelamento.',
  STATUS_INVALIDO: 'Status inválido.',
  OS_FINALIZADA: (numero: number, status: string) =>
    `A OS nº ${numero} está ${status} e não pode mais ser alterada.`,
  TRANSICAO_INVALIDA: (de: string, para: string) => `Não é possível passar de "${de}" para "${para}".`,
  WHATSAPP_SO_AGUARDANDO: 'O orçamento só pode ser enviado pelo WhatsApp com a OS em Aguardando aprovação.',
  OS_ALTERADA: 'A OS foi alterada por outra pessoa. Recarregue a página.',
  LINK_NAO_ENCONTRADO: 'Link de orçamento não encontrado.',
  LINK_VENCIDO: 'Este link venceu. Fale com a oficina para receber um novo.',
  LINK_INVALIDADO: 'Este link foi substituído ou cancelado. Fale com a oficina.',
  ORCAMENTO_JA_RESPONDIDO: 'Este orçamento já foi respondido.',
  NOME_OBRIGATORIO: 'Informe seu nome.',
  ACEITE_OBRIGATORIO: 'Confirme que leu e aprova o orçamento.',
  MOTIVO_RECUSA_OBRIGATORIO: 'Informe o motivo da recusa.',
  MUITAS_TENTATIVAS: 'Muitas tentativas. Aguarde um minuto e tente de novo.',
};

/* ---------------------------------------------------------------
 * Aprovação pelo cliente (US-05)
 * ------------------------------------------------------------- */

/** RN-05.2 — validade do link (padrão: 7 dias) */
export function validadeLinkHoras(): number {
  const horas = Number(process.env.VALIDADE_LINK_HORAS);
  return Number.isFinite(horas) && horas > 0 ? horas : 7 * 24;
}

/** RN-05.11 — requisições por minuto, por IP, na página pública */
export function limiteTentativasPorMinuto(): number {
  const limite = Number(process.env.LIMITE_TENTATIVAS);
  return Number.isInteger(limite) && limite > 0 ? limite : 20;
}

export const DECISOES = ['Aprovado', 'Recusado'] as const;
export type Decisao = (typeof DECISOES)[number];

export const ORIGENS = ['atendente', 'cliente'] as const;
export type Origem = (typeof ORIGENS)[number];

/** RN-05.9 — "Ana Souza" → "Ana" */
export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? '';
}

/** RN-05.9 — "11987654321" → "(11) *****-4321" */
export function mascararTelefone(digitos: string): string {
  const ddd = digitos.slice(0, 2);
  const meio = '*'.repeat(digitos.length - 6);
  return `(${ddd}) ${meio}-${digitos.slice(-4)}`;
}

/* ---------------------------------------------------------------
 * Placa (RN-01.1 a RN-01.4)
 * ------------------------------------------------------------- */

/** Placa antiga (ABC1234 ou ABC-1234) ou Mercosul (ABC1D23), sem diferenciar maiúsculas */
export function placaValida(valor: unknown): boolean {
  if (typeof valor !== 'string') return false;
  const placa = valor.trim().toUpperCase();
  return /^[A-Z]{3}-?[0-9]{4}$/.test(placa) || /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(placa);
}

/** A placa é sempre gravada em maiúsculas e sem hífen */
export function normalizarPlaca(valor: string): string {
  return valor.trim().toUpperCase().replace(/-/g, '');
}

/* ---------------------------------------------------------------
 * Cadastro do veículo (RN-01.9, RN-01.10)
 * ------------------------------------------------------------- */
export function anoValido(valor: unknown): boolean {
  return Number.isInteger(valor) && (valor as number) >= ANO_MINIMO && (valor as number) <= anoMaximo();
}

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

/** DDD + número com 10 ou 11 dígitos; aceita parênteses, espaços e hífen como formatação */
export function whatsappValido(valor: unknown): boolean {
  if (typeof valor !== 'string' || /[^\d\s()-]/.test(valor)) return false;
  const digitos = somenteDigitos(valor);
  return digitos.length === 10 || digitos.length === 11;
}

/* ---------------------------------------------------------------
 * Valores e total da OS (RN-02.9, RN-02.10)
 * Os valores são guardados em centavos para evitar erro de arredondamento.
 * ------------------------------------------------------------- */
export function paraCentavos(reais: number): number {
  return Math.round(reais * 100);
}

export function centavosParaReais(centavos: number): number {
  return Math.round(centavos) / 100;
}

export interface TotaisOS {
  subtotal: number;
  desconto: number;
  total: number;
}

/** Total = soma de (quantidade × valor unitário) − desconto percentual sobre a soma */
export function calcularTotais(
  itens: { quantidade: number; valorCentavos: number }[],
  descontoPercentual: number,
): TotaisOS {
  const subtotal = itens.reduce((soma, item) => soma + item.quantidade * item.valorCentavos, 0);
  const desconto = Math.round((subtotal * (descontoPercentual || 0)) / 100);
  return { subtotal, desconto, total: subtotal - desconto };
}
