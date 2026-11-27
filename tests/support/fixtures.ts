import { test as base } from '@playwright/test';
import { createAuthApiActions } from '../auth/actions/auth-api.actions';
import { createSessaoPageActions } from '../auth/actions/sessao-page.actions';
import { createNovaOsPageActions } from '../ordens/actions/nova-os-page.actions';
import { createOrdensApiActions } from '../ordens/actions/ordens-api.actions';
import { createOsDetalhePageActions } from '../ordens/actions/os-detalhe-page.actions';
import { createVeiculosApiActions } from '../veiculos/actions/veiculos-api.actions';

type Api = {
  auth: ReturnType<typeof createAuthApiActions>;
  veiculos: ReturnType<typeof createVeiculosApiActions>;
  ordens: ReturnType<typeof createOrdensApiActions>;
};

type App = {
  sessao: ReturnType<typeof createSessaoPageActions>;
  novaOs: ReturnType<typeof createNovaOsPageActions>;
  osDetalhe: ReturnType<typeof createOsDetalhePageActions>;
};

/**
 * - token: JWT do usuário de demonstração, obtido a cada teste
 * - api: actions de API já autenticadas (também usadas para preparar massa nos testes de tela)
 * - app: actions de tela
 */
export const test = base.extend<{ token: string; api: Api; app: App }>({
  token: async ({ request }, use) => {
    await use(await createAuthApiActions(request).obterToken());
  },

  api: async ({ request, token }, use) => {
    await use({
      auth: createAuthApiActions(request),
      veiculos: createVeiculosApiActions(request, token),
      ordens: createOrdensApiActions(request, token),
    });
  },

  app: async ({ page, token }, use) => {
    await use({
      sessao: createSessaoPageActions(page, token),
      novaOs: createNovaOsPageActions(page),
      osDetalhe: createOsDetalhePageActions(page),
    });
  },
});

export { expect } from '@playwright/test';
