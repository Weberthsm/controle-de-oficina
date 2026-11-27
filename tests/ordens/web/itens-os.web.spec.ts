import { expect, test } from '../../support/fixtures';
import { itens, mensagens, orcamentoPadrao } from '../data/ordem.data';

/**
 * US02 — Itens, desconto e total pela tela.
 * Cada teste abre a própria OS pela API num veículo novo e entra direto no detalhe dela.
 */
test.describe('US02 — Itens, desconto e total (tela)', () => {
  let numero: number;

  test.beforeEach(async ({ app, api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    numero = (await api.ordens.abrirOS(veiculo.placa)).numero;
    await app.sessao.entrarComoAtendente();
  });

  test('deve incluir serviço e peça e exibir subtotais e total', async ({ page, app }) => {
    await app.osDetalhe.abrirTela(numero);

    await app.osDetalhe.preencherItem({ tipo: 'Serviço', descricao: 'Troca de pastilhas', quantidade: '1', valor: '150' });
    await app.osDetalhe.salvarItem();
    await app.osDetalhe.preencherItem({ tipo: 'Peça', descricao: 'Pastilha de freio', quantidade: '2', valor: '89,90' });
    await app.osDetalhe.salvarItem();

    await expect(app.osDetalhe.elements.linhaDoItem('Troca de pastilhas')).toContainText('R$ 150,00');
    await expect(app.osDetalhe.elements.linhaDoItem('Pastilha de freio')).toContainText('R$ 179,80');
    await expect(page.getByText('Itens (2)')).toBeVisible();
    await app.osDetalhe.expectTotais({ subtotal: 'R$ 329,80', desconto: 'R$ 0,00', total: 'R$ 329,80' });
  });

  test('deve aplicar 5% de desconto e exibir o total de R$ 313,31', async ({ api, app }) => {
    await api.ordens.incluirItens(numero, orcamentoPadrao.itens);
    await app.osDetalhe.abrirTela(numero);

    await app.osDetalhe.aplicarDesconto('5');

    await app.osDetalhe.expectTotais({ subtotal: 'R$ 329,80', desconto: 'R$ 16,49', total: 'R$ 313,31' });
  });

  test('deve recusar desconto acima de 10% e manter o total', async ({ page, api, app }) => {
    await api.ordens.incluirItens(numero, orcamentoPadrao.itens);
    await app.osDetalhe.abrirTela(numero);

    await app.osDetalhe.aplicarDesconto('15');

    await expect(page.getByText(mensagens.descontoForaDoLimite)).toBeVisible();
    await app.osDetalhe.expectTotais({ subtotal: 'R$ 329,80', total: 'R$ 329,80' });
  });

  test('deve exibir os erros de quantidade e valor inválidos sem incluir o item', async ({ page, app }) => {
    await app.osDetalhe.abrirTela(numero);

    await app.osDetalhe.preencherItem({ tipo: 'Peça', descricao: 'Bieleta', quantidade: '0', valor: '1.500,00' });
    await app.osDetalhe.salvarItem();

    await expect(page.getByText(mensagens.quantidadeInvalida)).toBeVisible();
    await expect(page.getByText(mensagens.valorInvalido)).toBeVisible();
    await expect(page.getByText('Itens (0)')).toBeVisible();
  });

  test('deve editar um item sem duplicá-lo e recalcular o total', async ({ page, api, app }) => {
    await api.ordens.incluirItens(numero, orcamentoPadrao.itens);
    await app.osDetalhe.abrirTela(numero);

    await app.osDetalhe.editarItem('Pastilha de freio');
    await app.osDetalhe.preencherItem({ tipo: 'Peça', descricao: 'Pastilha de freio', quantidade: '4', valor: '90' });
    await app.osDetalhe.salvarItem();

    await expect(page.getByText('Itens (2)')).toBeVisible();
    await expect(app.osDetalhe.elements.linhaDoItem('Pastilha de freio')).toContainText('R$ 360,00');
    await app.osDetalhe.expectTotais({ subtotal: 'R$ 510,00', total: 'R$ 510,00' });
  });

  test('deve remover um item e recalcular o total', async ({ page, api, app }) => {
    await api.ordens.incluirItens(numero, orcamentoPadrao.itens);
    await app.osDetalhe.abrirTela(numero);

    await app.osDetalhe.removerItem('Pastilha de freio');

    await expect(page.getByText('Itens (1)')).toBeVisible();
    await expect(app.osDetalhe.elements.linhaDoItem('Pastilha de freio')).toHaveCount(0);
    await app.osDetalhe.expectTotais({ subtotal: 'R$ 150,00', total: 'R$ 150,00' });
  });

  test('deve esconder a edição de itens e o desconto depois de enviar para aprovação', async ({ api, app }) => {
    await api.ordens.incluirItens(numero, orcamentoPadrao.itens);
    await app.osDetalhe.abrirTela(numero);

    await app.osDetalhe.enviarParaAprovacao();

    await app.osDetalhe.expectStatus('Aguardando aprovação');
    await expect(app.osDetalhe.elements.avisoSoComOsAberta).toBeVisible();
    await expect(app.osDetalhe.elements.formItem).toHaveCount(0);
    await expect(app.osDetalhe.elements.campoDesconto).toHaveCount(0);
    await expect(app.osDetalhe.elements.linhaDoItem('Troca de pastilhas').getByRole('button', { name: 'Editar' })).toHaveCount(0);
  });

  test('deve exibir valores em reais com separador de milhar', async ({ api, app }) => {
    await api.ordens.incluirItens(numero, [itens.retifica]);
    await app.osDetalhe.abrirTela(numero);

    await expect(app.osDetalhe.elements.linhaDoItem('Retífica do motor')).toContainText('R$ 1.234,56');
    await app.osDetalhe.expectTotais({ subtotal: 'R$ 1.234,56', total: 'R$ 1.234,56' });
  });
});
