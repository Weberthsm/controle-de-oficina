<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import CampoForm from '@/components/CampoForm.vue';
import LinhaOS from '@/components/LinhaOS.vue';
import PlacaTag from '@/components/PlacaTag.vue';
import { ordensApi, veiculosApi } from '@/services/api';
import { ApiErro, errosDeCampo, mensagemDeErro } from '@/services/erros';
import { useAvisosStore } from '@/stores/avisos';
import type { OrdemServico, Veiculo } from '@/types';
import { formatarFone, paraNumero } from '@/utils/formatadores';
import { ehFinal } from '@/utils/status';

type Etapa = 'busca' | 'cadastro' | 'veiculo';

const router = useRouter();
const avisos = useAvisosStore();

const etapa = ref<Etapa>('busca');
const placaDigitada = ref('');
const placa = ref('');
const veiculo = ref<Veiculo | null>(null);
const historico = ref<OrdemServico[]>([]);
const erros = ref<Record<string, string>>({});
const erroGeral = ref('');
const enviando = ref(false);

const cadastro = reactive({ modelo: '', ano: '', cliente: '', whatsapp: '' });
const abertura = reactive({ km: '', relato: '' });

const emAndamento = computed(() => historico.value.find((os) => !ehFinal(os.status)));
const ultimaOS = computed(() => historico.value[0]);

/** Foca o primeiro campo do formulário que acabou de aparecer */
const vFoco = { mounted: (el: HTMLElement) => el.focus() };

function limparErros() {
  erros.value = {};
  erroGeral.value = '';
}

function tratarErro(erro: unknown) {
  erros.value = errosDeCampo(erro);
  if (!Object.keys(erros.value).length) erroGeral.value = mensagemDeErro(erro);
}

async function mostrarVeiculo(dados: Veiculo) {
  veiculo.value = dados;
  placa.value = dados.placa;
  historico.value = await ordensApi.listar({ placa: dados.placa });
  etapa.value = 'veiculo';
}

async function buscar() {
  limparErros();
  if (!placaDigitada.value.trim()) {
    erros.value = { placa: 'Informe a placa do veículo.' };
    return;
  }
  enviando.value = true;
  try {
    await mostrarVeiculo(await veiculosApi.obter(placaDigitada.value));
  } catch (erro) {
    if (erro instanceof ApiErro && erro.status === 404) {
      // Placa não cadastrada: a API devolve a placa já normalizada
      placa.value = String(erro.dados.placa ?? placaDigitada.value);
      Object.assign(cadastro, { modelo: '', ano: '', cliente: '', whatsapp: '' });
      etapa.value = 'cadastro';
    } else {
      tratarErro(erro);
    }
  } finally {
    enviando.value = false;
  }
}

async function cadastrar() {
  limparErros();
  enviando.value = true;
  try {
    const criado = await veiculosApi.cadastrar({
      placa: placa.value,
      modelo: cadastro.modelo,
      ano: paraNumero(cadastro.ano),
      cliente: cadastro.cliente,
      whatsapp: cadastro.whatsapp,
    });
    avisos.sucesso('Veículo cadastrado.');
    await mostrarVeiculo(criado);
  } catch (erro) {
    tratarErro(erro);
  } finally {
    enviando.value = false;
  }
}

async function abrirOS() {
  limparErros();
  enviando.value = true;
  try {
    const os = await ordensApi.abrir({ placa: placa.value, km: paraNumero(abertura.km), relato: abertura.relato });
    avisos.sucesso(`OS nº ${os.numero} aberta.`);
    await router.push(`/os/${os.numero}`);
  } catch (erro) {
    tratarErro(erro);
  } finally {
    enviando.value = false;
  }
}

async function trocarPlaca() {
  limparErros();
  Object.assign(abertura, { km: '', relato: '' });
  veiculo.value = null;
  historico.value = [];
  placaDigitada.value = '';
  etapa.value = 'busca';
  await nextTick();
}
</script>

