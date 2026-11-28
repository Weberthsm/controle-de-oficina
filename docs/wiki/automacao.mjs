// Situação da automação (Playwright, pasta tests/ do repositório) por User Story.
// casos: camada em que cada TC está automatizado, na ordem dos TCs da US.

export const AUTOMACAO = {
  US02: {
    casos: [
      'API e tela', 'API', 'API e tela', 'API', 'API', 'API e tela', 'API', 'API e tela', 'API',
      'API e tela', 'API e tela', 'API e tela', 'API', 'API e tela', 'API e tela', 'API e tela', 'Tela', 'API',
    ],
    arquivos: [
      ['tests/ordens/api/abertura-os.api.spec.ts', 'API', 12],
      ['tests/ordens/api/itens-os.api.spec.ts', 'API', 24],
      ['tests/ordens/web/abertura-os.web.spec.ts', 'Tela', 4],
      ['tests/ordens/web/itens-os.web.spec.ts', 'Tela', 8],
    ],
  },
};

export const totalAutomatizados = (cod) =>
  AUTOMACAO[cod] ? AUTOMACAO[cod].arquivos.reduce((s, [, , n]) => s + n, 0) : 0;
