import { APIRequestContext, expect } from '@playwright/test';
import { novoVeiculo, VeiculoNovo } from '../data/veiculo.data';

export function createVeiculosApiActions(request: APIRequestContext, token: string) {
  const headers = { Authorization: `Bearer ${token}` };

  return {
    async buscar(placa: string) {
      return request.get(`/api/veiculos/${encodeURIComponent(placa)}`, { headers });
    },

    async cadastrar(dados: unknown) {
      return request.post('/api/veiculos', { headers, data: dados });
    },

    /** Cadastra um veículo com placa aleatória e devolve os dados enviados */
    async cadastrarNovo(dados: Partial<VeiculoNovo> = {}): Promise<VeiculoNovo> {
      const veiculo = novoVeiculo(dados);
      const resposta = await request.post('/api/veiculos', { headers, data: veiculo });
      expect(resposta.status(), `cadastro do veículo ${veiculo.placa}`).toBe(201);
      return veiculo;
    },
  };
}