<template>
  <section>
    <div class="mb-5">
      <h1 class="text-2xl font-bold">Nova OS</h1>
      <p class="text-sm text-suave">Comece pela placa do veículo</p>
    </div>

    <!-- 1. Busca pela placa -->
    <form v-if="etapa === 'busca'" class="bloco max-w-xl" novalidate @submit.prevent="buscar">
      <div class="flex items-start gap-2.5">
        <div class="flex-1">
          <CampoForm rotulo="Placa do veículo" para="f-placa" :erro="erros.placa ?? erroGeral">
            <input
              id="f-placa"
              v-model="placaDigitada"
              v-foco
              class="campo campo-placa"
              :class="{ 'campo-invalido': erros.placa || erroGeral }"
              maxlength="8"
              autocomplete="off"
              placeholder="ABC1D23 ou ABC-1234"
            />
          </CampoForm>
        </div>
        <button class="btn btn-primario mt-6" :disabled="enviando">Buscar</button>
      </div>
    </form>

    <!-- 2. Cadastro rápido -->
    <form v-else-if="etapa === 'cadastro'" class="bloco max-w-xl" novalidate @submit.prevent="cadastrar">
      <div class="mb-3.5 flex flex-wrap items-center gap-3">
        <PlacaTag :placa="placa" grande />
        <button type="button" class="btn btn-sm" @click="trocarPlaca">Trocar placa</button>
      </div>
      <p class="aviso">Placa não cadastrada. Faça o cadastro rápido do veículo e do cliente.</p>
      <p v-if="erroGeral || erros.placa" class="aviso-perigo" role="alert">{{ erros.placa ?? erroGeral }}</p>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <CampoForm rotulo="Marca/modelo" para="f-modelo" :erro="erros.modelo">
          <input
            id="f-modelo"
            v-model="cadastro.modelo"
            v-foco
            class="campo"
            :class="{ 'campo-invalido': erros.modelo }"
            maxlength="60"
            placeholder="Ex.: VW Gol 1.0"
          />
        </CampoForm>
        <CampoForm rotulo="Ano" para="f-ano" :erro="erros.ano">
          <input
            id="f-ano"
            v-model="cadastro.ano"
            class="campo"
            :class="{ 'campo-invalido': erros.ano }"
            inputmode="numeric"
            maxlength="4"
            placeholder="Ex.: 2018"
          />
        </CampoForm>
        <CampoForm rotulo="Nome do cliente" para="f-cliente" :erro="erros.cliente">
          <input
            id="f-cliente"
            v-model="cadastro.cliente"
            class="campo"
            :class="{ 'campo-invalido': erros.cliente }"
            maxlength="80"
            autocomplete="off"
          />
        </CampoForm>
        <CampoForm rotulo="WhatsApp (DDD + número)" para="f-whatsapp" :erro="erros.whatsapp">
          <input
            id="f-whatsapp"
            v-model="cadastro.whatsapp"
            class="campo"
            :class="{ 'campo-invalido': erros.whatsapp }"
            inputmode="tel"
            maxlength="16"
            placeholder="(11) 98765-4321"
          />
        </CampoForm>
      </div>
      <div class="mt-3.5 flex flex-wrap gap-2">
        <button class="btn btn-primario" :disabled="enviando">Cadastrar veículo</button>
      </div>
    </form>

    <!-- 3. Veículo encontrado: abertura da OS + histórico -->
    <div v-else-if="veiculo" class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div v-if="emAndamento" class="bloco">
          <div class="mb-3.5 flex flex-wrap items-center gap-3">
            <PlacaTag :placa="placa" grande />
            <button type="button" class="btn btn-sm" @click="trocarPlaca">Trocar placa</button>
          </div>
          <p class="aviso">
            Este veículo já tem a <strong>OS nº {{ emAndamento.numero }}</strong> em andamento ({{ emAndamento.status }}).
            Só é possível abrir uma nova OS depois que ela for entregue ou cancelada.
          </p>
          <RouterLink :to="`/os/${emAndamento.numero}`" class="btn btn-primario">
            Abrir OS nº {{ emAndamento.numero }}
          </RouterLink>
        </div>

        <form v-else class="bloco" novalidate @submit.prevent="abrirOS">
          <div class="mb-3.5 flex flex-wrap items-center gap-3">
            <PlacaTag :placa="placa" grande />
            <button type="button" class="btn btn-sm" @click="trocarPlaca">Trocar placa</button>
          </div>
          <p v-if="erroGeral" class="aviso-perigo" role="alert">{{ erroGeral }}</p>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <CampoForm
              rotulo="Km atual"
              para="f-km"
              :erro="erros.km"
              :dica="ultimaOS ? `Último km registrado: ${ultimaOS.km.toLocaleString('pt-BR')}` : undefined"
            >
              <input
                id="f-km"
                v-model="abertura.km"
                v-foco
                class="campo"
                :class="{ 'campo-invalido': erros.km }"
                inputmode="numeric"
                maxlength="7"
                placeholder="Ex.: 45200"
              />
            </CampoForm>
          </div>
          <div class="mt-3">
            <CampoForm rotulo="Relato do cliente" para="f-relato" :erro="erros.relato">
              <textarea
                id="f-relato"
                v-model="abertura.relato"
                class="campo min-h-24 resize-y"
                :class="{ 'campo-invalido': erros.relato }"
                maxlength="1000"
                placeholder="O que o cliente disse sobre o problema"
              />
            </CampoForm>
          </div>
          <div class="mt-3.5">
            <button class="btn btn-primario" :disabled="enviando">Abrir OS</button>
          </div>
        </form>
      </div>

      <aside>
        <section class="bloco">
          <h3 class="titulo-bloco">Veículo e cliente</h3>
          <dl class="grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1.5">
            <dt class="text-sm text-suave">Modelo</dt>
            <dd>{{ veiculo.modelo }}</dd>
            <dt class="text-sm text-suave">Ano</dt>
            <dd>{{ veiculo.ano }}</dd>
            <dt class="text-sm text-suave">Cliente</dt>
            <dd>{{ veiculo.cliente }}</dd>
            <dt class="text-sm text-suave">WhatsApp</dt>
            <dd>{{ formatarFone(veiculo.whatsapp) }}</dd>
          </dl>
        </section>
        <section class="bloco">
          <h3 class="titulo-bloco">Histórico de OS ({{ historico.length }})</h3>
          <div v-if="historico.length" class="flex flex-col gap-2">
            <LinhaOS v-for="os in historico" :key="os.numero" :os="os" />
          </div>
          <p v-else class="vazio">Nenhuma OS para este veículo.</p>
        </section>
      </aside>
    </div>
  </section>
</template>
