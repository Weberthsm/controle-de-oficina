import { expect, Page } from '@playwright/test';

/** Tela "Nova OS": busca pela placa e abertura da OS */
export function createNovaOsPageActions(page: Page) {
  const campoPlaca = page.getByLabel('Placa do veículo');
  const campoKm = page.getByLabel('Km atual');
  const campoRelato = page.getByLabel('Relato do cliente');

  return {
    elements: {
      campoPlaca,
      campoKm,
      campoRelato,
      botaoAbrir: page.getByRole('button', { name: 'Abrir OS' }),
      avisoEmAndamento: page.getByText(/Este veículo já tem a OS nº \d+ em andamento/),
    },

    async abrirTela() {
      await page.goto('/nova');
      await expect(page.getByRole('heading', { name: 'Nova OS' })).toBeVisible();
    },

    async buscarPlaca(placa: string) {
      await campoPlaca.fill(placa);
      await page.getByRole('button', { name: 'Buscar' }).click();
    },

    async preencherAbertura(dados: { km: string; relato: string }) {
      await campoKm.fill(dados.km);
      await campoRelato.fill(dados.relato);
    },

    async submeterAbertura() {
      await page.getByRole('button', { name: 'Abrir OS' }).click();
    },
  };
}
