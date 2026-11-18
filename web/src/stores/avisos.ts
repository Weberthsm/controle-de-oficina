import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Aviso {
  id: number;
  texto: string;
  tipo: 'ok' | 'erro';
}

/** Avisos rápidos exibidos no rodapé da tela */
export const useAvisosStore = defineStore('avisos', () => {
  const lista = ref<Aviso[]>([]);
  let sequencia = 0;

  function remover(id: number) {
    lista.value = lista.value.filter((a) => a.id !== id);
  }

  function mostrar(texto: string, tipo: Aviso['tipo']) {
    const id = ++sequencia;
    lista.value = [...lista.value, { id, texto, tipo }].slice(-3);
    window.setTimeout(() => remover(id), 3500);
  }

  return {
    lista,
    remover,
    sucesso: (texto: string) => mostrar(texto, 'ok'),
    erro: (texto: string) => mostrar(texto, 'erro'),
  };
});
