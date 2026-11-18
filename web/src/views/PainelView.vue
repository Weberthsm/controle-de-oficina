<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import CartaoOS from '@/components/CartaoOS.vue';
import JanelaModal from '@/components/JanelaModal.vue';
import { ordensApi } from '@/services/api';
import { mensagemDeErro } from '@/services/erros';
import { useAvisosStore } from '@/stores/avisos';
import type { OrdemServico, StatusOS } from '@/types';
import { CORES_STATUS, PROXIMO, STATUS_EM_ANDAMENTO } from '@/utils/status';

const router = useRouter();
const avisos = useAvisosStore();

const ordens = ref<OrdemServico[]>([]);
const carregando = ref(true);
const erroCarga = ref('');
const ocupado = ref<number | null>(null);
const agora = ref(Date.now());
const entregando = ref<OrdemServico | null>(null);
let relogio: number | undefined;

// A API já devolve as OS em andamento das mais antigas para as mais recentes
const colunas = computed(() =>
  STATUS_EM_ANDAMENTO.map((status) => ({ status, ordens: ordens.value.filter((os) => os.status === status) })),
);

async function carregar() {
  try {
    ordens.value = await ordensApi.listar({ situacao: 'andamento' });
    erroCarga.value = '';
  } catch (erro) {
    erroCarga.value = mensagemDeErro(erro);
  } finally {
    carregando.value = false;
    agora.value = Date.now();
  }
}

async function mudarStatus(os: OrdemServico, status: StatusOS) {
  ocupado.value = os.numero;
  try {
    await ordensApi.mudarStatus(os.numero, status);
    avisos.sucesso(`OS nº ${os.numero}: ${status}.`);
    await carregar();
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro));
  } finally {
    ocupado.value = null;
  }
}

function avancar(os: OrdemServico) {
  const proximo = PROXIMO[os.status];
  if (!proximo) return;
  if (proximo.status === 'Entregue') entregando.value = os;
  else void mudarStatus(os, proximo.status);
}

function confirmarEntrega() {
  const os = entregando.value;
  entregando.value = null;
  if (os) void mudarStatus(os, 'Entregue');
}

onMounted(() => {
  void carregar();
  // Atualiza o painel (e o "tempo no status") a cada 30 segundos
  relogio = window.setInterval(() => void carregar(), 30000);
});
onUnmounted(() => window.clearInterval(relogio));
</script>

<template>
  <section>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Painel da oficina</h1>
        <p class="text-sm text-suave">OS em andamento, das mais antigas para as mais recentes</p>
      </div>
      <RouterLink to="/nova" class="btn btn-primario">+ Nova OS</RouterLink>
    </div>

    <p v-if="erroCarga" class="aviso-perigo" role="alert">{{ erroCarga }}</p>

    <div class="grid grid-cols-1 items-start gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <section
        v-for="coluna in colunas"
        :key="coluna.status"
        class="min-h-36 rounded-xl border border-t-[3px] border-borda bg-superficie p-3"
        :class="CORES_STATUS[coluna.status].borda"
        :aria-label="coluna.status"
      >
        <header class="mb-3 flex items-center justify-between">
          <h2 class="font-semibold">{{ coluna.status }}</h2>
          <span
            class="rounded-full bg-superficie-3 px-2.5 text-sm font-bold"
            :class="CORES_STATUS[coluna.status].texto"
          >
            {{ coluna.ordens.length }}
          </span>
        </header>
        <div class="flex flex-col gap-2.5">
          <p v-if="carregando" class="vazio">Carregando…</p>
          <template v-else>
            <CartaoOS
              v-for="os in coluna.ordens"
              :key="os.numero"
              :os="os"
              :agora="agora"
              :ocupado="ocupado === os.numero"
              @abrir="router.push(`/os/${os.numero}`)"
              @avancar="avancar(os)"
            />
            <p v-if="!coluna.ordens.length" class="vazio">Nenhuma OS</p>
          </template>
        </div>
      </section>
    </div>

    <JanelaModal :aberto="!!entregando" :titulo="`Entregar a OS nº ${entregando?.numero ?? ''}?`" @fechar="entregando = null">
      <p>Depois de entregue, a OS não poderá mais ser alterada.</p>
      <template #acoes>
        <button type="button" class="btn" @click="entregando = null">Voltar</button>
        <button type="button" class="btn btn-primario" data-foco @click="confirmarEntrega">Confirmar entrega</button>
      </template>
    </JanelaModal>
  </section>
</template>
