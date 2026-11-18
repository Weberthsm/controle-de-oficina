<script setup lang="ts">
import { computed } from 'vue';
import PlacaTag from '@/components/PlacaTag.vue';
import type { OrdemServico } from '@/types';
import { moeda, tempoDesde } from '@/utils/formatadores';
import { PROXIMO } from '@/utils/status';

const props = defineProps<{ os: OrdemServico; agora: number; ocupado?: boolean }>();
const emit = defineEmits<{ abrir: []; avancar: [] }>();

const proximo = computed(() => PROXIMO[props.os.status]);

/** RN-04.7 — resposta dada pelo cliente no link */
const etiquetaCliente = computed(() => {
  const resposta = props.os.aprovacao?.resposta;
  if (resposta?.origem !== 'cliente') return null;
  if (props.os.status === 'Em execução' && resposta.decisao === 'Aprovado') return 'Aprovado pelo cliente';
  if (props.os.status === 'Aberta' && resposta.decisao === 'Recusado') return 'Recusado pelo cliente';
  return null;
});
</script>

<template>
  <article
    class="flex cursor-pointer flex-col gap-1.5 rounded-[10px] border border-borda bg-superficie-2 p-3 transition-colors hover:border-laranja"
    tabindex="0"
    role="link"
    :aria-label="`OS nº ${os.numero}, placa ${os.placa}`"
    @click="emit('abrir')"
    @keydown.enter.self="emit('abrir')"
  >
    <div class="flex justify-between gap-2 text-xs text-suave">
      <span class="font-bold text-texto">OS nº {{ os.numero }}</span>
      <span title="Tempo neste status">{{ tempoDesde(os.statusDesde, agora) }}</span>
    </div>
    <PlacaTag :placa="os.placa" />
    <div class="font-semibold">{{ os.veiculo?.modelo }}</div>
    <div class="text-sm text-suave">{{ os.veiculo?.cliente }}</div>
    <span
      v-if="etiquetaCliente"
      class="w-fit rounded-md border px-2 py-0.5 text-xs font-bold"
      :class="
        etiquetaCliente === 'Aprovado pelo cliente'
          ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
          : 'border-red-400/40 bg-red-400/10 text-red-300'
      "
    >
      {{ etiquetaCliente }}
    </span>
    <div class="mt-1 flex items-center justify-between gap-2 border-t border-dashed border-borda pt-2">
      <span class="font-bold text-laranja-claro">{{ moeda(os.total) }}</span>
      <button v-if="proximo" type="button" class="btn btn-sm" :disabled="ocupado" @click.stop="emit('avancar')">
        {{ proximo.curto }} →
      </button>
    </div>
  </article>
</template>
