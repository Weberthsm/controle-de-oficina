import { expect, test } from '../../support/fixtures';
import { itens, mensagens, orcamentoPadrao } from '../data/ordem.data';

/**
 * US02 — Itens, desconto e total da OS (critérios RN-02.6 a RN-02.12).
 * Cada teste abre a própria OS num veículo novo.
 */
test.describe('US02 — Itens, desconto e total (API)', () => {
  test('deve incluir serviço e peça com subtotal por item e total da OS', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const { numero } = await api.ordens.abrirOS(veiculo.placa);

    await api.ordens.adicionarItem(numero, itens.trocaDePastilhas);
    const resposta = await api.ordens.adicionarItem(numero, itens.pastilhaDeFreio);

    expect(resposta.status()).toBe(201);
    const os = await resposta.json();
    expect(os.itens).toEqual([
      expect.objectContaining({ tipo: 'Serviço', descricao: 'Troca de pastilhas', quantidade: 1, valorUnitario: 150, subtotal: 150 }),
      expect.objectContaining({ tipo: 'Peça', descricao: 'Pastilha de freio', quantidade: 2, valorUnitario: 89.9, subtotal: 179.8 }),
    ]);
    expect(os.subtotal).toBe(orcamentoPadrao.subtotal);
    expect(os.total).toBe(orcamentoPadrao.subtotal);
  });

  test('deve recusar item com tipo, descrição, quantidade e valor inválidos', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const { numero } = await api.ordens.abrirOS(veiculo.placa);

    const resposta = await api.ordens.adicionarItem(numero, { tipo: 'Outro', descricao: '  ', quantidade: 0, valorUnitario: 0 });

    expect(resposta.status()).toBe(400);
    expect((await resposta.json()).erros).toMatchObject({
      tipo: mensagens.tipoInvalido,
      descricao: mensagens.descricaoObrigatoria,
      quantidade: mensagens.quantidadeInvalida,
      valorUnitario: mensagens.valorInvalido,
    });
  });

  for (const quantidade of [0, -1, 1.5, '2']) {
    test(`deve recusar quantidade inválida: ${JSON.stringify(quantidade)}`, async ({ api }) => {
      const veiculo = await api.veiculos.cadastrarNovo();
      const { numero } = await api.ordens.abrirOS(veiculo.placa);

      const resposta = await api.ordens.adicionarItem(numero, { ...itens.trocaDePastilhas, quantidade });

      expect(resposta.status()).toBe(400);
      expect((await resposta.json()).erros.quantidade).toBe(mensagens.quantidadeInvalida);
    });
  }

  for (const valorUnitario of [0, 0.001, '1.500,00']) {
    test(`deve recusar valor unitário inválido: ${JSON.stringify(valorUnitario)}`, async ({ api }) => {
      const veiculo = await api.veiculos.cadastrarNovo();
      const { numero } = await api.ordens.abrirOS(veiculo.placa);

      const resposta = await api.ordens.adicionarItem(numero, { ...itens.trocaDePastilhas, valorUnitario });

      expect(resposta.status()).toBe(400);
      expect((await resposta.json()).erros.valorUnitario).toBe(mensagens.valorInvalido);
    });
  }

  test('deve aceitar o menor valor unitário possível (R$ 0,01)', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const { numero } = await api.ordens.abrirOS(veiculo.placa);

    const resposta = await api.ordens.adicionarItem(numero, { ...itens.trocaDePastilhas, valorUnitario: 0.01 });

    expect(resposta.status()).toBe(201);
    expect((await resposta.json()).total).toBe(0.01);
  });

  test('deve calcular o total com 5% de desconto sobre a soma dos itens', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const { numero } = await api.ordens.abrirOS(veiculo.placa);
    await api.ordens.incluirItens(numero, orcamentoPadrao.itens);

    const resposta = await api.ordens.aplicarDesconto(numero, orcamentoPadrao.desconto);

    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toMatchObject({
      desconto: 5,
      subtotal: orcamentoPadrao.subtotal,
      valorDesconto: orcamentoPadrao.valorDesconto,
      total: orcamentoPadrao.total,
    });
  });

  const arredondamentos = [
    { caso: '10,05 com 10% (meio centavo arredonda para cima)', item: itens.regulagem, desconto: 10, valorDesconto: 1.01, total: 9.04 },
    { caso: '3 × 0,33 com 7,5%', item: itens.arruela, desconto: 7.5, valorDesconto: 0.07, total: 0.92 },
  ];
  for (const { caso, item, desconto, valorDesconto, total } of arredondamentos) {
    test(`deve arredondar o desconto ao centavo: ${caso}`, async ({ api }) => {
      const veiculo = await api.veiculos.cadastrarNovo();
      const { numero } = await api.ordens.abrirOS(veiculo.placa);
      await api.ordens.incluirItens(numero, [item]);

      const os = await (await api.ordens.aplicarDesconto(numero, desconto)).json();

      expect(os.valorDesconto).toBe(valorDesconto);
      expect(os.total).toBe(total);
    });
  }

  for (const desconto of [0, 7.5, 10]) {
    test(`deve aceitar desconto dentro do limite: ${desconto}%`, async ({ api }) => {
      const veiculo = await api.veiculos.cadastrarNovo();
      const { numero } = await api.ordens.abrirOS(veiculo.placa);

      const resposta = await api.ordens.aplicarDesconto(numero, desconto);

      expect(resposta.status()).toBe(200);
      expect((await resposta.json()).desconto).toBe(desconto);
    });
  }

  const descontosRecusados = [
    { valor: 10.01, mensagem: mensagens.descontoForaDoLimite },
    { valor: 15, mensagem: mensagens.descontoForaDoLimite },
    { valor: -1, mensagem: mensagens.descontoForaDoLimite },
    { valor: 'abc', mensagem: mensagens.descontoInvalido },
  ];
  for (const { valor, mensagem } of descontosRecusados) {
    test(`deve recusar desconto fora do limite: ${JSON.stringify(valor)}`, async ({ api }) => {
      const veiculo = await api.veiculos.cadastrarNovo();
      const { numero } = await api.ordens.abrirOS(veiculo.placa);

      const resposta = await api.ordens.aplicarDesconto(numero, valor);

      expect(resposta.status()).toBe(400);
      expect((await resposta.json()).erros.percentual).toBe(mensagem);
    });
  }

  test('deve recalcular o total ao editar um item, sem duplicá-lo', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const { numero } = await api.ordens.abrirOS(veiculo.placa);
    const os = await api.ordens.incluirItens(numero, orcamentoPadrao.itens);
    const peca = os.itens[1];

    const resposta = await api.ordens.atualizarItem(numero, peca.id, { ...itens.pastilhaDeFreio, quantidade: 4, valorUnitario: 90 });

    expect(resposta.status()).toBe(200);
    const atualizada = await resposta.json();
    expect(atualizada.itens).toHaveLength(2);
    expect(atualizada.itens[1]).toMatchObject({ id: peca.id, quantidade: 4, valorUnitario: 90, subtotal: 360 });
    expect(atualizada.total).toBe(510);
  });

  test('deve recalcular o total ao remover um item', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const { numero } = await api.ordens.abrirOS(veiculo.placa);
    const os = await api.ordens.incluirItens(numero, orcamentoPadrao.itens);

    const resposta = await api.ordens.removerItem(numero, os.itens[1].id);

    expect(resposta.status()).toBe(200);
    const atualizada = await resposta.json();
    expect(atualizada.itens).toHaveLength(1);
    expect(atualizada.total).toBe(150);
  });

  test('deve bloquear itens e desconto quando a OS não está Aberta', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const { numero } = await api.ordens.abrirOS(veiculo.placa);
    const os = await api.ordens.incluirItens(numero, orcamentoPadrao.itens);
    await api.ordens.avancar(numero, 'Aguardando aprovação');

    const inclusao = await api.ordens.adicionarItem(numero, itens.regulagem);
    const edicao = await api.ordens.atualizarItem(numero, os.itens[0].id, itens.regulagem);
    const remocao = await api.ordens.removerItem(numero, os.itens[0].id);
    const desconto = await api.ordens.aplicarDesconto(numero, 5);

    for (const resposta of [inclusao, edicao, remocao, desconto]) {
      expect(resposta.status()).toBe(422);
      expect((await resposta.json()).message).toBe(mensagens.soComOsAberta);
    }
    const final = await (await api.ordens.obter(numero)).json();
    expect(final.total).toBe(orcamentoPadrao.subtotal);
  });

  test('deve exigir token para incluir item', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const { numero } = await api.ordens.abrirOS(veiculo.placa);

    const resposta = await api.ordens.adicionarItem(numero, itens.trocaDePastilhas, false);

    expect(resposta.status()).toBe(401);
    const final = await (await api.ordens.obter(numero)).json();
    expect(final.itens).toHaveLength(0);
  });
});
