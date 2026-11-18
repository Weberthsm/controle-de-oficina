<script setup lang="ts">
import { useRoute } from 'vue-router';
import AppCabecalho from '@/components/AppCabecalho.vue';
import AvisosRodape from '@/components/AvisosRodape.vue';

const rota = useRoute();
</script>

<template>
  <AppCabecalho v-if="rota.name && !rota.meta.semCabecalho" />
  <main class="mx-auto max-w-7xl px-4 pt-5 pb-12">
    <RouterView />
  </main>
  <AvisosRodape />
</template>
