<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue';

const props = defineProps<{ aberto: boolean; titulo: string }>();
const emit = defineEmits<{ fechar: [] }>();

const caixa = ref<HTMLElement | null>(null);
let focoAnterior: HTMLElement | null = null;

function aoTeclar(evento: KeyboardEvent) {
  if (evento.key === 'Escape') emit('fechar');
}

watch(
  () => props.aberto,
  async (aberto) => {
    if (aberto) {
      focoAnterior = document.activeElement as HTMLElement | null;
      document.addEventListener('keydown', aoTeclar);
      await nextTick();
      const alvo = caixa.value?.querySelector<HTMLElement>('[data-foco]') ?? caixa.value?.querySelector<HTMLElement>('button');
      alvo?.focus();
    } else {
      document.removeEventListener('keydown', aoTeclar);
      focoAnterior?.focus();
    }
  },
);

onUnmounted(() => document.removeEventListener('keydown', aoTeclar));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="aberto"
      class="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4"
      @click.self="emit('fechar')"
    >
      <div
        ref="caixa"
        class="w-full max-w-md rounded-xl border border-borda bg-superficie p-5 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="janela-titulo"
      >
        <h2 id="janela-titulo" class="mb-3 text-lg font-bold">{{ titulo }}</h2>
        <slot />
        <div class="mt-4 flex flex-wrap justify-end gap-2">
          <slot name="acoes" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
