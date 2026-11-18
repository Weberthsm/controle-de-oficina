<script setup lang="ts">
defineProps<{ rotulo: string; para: string; erro?: string; dica?: string }>();
</script>

<template>
  <div class="flex flex-col gap-1">
    <label :for="para" class="rotulo">{{ rotulo }}</label>
    <slot />
    <small v-if="dica" class="text-[0.8rem] text-suave">{{ dica }}</small>
    <small v-if="erro" class="erro-campo" role="alert">{{ erro }}</small>
  </div>
</template>
