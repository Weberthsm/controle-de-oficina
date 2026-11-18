import type { ItemOS, LinkWhatsapp, OrcamentoPublico, OrdemServico, RespostaLogin, StatusOS, Veiculo } from '@/types';
import { http } from './http';

export const authApi = {
  login: (usuario: string, senha: string) =>
    http.post<RespostaLogin>('/auth/login', { usuario, senha }).then((r) => r.data),
};

export const veiculosApi = {
  /** A placa é enviada como digitada: a API valida o formato e normaliza */
  obter: (placa: string) => http.get<Veiculo>(`/veiculos/${encodeURIComponent(placa)}`).then((r) => r.data),
  cadastrar: (dados: Record<string, unknown>) => http.post<Veiculo>('/veiculos', dados).then((r) => r.data),
};

export interface FiltroOrdens {
  situacao?: 'andamento' | 'encerradas' | 'todas';
  placa?: string;
  buscaPlaca?: string;
}

type DadosItem = Pick<ItemOS, 'tipo' | 'descricao'> & { quantidade: unknown; valorUnitario: unknown };

export const ordensApi = {
  listar: (filtro: FiltroOrdens) => http.get<OrdemServico[]>('/ordens', { params: filtro }).then((r) => r.data),
  obter: (numero: number) => http.get<OrdemServico>(`/ordens/${numero}`).then((r) => r.data),
  abrir: (dados: { placa: string; km: unknown; relato: string }) =>
    http.post<OrdemServico>('/ordens', dados).then((r) => r.data),
  adicionarItem: (numero: number, item: DadosItem) =>
    http.post<OrdemServico>(`/ordens/${numero}/itens`, item).then((r) => r.data),
  atualizarItem: (numero: number, itemId: string, item: DadosItem) =>
    http.put<OrdemServico>(`/ordens/${numero}/itens/${itemId}`, item).then((r) => r.data),
  removerItem: (numero: number, itemId: string) =>
    http.delete<OrdemServico>(`/ordens/${numero}/itens/${itemId}`).then((r) => r.data),
  aplicarDesconto: (numero: number, percentual: unknown) =>
    http.patch<OrdemServico>(`/ordens/${numero}/desconto`, { percentual }).then((r) => r.data),
  mudarStatus: (numero: number, status: StatusOS, motivo?: string) =>
    http.patch<OrdemServico>(`/ordens/${numero}/status`, { status, motivo }).then((r) => r.data),
  whatsapp: (numero: number) => http.get<LinkWhatsapp>(`/ordens/${numero}/whatsapp`).then((r) => r.data),
};

/** Página do cliente (sem login) — US-05 */
export const publicoApi = {
  obter: (codigo: string) =>
    http.get<OrcamentoPublico>(`/publico/orcamentos/${encodeURIComponent(codigo)}`).then((r) => r.data),
  aprovar: (codigo: string, nome: string, aceite: boolean) =>
    http
      .post<OrcamentoPublico>(`/publico/orcamentos/${encodeURIComponent(codigo)}/aprovar`, { nome, aceite })
      .then((r) => r.data),
  recusar: (codigo: string, nome: string, motivo: string) =>
    http
      .post<OrcamentoPublico>(`/publico/orcamentos/${encodeURIComponent(codigo)}/recusar`, { nome, motivo })
      .then((r) => r.data),
};
