import type { AxiosError } from 'axios';

/** Erro devolvido pela API, já normalizado para as telas */
export class ApiErro extends Error {
  constructor(
    message: string,
    public readonly status: number,
    /** Mensagem por campo (ex.: { placa: 'Placa inválida...' }) */
    public readonly erros: Record<string, string> = {},
    public readonly dados: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'ApiErro';
  }
}

interface CorpoErro {
  message?: string | string[];
  erros?: Record<string, string>;
}

const SEM_CONEXAO = 'Não foi possível conectar à API. Verifique se ela está em execução (porta 3000).';

export function normalizarErro(erro: AxiosError<CorpoErro>): ApiErro {
  const resposta = erro.response;
  if (!resposta) return new ApiErro(SEM_CONEXAO, 0);
  const corpo = resposta.data && typeof resposta.data === 'object' ? resposta.data : {};
  if (!corpo.message && resposta.status >= 500) return new ApiErro(SEM_CONEXAO, resposta.status);
  const mensagem = Array.isArray(corpo.message) ? corpo.message.join(' ') : (corpo.message ?? `Erro ${resposta.status}.`);
  return new ApiErro(mensagem, resposta.status, corpo.erros ?? {}, corpo as Record<string, unknown>);
}

export function mensagemDeErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Erro inesperado.';
}

export function errosDeCampo(erro: unknown): Record<string, string> {
  return erro instanceof ApiErro ? erro.erros : {};
}
