import { Page } from '@playwright/test';
import { CHAVE_SESSAO } from '../data/credenciais.data';

/**
 * Coloca a sessão do atendente no navegador antes de abrir a página,
 * para os testes de tela não dependerem do login pela interface.
 */
export function createSessaoPageActions(page: Page, token: string) {
  return {
    async entrarComoAtendente() {
      await page.addInitScript(
        ({ chave, sessao }) => window.localStorage.setItem(chave, JSON.stringify(sessao)),
        { chave: CHAVE_SESSAO, sessao: { token, nome: 'Atendente da oficina' } },
      );
    },
  };
}
