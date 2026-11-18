<script setup lang="ts">
import { useRouter } from 'vue-router';
import IconeChave from '@/components/IconeChave.vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

const links = [
  { para: '/', rotulo: 'Painel' },
  { para: '/nova', rotulo: 'Nova OS' },
  { para: '/encerradas', rotulo: 'Encerradas' },
];

function sair() {
  auth.sair();
  void router.push({ name: 'login' });
}
</script>

<template>
  <header class="sticky top-0 z-10 border-b border-borda bg-fundo/90 backdrop-blur">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-2.5">
      <RouterLink to="/" class="mr-auto flex items-center gap-2.5 text-lg font-bold text-texto no-underline">
        <IconeChave />
        <span>
          Controle de Oficina
          <small class="block text-xs font-medium text-suave">Ordens de Serviço</small>
        </span>
      </RouterLink>

      <button type="button" class="btn btn-sm sm:order-last" @click="sair">
        Sair<span class="sr-only"> (conectado como {{ auth.nome }})</span>
      </button>

      <nav
        aria-label="Principal"
        class="flex w-full gap-1 rounded-[10px] border border-borda bg-superficie p-1 sm:w-auto"
      >
        <RouterLink
          v-for="link in links"
          :key="link.para"
          :to="link.para"
          class="flex-1 rounded-[7px] px-3.5 py-1.5 text-center text-sm font-semibold whitespace-nowrap text-suave no-underline hover:text-texto sm:flex-none"
          exact-active-class="!bg-laranja !text-[#1a0d00]"
        >
          {{ link.rotulo }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
