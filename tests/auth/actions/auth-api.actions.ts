import { APIRequestContext, expect } from '@playwright/test';
import { atendente } from '../data/credenciais.data';

export function createAuthApiActions(request: APIRequestContext) {
  return {
    async login(usuario: unknown, senha: unknown) {
      return request.post('/api/auth/login', { data: { usuario, senha } });
    },

    /** Faz login com o usuário de demonstração e devolve o token JWT */
    async obterToken(): Promise<string> {
      const resposta = await request.post('/api/auth/login', { data: atendente });
      expect(resposta.status(), 'login do usuário de demonstração').toBe(200);
      const corpo = await resposta.json();
      return corpo.accessToken as string;
    },
  };
}
