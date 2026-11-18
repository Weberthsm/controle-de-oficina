<script setup lang="ts">
import PlacaTag from '@/components/PlacaTag.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import type { OrdemServico } from '@/types';
import { dataHora, moeda } from '@/utils/formatadores';
import { ehFinal } from '@/utils/status';

defineProps<{ os: OrdemServico }>();
</script>

<template>
  <RouterLink
    :to="`/os/${os.numero}`"
    class="flex flex-wrap items-center gap-3.5 rounded-[10px] border border-borda bg-superficie-2 px-3.5 py-3 text-texto no-underline hover:border-laranja"
  >
    <PlacaTag :placa="os.placa" />
    <span class="min-w-44 flex-1">
      <strong>OS nº {{ os.numero }}</strong> · {{ os.veiculo?.modelo }}
      <small class="block text-suave">
        {{ os.veiculo?.cliente }} · aberta em {{ dataHora(os.abertura) }} · {{ os.km.toLocaleString('pt-BR') }} km
        <template v-if="ehFinal(os.status)"> · encerrada em {{ dataHora(os.statusDesde) }}</template>
      </small>
    </span>
    <span class="ml-auto flex items-center gap-3">
      <StatusBadge :status="os.status" />
      <strong>{{ moeda(os.total) }}</strong>
    </span>
  </RouterLink>
</template>
