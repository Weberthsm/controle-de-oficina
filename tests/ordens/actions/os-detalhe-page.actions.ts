import { expect, Page } from '@playwright/test';

/** Tela de detalhe da OS: itens, desconto, totais e ações de status */
export function createOsDetalhePageActions(page: Page) {
  const formItem = page.locator('form', { has: page.getByLabel('Valor unitário (R$)') });
  const tabelaItens = page.locator('table');
  const quadroDeTotais = page.locator('div.ml-auto.max-w-xs');
  const linhaDoTotal = (rotulo: RegExp) =>
    quadroDeTotais.locator('div', { has: page.locator('span', { hasText: rotulo }) });

  return {
    elements: {
      formItem,
      tabelaItens,
      campoDesconto: page.getByLabel('Desconto (%) — de 0 a 10'),
      botaoEnviarParaAprovacao: page.getByRole('button', { name: 'Enviar para aprovação' }),
      avisoSoComOsAberta: page.getByText('Itens e desconto só podem ser alterados com a OS Aberta.'),
      linhaDoItem: (descricao: string) => tabelaItens.getByRole('row', { name: new RegExp(descricao) }),
    },

    async abrirTela(numero: number) {
      await page.goto(`/os/${numero}`);
      await expect(page.getByRole('heading', { name: `OS nº ${numero}` })).toBeVisible();
    },

    async expectStatus(status: string) {
      await expect(page.locator('h1').locator('..').getByText(status, { exact: true })).toBeVisible();
    },

    async preencherItem(item: { tipo: string; descricao: string; quantidade: string; valor: string }) {
      await formItem.getByLabel('Tipo').selectOption(item.tipo);
      await formItem.getByLabel('Descrição').fill(item.descricao);
      await formItem.getByLabel('Quantidade').fill(item.quantidade);
      await formItem.getByLabel('Valor unitário (R$)').fill(item.valor);
    },

    async salvarItem() {
      await formItem.getByRole('button', { name: /Adicionar item|Salvar item/ }).click();
    },

    async editarItem(descricao: string) {
      await tabelaItens.getByRole('row', { name: new RegExp(descricao) }).getByRole('button', { name: 'Editar' }).click();
    },

    async removerItem(descricao: string) {
      await tabelaItens.getByRole('row', { name: new RegExp(descricao) }).getByRole('button', { name: 'Remover' }).click();
    },

    async aplicarDesconto(percentual: string) {
      await page.getByLabel('Desconto (%) — de 0 a 10').fill(percentual);
      await page.getByRole('button', { name: 'Aplicar' }).click();
    },

    async enviarParaAprovacao() {
      await page.getByRole('button', { name: 'Enviar para aprovação' }).click();
    },

    /** Confere as linhas do quadro de totais (valores já formatados, ex.: "R$ 313,31") */
    async expectTotais(totais: { subtotal: string; desconto?: string; total: string }) {
      await expect(linhaDoTotal(/^Subtotal$/)).toContainText(totais.subtotal);
      if (totais.desconto) await expect(linhaDoTotal(/^Desconto \(/)).toContainText(totais.desconto);
      await expect(linhaDoTotal(/^Total$/)).toContainText(totais.total);
    },
  };
}
