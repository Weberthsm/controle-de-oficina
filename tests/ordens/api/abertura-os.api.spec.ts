import { expect, test } from '../../support/fixtures';
import { abertura, itens, mensagens } from '../data/ordem.data';

/**
 * US02 — Abertura da OS (critérios RN-02.1 a RN-02.5).
 * Cada teste cadastra o próprio veículo (placa aleatória): nenhum depende de outro nem dos dados de teste.
 */
test.describe('US02 — Abertura da OS (API)', () => {
  test('deve abrir a OS com status Aberta e registrar no histórico', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();

    const resposta = await api.ordens.abrir({ placa: veiculo.placa, ...abertura });

    expect(resposta.status()).toBe(201);
    const os = await resposta.json();
    expect(os.numero).toBeGreaterThan(0);
    expect(os).toMatchObject({ placa: veiculo.placa, km: abertura.km, relato: abertura.relato, status: 'Aberta', itens: [], total: 0 });
    expect(os.historico).toEqual([expect.objectContaining({ status: 'Aberta', origem: 'atendente' })]);
    expect(Date.parse(os.abertura)).not.toBeNaN();
  });

  test('deve numerar as OS em sequência crescente, sem repetir', async ({ api }) => {
    const primeiro = await api.veiculos.cadastrarNovo();
    const segundo = await api.veiculos.cadastrarNovo();

    const osA = await api.ordens.abrirOS(primeiro.placa);
    const osB = await api.ordens.abrirOS(segundo.placa);

    // Outros testes podem abrir OS em paralelo: o número só precisa crescer e não repetir
    expect(osB.numero).toBeGreaterThan(osA.numero);
  });

  test('deve recusar a abertura sem km e sem relato', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();

    const resposta = await api.ordens.abrir({ placa: veiculo.placa, km: null, relato: '   ' });

    expect(resposta.status()).toBe(400);
    const corpo = await resposta.json();
    expect(corpo.erros).toMatchObject({ km: mensagens.kmObrigatorio, relato: mensagens.relatoObrigatorio });
  });

  for (const kmInvalido of ['45.200', 45200.5, -1, 'abc']) {
    test(`deve recusar km fora do formato inteiro: ${JSON.stringify(kmInvalido)}`, async ({ api }) => {
      const veiculo = await api.veiculos.cadastrarNovo();

      const resposta = await api.ordens.abrir({ placa: veiculo.placa, km: kmInvalido, relato: abertura.relato });

      expect(resposta.status()).toBe(400);
      expect((await resposta.json()).erros.km).toBe(mensagens.kmFormato);
    });
  }

  test('deve aceitar km igual ao da última OS e recusar 1 km a menos', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const anterior = await api.ordens.abrirOS(veiculo.placa, 45200);
    await api.ordens.incluirItens(anterior.numero, [itens.trocaDePastilhas]);
    await api.ordens.avancar(anterior.numero, 'Aguardando aprovação', 'Em execução', 'Pronta', 'Entregue');

    const menor = await api.ordens.abrir({ placa: veiculo.placa, km: 45199, relato: 'Retorno' });
    const igual = await api.ordens.abrir({ placa: veiculo.placa, km: 45200, relato: 'Retorno' });

    expect(menor.status()).toBe(422);
    expect((await menor.json()).erros.km).toBe(mensagens.kmMenor('45.200', anterior.numero));
    expect(igual.status()).toBe(201);
  });

  test('deve considerar o km de OS cancelada como mínimo para a próxima', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const cancelada = await api.ordens.abrirOS(veiculo.placa, 30000);
    await api.ordens.avancar(cancelada.numero, 'Cancelada');

    const resposta = await api.ordens.abrir({ placa: veiculo.placa, km: 29999, relato: 'Retorno' });

    expect(resposta.status()).toBe(422);
    expect((await resposta.json()).message).toBe(mensagens.kmMenor('30.000', cancelada.numero));
  });

  test('deve recusar a abertura para placa não cadastrada', async ({ api }) => {
    const resposta = await api.ordens.abrir({ placa: 'ZZZ9Z99', ...abertura });

    expect(resposta.status()).toBe(404);
    expect((await resposta.json()).message).toBe(mensagens.veiculoNaoCadastrado);
  });

  test('deve impedir uma segunda OS com outra em andamento para o mesmo veículo', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const emAndamento = await api.ordens.abrirOS(veiculo.placa);

    const resposta = await api.ordens.abrir({ placa: veiculo.placa, km: 50000, relato: 'Outro problema' });

    expect(resposta.status()).toBe(409);
    expect((await resposta.json()).message).toContain(mensagens.osEmAndamento(emAndamento.numero));
  });

  test('deve liberar nova OS depois que a anterior é entregue', async ({ api }) => {
    const veiculo = await api.veiculos.cadastrarNovo();
    const anterior = await api.ordens.abrirOS(veiculo.placa);
    await api.ordens.incluirItens(anterior.numero, [itens.trocaDePastilhas]);
    await api.ordens.avancar(anterior.numero, 'Aguardando aprovação', 'Em execução', 'Pronta', 'Entregue');

    const resposta = await api.ordens.abrir({ placa: veiculo.placa, km: 46000, relato: 'Revisão' });

    expect(resposta.status()).toBe(201);
    expect((await resposta.json()).numero).toBeGreaterThan(anterior.numero);
  });
});
