import axios, { AxiosError } from 'axios';
import { normalizarErro } from './erros';

/**
 * Cliente HTTP da aplicação.
 * - request: envia o token JWT no cabeçalho Authorization
 * - response: converte erros no formato ApiErro e trata sessão expirada (401)
 *
 * O token e a ação de "sessão expirada" são informados em main.ts, para não
 * criar dependência circular entre o cliente HTTP, o store e o router.
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 15000,
});

let obterToken: () => string | null = () => null;
let aoSessaoExpirar: () => void = () => {};

export function configurarAutenticacao(opcoes: { token: () => string | null; aoExpirar: () => void }) {
  obterToken = opcoes.token;
  aoSessaoExpirar = opcoes.aoExpirar;
}

http.interceptors.request.use((config) => {
  const token = obterToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (resposta) => resposta,
  (erro: AxiosError) => {
    const ehLogin = erro.config?.url?.includes('/auth/login');
    if (erro.response?.status === 401 && !ehLogin) aoSessaoExpirar();
    return Promise.reject(normalizarErro(erro as AxiosError<never>));
  },
);
