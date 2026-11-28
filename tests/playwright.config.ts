import { defineConfig, devices } from '@playwright/test';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';
const WEB_URL = process.env.WEB_URL ?? 'http://localhost:5173';

/**
 * Duas camadas no mesmo projeto:
 * - api: specs *.api.spec.ts, chamadas HTTP direto na API NestJS
 * - web: specs *.web.spec.ts, navegador no front-end Vue (as chamadas de
 *   preparação de massa passam pelo proxy /api do Vite)
 *
 * Cada teste cria a própria massa (veículo com placa aleatória e OS nova),
 * então os testes são independentes e rodam em paralelo.
 */
export default defineConfig({
  timeout: 60_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  // No GitHub Actions, o reporter "github" marca as falhas direto no pull request
  reporter: process.env.CI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 5_000,
    navigationTimeout: 10_000,
  },
  projects: [
    {
      name: 'api',
      testMatch: /.*\.api\.spec\.ts/,
      use: { baseURL: API_URL },
    },
    {
      name: 'web',
      testMatch: /.*\.web\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: WEB_URL },
    },
  ],
  // Sobe API e front se ainda não estiverem rodando (reaproveita os que já estão no ar)
  webServer: [
    {
      command: 'npm run start --prefix ../api',
      url: `${API_URL}/api/health`,
      reuseExistingServer: true,
      timeout: 180_000,
      env: { LIMITE_TENTATIVAS: '500' },
    },
    {
      command: 'npm run dev --prefix ../web',
      url: WEB_URL,
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
