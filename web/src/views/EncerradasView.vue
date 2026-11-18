<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import LinhaOS from '@/components/LinhaOS.vue';
import { ordensApi } from '@/services/api';
import { mensagemDeErro } from '@/services/erros';
import type { OrdemServico } from '@/types';

const busca = ref('');
const ordens = ref<OrdemServico[]>([]);
const carregando = ref(true);
const erro = ref('');
let espera: number | undefined;

async function carregar() {
  try {
    ordens.value = await ordensApi.listar({ situacao: 'encerradas', buscaPlaca: busca.value.trim() || undefined });
    erro.value = '';
  } catch (e) {
    erro.value = mensagemDeErro(e);
  } finally {
    carregando.value = false;
  }
}

// Busca enquanto o usuário digita, com uma pequena espera
watch(busca, () => {
  window.clearTimeout(espera);
  espera = window.setTimeout(() => void carregar(), 300);
});

onMounted(carregar);
onUnmounted(() => window.clearTimeout(espera));
</script>

<template>
  <section>
    <div class="mb-5">
      <h1 class="text-2xl font-bold">OS encerradas</h1>
      <p class="text-sm text-suave">Entregues e canceladas, das mais recentes para as mais antigas</p>
    </div>

    <div class="mb-4 flex max-w-sm flex-col gap-1">
      <label for="f-busca" class="rotulo">Buscar por placa</label>
      <input
        id="f-busca"
        v-model="busca"
        type="search"
        class="campo campo-placa"
        maxlength="8"
        autocomplete="off"
        placeholder="Ex.: ABC1D23"
      />
    </div>

    <p v-if="erro" class="aviso-perigo" role="alert">{{ erro }}</p>
    <p v-else-if="carregando" class="vazio">Carregando…</p>
    <div v-else-if="ordens.length" class="flex flex-col gap-2">
      <LinhaOS v-for="os in ordens" :key="os.numero" :os="os" />
    </div>
    <p v-else class="vazio">
      {{ busca.trim() ? 'Nenhuma OS encerrada para esta placa.' : 'Nenhuma OS encerrada ainda.' }}
    </p>
  </section>
</template>
