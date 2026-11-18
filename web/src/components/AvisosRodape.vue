<script setup lang="ts">
import { useAvisosStore } from '@/stores/avisos';

const avisos = useAvisosStore();
</script>

<template>
  <div class="fixed bottom-5 left-1/2 z-[60] flex w-[min(420px,calc(100%-32px))] -translate-x-1/2 flex-col gap-2">
    <TransitionGroup
      enter-from-class="opacity-0 translate-y-2"
      leave-to-class="opacity-0 translate-y-2"
      enter-active-class="transition duration-200"
      leave-active-class="transition duration-200"
    >
      <div
        v-for="aviso in avisos.lista"
        :key="aviso.id"
        class="rounded-[10px] border border-l-4 border-borda bg-superficie-3 px-3.5 py-2.5 shadow-lg"
        :class="aviso.tipo === 'erro' ? 'border-l-perigo' : 'border-l-laranja'"
        :role="aviso.tipo === 'erro' ? 'alert' : 'status'"
        @click="avisos.remover(aviso.id)"
      >
        {{ aviso.texto }}
      </div>
    </TransitionGroup>
  </div>
</template>
