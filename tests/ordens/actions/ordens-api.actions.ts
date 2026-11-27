import { APIRequestContext, expect } from '@playwright/test';
import { abertura, ItemOS } from '../data/ordem.data';

type Status = 'Aberta' | 'Aguardando aprovação' | 'Em execução' | 'Pronta' | 'Entregue' | 'Cancelada';

export function createOrdensApiActions(request: APIRequestContext, token: string) {
  const headers = { Authorization: `Bearer ${token}` };

  return {
    /* -------- chamadas diretas (devolvem a resposta para o teste conferir) -------- */

    async abrir(dados: unknown) {
      return request.post('/api/ordens', { headers, data: dados });
    },

    async obter(numero: number) {
      return request.get(`/api/ordens/${numero}`, { headers });
    },

    async adicionarItem(numero: number, item: unknown, comToken = true) {
      return request.post(`/api/ordens/${numero}/itens`, { headers: comToken ? headers : {}, data: item });
    },

    async atualizarItem(numero: number, itemId: string, item: unknown) {
      return request.put(`/api/ordens/${numero}/itens/${itemId}`, { headers, data: item });
    },

    async removerItem(numero: number, itemId: string) {
      return request.delete(`/api/ordens/${numero}/itens/${itemId}`, { headers });
    },

    async aplicarDesconto(numero: number, percentual: unknown) {
      return request.patch(`/api/ordens/${numero}/desconto`, { headers, data: { percentual } });
    },

    async mudarStatus(numero: number, status: Status, motivo?: string) {
      return request.patch(`/api/ordens/${numero}/status`, { headers, data: { status, motivo } });
    },

    /* -------- preparação de massa (falham na hora se algo der errado) -------- */

    /** Abre uma OS e devolve o corpo da resposta */
    async abrirOS(placa: string, km = abertura.km, relato = abertura.relato) {
      const resposta = await request.post('/api/ordens', { headers, data: { placa, km, relato } });
      expect(resposta.status(), `abertura da OS para ${placa}`).toBe(201);
      return resposta.json();
    },

    /** Inclui os itens na OS e devolve a OS atualizada */
    async incluirItens(numero: number, itens: ItemOS[]) {
      let os;
      for (const item of itens) {
        const resposta = await request.post(`/api/ordens/${numero}/itens`, { headers, data: item });
        expect(resposta.status(), `inclusão do item ${item.descricao}`).toBe(201);
        os = await resposta.json();
      }
      return os;
    },

    /** Leva a OS pelos status informados, em ordem */
    async avancar(numero: number, ...status: Status[]) {
      let os;
      for (const s of status) {
        const resposta = await request.patch(`/api/ordens/${numero}/status`, {
          headers,
          data: { status: s, motivo: s === 'Cancelada' ? 'Cancelada pelo teste' : undefined },
        });
        expect(resposta.status(), `mudança para ${s}`).toBe(200);
        os = await resposta.json();
      }
      return os;
    },
  };
}
