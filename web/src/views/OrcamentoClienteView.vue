<script setup lang="ts">
import { reactive, ref } from 'vue';
import CampoForm from '@/components/CampoForm.vue';
import IconeChave from '@/components/IconeChave.vue';
import PlacaTag from '@/components/PlacaTag.vue';
import { publicoApi } from '@/services/api';
import { ApiErro, errosDeCampo, mensagemDeErro } from '@/services/erros';
import type { OrcamentoPublico } from '@/types';
import { dataHora, moeda, numeroBR } from '@/utils/formatadores';

/**
 * Página que o cliente abre pelo link do WhatsApp (US-05).
 * Não exige login e não mostra dados pessoais completos.
 */
const props = defineProps<{ codigo: string }>();

const orcamento = ref<OrcamentoPublico | null>(null);
const indisponivel = ref('');
const carregando = ref(true);
const enviando = ref(false);
const modo = ref<'aprovar' | 'recusar'>('aprovar');
const form = reactive({ nome: '', aceite: false, motivo: '' });
const erros = ref<Record<string, string>>({});
const erroGeral = ref('');

async function carregar() {
  try {
    orcamento.value = await publicoApi.obter(props.codigo);
  } catch (erro) {
    indisponivel.value = mensagemDeErro(erro);
  } finally {
    carregando.value = false;
  }
}

async function responder() {
  erros.value = {};
  erroGeral.value = '';
  enviando.value = true;
  try {
    orcamento.value =
      modo.value === 'aprovar'
        ? await publicoApi.aprovar(props.codigo, form.nome, form.aceite)
        : await publicoApi.recusar(props.codigo, form.nome, form.motivo);
  } catch (erro) {
    if (erro instanceof ApiErro && erro.status === 409) {
      // Alguém respondeu antes (a oficina ou outro acesso): mostra a resposta registrada
      await carregar();
      return;
    }
    if (erro instanceof ApiErro && erro.status === 410) {
      orcamento.value = null;
      indisponivel.value = erro.message;
      return;
    }
    erros.value = errosDeCampo(erro);
    if (!Object.keys(erros.value).length) erroGeral.value = mensagemDeErro(erro);
  } finally {
    enviando.value = false;
  }
}

void carregar();
</script>

