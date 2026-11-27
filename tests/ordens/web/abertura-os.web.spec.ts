import { expect, test } from '../../support/fixtures';
import { abertura, itens, mensagens } from '../data/ordem.data';

/**
 * US02 — Abertura da OS pela tela.
 * O veículo de cada teste é cadastrado pela API (placa aleatória); a sessão é colocada direto no navegador.
 */
test.describe('US02 — Abertura da OS (tela)', () => {
  test.beforeEach(async ({ app }) => {
    await app.sessao.entrarComoAtendente();
  });

  test('deve abrir a OS para veículo cadastrado e mostrar o detalhe', async ({ page, app, api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    await app.novaOs.abrirTela();
    await app.novaOs.buscarPlaca(veiculo.placa.toLowerCase());

    await app.novaOs.preencherAbertura({ km: '45200', relato: abertura.relato });
    await app.novaOs.submeterAbertura();

    await expect(page).toHaveURL(/\/os\/\d+$/);
    await app.osDetalhe.expectStatus('Aberta');
    await expect(page.getByText(abertura.relato)).toBeVisible();
    await expect(page.getByText('45.200', { exact: true })).toBeVisible();
    await expect(page.getByText('Nenhum item lançado. Adicione serviços e peças abaixo.')).toBeVisible();
  });

  test('deve exibir os erros de km e relato obrigatórios', async ({ page, app, api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    await app.novaOs.abrirTela();
    await app.novaOs.buscarPlaca(veiculo.placa);

    await app.novaOs.submeterAbertura();

    await expect(page.getByText(mensagens.kmObrigatorio)).toBeVisible();
    await expect(page.getByText(mensagens.relatoObrigatorio)).toBeVisible();
    await expect(page).toHaveURL(/\/nova$/);
  });

  test('deve recusar km menor que o da última OS e indicar o último km', async ({ page, app, api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const anterior = await api.ordens.abrirOS(veiculo.placa, 45200);
    await api.ordens.avancar(anterior.numero, 'Cancelada');
    await app.novaOs.abrirTela();
    await app.novaOs.buscarPlaca(veiculo.placa);

    await expect(page.getByText('Último km registrado: 45.200')).toBeVisible();
    await app.novaOs.preencherAbertura({ km: '45199', relato: 'Retorno' });
    await app.novaOs.submeterAbertura();

    await expect(page.getByText(mensagens.kmMenor('45.200', anterior.numero))).toBeVisible();
    await expect(page).toHaveURL(/\/nova$/);
  });

  test('deve avisar que o veículo já tem OS em andamento e levar até ela', async ({ page, app, api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const emAndamento = await api.ordens.abrirOS(veiculo.placa);
    await api.ordens.incluirItens(emAndamento.numero, [itens.trocaDePastilhas]);
    await app.novaOs.abrirTela();

    await app.novaOs.buscarPlaca(veiculo.placa);

    await expect(app.novaOs.elements.avisoEmAndamento).toContainText(`OS nº ${emAndamento.numero}`);
    await expect(app.novaOs.elements.botaoAbrir).toHaveCount(0);
    await page.getByRole('link', { name: `Abrir OS nº ${emAndamento.numero}` }).click();
    await expect(page.getByRole('heading', { name: `OS nº ${emAndamento.numero}` })).toBeVisible();
  });
});
