export type StatusOS = 'Aberta' | 'Aguardando aprovação' | 'Em execução' | 'Pronta' | 'Entregue' | 'Cancelada';

export type TipoItem = 'Serviço' | 'Peça';

export interface Veiculo {
  placa: string;
  modelo: string;
  ano: number;
  cliente: string;
  whatsapp: string;
  criadoEm: string;
}

export interface ItemOS {
  id: string;
  tipo: TipoItem;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  subtotal: number;
}

export type Origem = 'atendente' | 'cliente';
export type Decisao = 'Aprovado' | 'Recusado';

export interface RegistroHistorico {
  status: StatusOS;
  em: string;
  obs: string | null;
  origem: Origem;
}

export interface RespostaAprovacao {
  decisao: Decisao;
  origem: Origem;
  nome?: string | null;
  motivo: string | null;
  em: string;
}

/** Link de aprovação do orçamento pelo cliente (US-05) */
export interface Aprovacao {
  situacao: 'pendente' | 'respondido' | 'vencido' | 'invalidado';
  link: string | null;
  criadoEm: string;
  expiraEm: string;
  resposta: RespostaAprovacao | null;
}

/** O que o cliente vê na página do link */
export interface OrcamentoPublico {
  oficina: string;
  numero: number;
  placa: string;
  modelo: string;
  cliente: string;
  telefone: string;
  itens: Omit<ItemOS, 'id'>[];
  desconto: number;
  subtotal: number;
  valorDesconto: number;
  total: number;
  expiraEm: string;
  situacao: 'pendente' | 'respondido';
  resposta: RespostaAprovacao | null;
}

export interface OrdemServico {
  numero: number;
  placa: string;
  veiculo: Pick<Veiculo, 'modelo' | 'ano' | 'cliente' | 'whatsapp'> | null;
  abertura: string;
  km: number;
  relato: string;
  itens: ItemOS[];
  desconto: number;
  subtotal: number;
  valorDesconto: number;
  total: number;
  status: StatusOS;
  statusDesde: string;
  historico: RegistroHistorico[];
  motivoCancelamento: string | null;
  aprovacao: Aprovacao | null;
}

export interface LinkWhatsapp {
  url: string;
  mensagem: string;
  linkAprovacao: string;
}

export interface RespostaLogin {
  accessToken: string;
  tokenType: string;
  expiresIn: string;
  usuario: { login: string; nome: string };
}