<template>
  <div class="mx-auto max-w-xl">
    <header class="mb-5 flex items-center gap-3">
      <IconeChave />
      <div>
        <p class="text-lg font-bold">{{ orcamento?.oficina ?? 'Orçamento da oficina' }}</p>
        <p class="text-sm text-suave">Orçamento do seu veículo</p>
      </div>
    </header>

    <p v-if="carregando" class="vazio">Carregando…</p>

    <!-- Link inválido, vencido ou substituído -->
    <section v-else-if="!orcamento" class="bloco">
      <h1 class="text-xl font-bold">Orçamento indisponível</h1>
      <p class="mt-2 text-suave">{{ indisponivel }}</p>
    </section>

    <template v-else>
      <section class="bloco">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h1 class="text-xl font-bold">OS nº {{ orcamento.numero }}</h1>
          <PlacaTag :placa="orcamento.placa" />
        </div>
        <p>
          Olá, <strong>{{ orcamento.cliente }}</strong>! Este é o orçamento do seu <strong>{{ orcamento.modelo }}</strong>.
        </p>
        <p class="mt-1 text-sm text-suave">WhatsApp cadastrado: {{ orcamento.telefone }}</p>
      </section>

      <section class="bloco">
        <h2 class="titulo-bloco">Itens</h2>
        <ul class="flex flex-col divide-y divide-borda">
          <li v-for="(item, indice) in orcamento.itens" :key="indice" class="flex justify-between gap-3 py-2.5">
            <span>
              {{ item.descricao }}
              <small class="block text-suave">
                {{ item.tipo }}<template v-if="item.quantidade > 1"> · {{ item.quantidade }} × {{ moeda(item.valorUnitario) }}</template>
              </small>
            </span>
            <span class="font-semibold whitespace-nowrap">{{ moeda(item.subtotal) }}</span>
          </li>
        </ul>
        <div class="mt-3 border-t border-borda pt-3">
          <div class="flex justify-between py-1"><span>Subtotal</span><span>{{ moeda(orcamento.subtotal) }}</span></div>
          <div v-if="orcamento.desconto > 0" class="flex justify-between py-1">
            <span>Desconto ({{ numeroBR(orcamento.desconto) }}%)</span><span>- {{ moeda(orcamento.valorDesconto) }}</span>
          </div>
          <div class="mt-1.5 flex justify-between border-t border-borda pt-2.5 text-xl font-extrabold text-laranja-claro">
            <span>Total</span><span>{{ moeda(orcamento.total) }}</span>
          </div>
        </div>
      </section>

      <!-- Já respondido -->
      <section
        v-if="orcamento.resposta"
        class="mb-4"
        :class="orcamento.resposta.decisao === 'Aprovado' ? 'aviso' : 'aviso-perigo'"
        role="status"
      >
        <p class="font-bold">
          Orçamento {{ orcamento.resposta.decisao === 'Aprovado' ? 'aprovado' : 'recusado' }}
          em {{ dataHora(orcamento.resposta.em) }}.
        </p>
        <p v-if="orcamento.resposta.origem === 'atendente'" class="mt-1 text-sm">A aprovação foi registrada pela oficina.</p>
        <p v-else-if="orcamento.resposta.decisao === 'Aprovado'" class="mt-1 text-sm">
          A oficina já foi avisada e vai iniciar o serviço.
        </p>
        <p v-else class="mt-1 text-sm">Motivo informado: {{ orcamento.resposta.motivo }}. A oficina vai entrar em contato.</p>
      </section>

      <!-- Resposta do cliente -->
      <form v-else class="bloco" novalidate @submit.prevent="responder">
        <h2 class="titulo-bloco">Sua resposta</h2>
        <p class="mb-3 text-sm text-suave">Este link vale até {{ dataHora(orcamento.expiraEm) }}.</p>

        <div class="mb-3.5 grid grid-cols-2 gap-1 rounded-[10px] border border-borda bg-fundo p-1" role="radiogroup" aria-label="Resposta">
          <button
            type="button"
            role="radio"
            :aria-checked="modo === 'aprovar'"
            class="rounded-[7px] px-3 py-2 font-semibold"
            :class="modo === 'aprovar' ? 'bg-laranja text-[#1a0d00]' : 'text-suave'"
            @click="modo = 'aprovar'"
          >
            Aprovar
          </button>
          <button
            type="button"
            role="radio"
            :aria-checked="modo === 'recusar'"
            class="rounded-[7px] px-3 py-2 font-semibold"
            :class="modo === 'recusar' ? 'bg-superficie-3 text-texto' : 'text-suave'"
            @click="modo = 'recusar'"
          >
            Recusar
          </button>
        </div>

        <p v-if="erroGeral" class="aviso-perigo text-sm" role="alert">{{ erroGeral }}</p>

        <div class="flex flex-col gap-3">
          <CampoForm rotulo="Seu nome" para="f-nome" :erro="erros.nome">
            <input
              id="f-nome"
              v-model="form.nome"
              class="campo"
              :class="{ 'campo-invalido': erros.nome }"
              maxlength="80"
              autocomplete="name"
            />
          </CampoForm>

          <div v-if="modo === 'aprovar'" class="flex flex-col gap-1">
            <label class="flex items-start gap-2.5">
              <input v-model="form.aceite" type="checkbox" class="mt-1 size-5 accent-laranja" />
              <span>Li e aprovo o orçamento de <strong>{{ moeda(orcamento.total) }}</strong>.</span>
            </label>
            <small v-if="erros.aceite" class="erro-campo" role="alert">{{ erros.aceite }}</small>
          </div>

          <CampoForm v-else rotulo="Motivo da recusa" para="f-motivo" :erro="erros.motivo">
            <textarea
              id="f-motivo"
              v-model="form.motivo"
              class="campo min-h-24 resize-y"
              :class="{ 'campo-invalido': erros.motivo }"
              maxlength="300"
            />
          </CampoForm>
        </div>

        <button
          class="btn mt-4 w-full"
          :class="modo === 'aprovar' ? 'btn-primario' : 'btn-perigo'"
          :disabled="enviando"
        >
          {{ modo === 'aprovar' ? 'Aprovar orçamento' : 'Recusar orçamento' }}
        </button>
      </form>
    </template>
  </div>
</template>
