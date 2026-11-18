<script setup lang="ts">
defineProps<{ placa: string; grande?: boolean }>();
</script>

<template>
  <!-- Placa no estilo Mercosul: fundo branco com faixa azul -->
  <span
    class="inline-block w-fit rounded-[5px] border-t-4 border-t-blue-800 bg-zinc-100 font-mono font-bold tracking-widest text-zinc-900"
    :class="grande ? 'px-3 py-0.5 text-xl' : 'px-2 text-[0.95rem]'"
  >
    {{ placa }}
  </span>
</template>
