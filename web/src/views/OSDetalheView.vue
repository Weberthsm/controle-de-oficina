<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import CampoForm from '@/components/CampoForm.vue';
import JanelaModal from '@/components/JanelaModal.vue';
import PlacaTag from '@/components/PlacaTag.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import { ordensApi } from '@/services/api';
import { ApiErro, errosDeCampo, mensagemDeErro } from '@/services/erros';
import { useAvisosStore } from '@/stores/avisos';
import type { ItemOS, LinkWhatsapp, OrdemServico, StatusOS, TipoItem } from '@/types';
import { dataHora, formatarFone, moeda, numeroBR, paraNumero, tempoDesde, valorParaTexto } from '@/utils/formatadores';
import { ehFinal, PROXIMO } from '@/utils/status';

const props = defineProps<{ numero: number }>();
const avisos = useAvisosStore();

const os = ref<OrdemServico | null>(null);
const naoEncontrada = ref('');
const enviando = ref(false);
const whatsapp = ref<LinkWhatsapp | null>(null);

const TIPOS: TipoItem[] = ['Serviço', 'Peça'];
const itemForm = reactive({ tipo: 'Serviço' as TipoItem, descricao: '', quantidade: '1', valor: '' });
const editandoId = ref<string | null>(null);
const errosItem = ref<Record<string, string>>({});
const descontoTexto = ref('0');
const erroDesconto = ref('');

const cancelando = ref(false);
const motivo = ref('');
const erroMotivo = ref('');
const entregando = ref(false);

const aberta = computed(() => os.value?.status === 'Aberta');
const final = computed(() => (os.value ? ehFinal(os.value.status) : false));
const proximo = computed(() => (os.value ? PROXIMO[os.value.status] : undefined));
const campoDescricao = ref<HTMLInputElement | null>(null);

/** Recusa do cliente pelo link, enquanto a OS não foi reenviada (RN-05.5) */
const recusa = computed(() => {
  const resposta = os.value?.aprovacao?.resposta;
  return os.value?.status === 'Aberta' && resposta?.decisao === 'Recusado' && resposta.origem === 'cliente'
    ? resposta
    : null;
});

async function copiarLink() {
  if (!whatsapp.value) return;
  try {
    await navigator.clipboard.writeText(whatsapp.value.linkAprovacao);
    avisos.sucesso('Link copiado.');
  } catch {
    avisos.erro('Não foi possível copiar. Selecione o link e copie manualmente.');
  }
}

function aplicarResposta(dados: OrdemServico) {
  os.value = dados;
  descontoTexto.value = numeroBR(dados.desconto);
  void carregarWhatsapp();
}

async function carregar() {
  naoEncontrada.value = '';
  try {
    aplicarResposta(await ordensApi.obter(props.numero));
  } catch (erro) {
    if (erro instanceof ApiErro && erro.status === 404) naoEncontrada.value = erro.message;
    else avisos.erro(mensagemDeErro(erro));
  }
}

/** O link é carregado antes do clique para o navegador não bloquear a nova aba */
async function carregarWhatsapp() {
  whatsapp.value = null;
  if (os.value?.status !== 'Aguardando aprovação') return;
  try {
    whatsapp.value = await ordensApi.whatsapp(os.value.numero);
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro));
  }
}

watch(() => props.numero, carregar, { immediate: true });

/* ---------- Itens ---------- */
function limparItem() {
  Object.assign(itemForm, { tipo: 'Serviço', descricao: '', quantidade: '1', valor: '' });
  editandoId.value = null;
  errosItem.value = {};
}

async function salvarItem() {
  if (!os.value) return;
  errosItem.value = {};
  const dados = {
    tipo: itemForm.tipo,
    descricao: itemForm.descricao,
    quantidade: paraNumero(itemForm.quantidade),
    valorUnitario: paraNumero(itemForm.valor),
  };
  enviando.value = true;
  try {
    const resposta = editandoId.value
      ? await ordensApi.atualizarItem(os.value.numero, editandoId.value, dados)
      : await ordensApi.adicionarItem(os.value.numero, dados);
    avisos.sucesso(editandoId.value ? 'Item atualizado.' : 'Item adicionado.');
    aplicarResposta(resposta);
    limparItem();
    campoDescricao.value?.focus();
  } catch (erro) {
    errosItem.value = errosDeCampo(erro);
    if (!Object.keys(errosItem.value).length) avisos.erro(mensagemDeErro(erro));
  } finally {
    enviando.value = false;
  }
}

function editarItem(item: ItemOS) {
  editandoId.value = item.id;
  errosItem.value = {};
  Object.assign(itemForm, {
    tipo: item.tipo,
    descricao: item.descricao,
    quantidade: String(item.quantidade),
    valor: valorParaTexto(item.valorUnitario),
  });
  campoDescricao.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  campoDescricao.value?.focus({ preventScroll: true });
}

async function removerItem(item: ItemOS) {
  if (!os.value) return;
  try {
    aplicarResposta(await ordensApi.removerItem(os.value.numero, item.id));
    if (editandoId.value === item.id) limparItem();
    avisos.sucesso('Item removido.');
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro));
  }
}

/* ---------- Desconto ---------- */
async function aplicarDesconto() {
  if (!os.value) return;
  erroDesconto.value = '';
  const percentual = descontoTexto.value.trim() === '' ? 0 : paraNumero(descontoTexto.value);
  try {
    aplicarResposta(await ordensApi.aplicarDesconto(os.value.numero, percentual));
    avisos.sucesso(`Desconto de ${numeroBR(os.value.desconto)}% aplicado.`);
  } catch (erro) {
    erroDesconto.value = errosDeCampo(erro).percentual ?? mensagemDeErro(erro);
  }
}

/* ---------- Status ---------- */
async function mudarStatus(status: StatusOS, motivoCancelamento?: string): Promise<boolean> {
  if (!os.value) return false;
  enviando.value = true;
  try {
    aplicarResposta(await ordensApi.mudarStatus(os.value.numero, status, motivoCancelamento));
    avisos.sucesso(`OS nº ${os.value.numero}: ${status}.`);
    if (status !== 'Aberta') limparItem();
    return true;
  } catch (erro) {
    const campos = errosDeCampo(erro);
    if (campos.motivo) erroMotivo.value = campos.motivo;
    else avisos.erro(mensagemDeErro(erro));
    return false;
  } finally {
    enviando.value = false;
  }
}

function avancar() {
  if (!proximo.value) return;
  if (proximo.value.status === 'Entregue') entregando.value = true;
  else void mudarStatus(proximo.value.status);
}

async function confirmarEntrega() {
  entregando.value = false;
  await mudarStatus('Entregue');
}

function abrirCancelamento() {
  motivo.value = '';
  erroMotivo.value = '';
  cancelando.value = true;
}

async function confirmarCancelamento() {
  erroMotivo.value = '';
  if (await mudarStatus('Cancelada', motivo.value)) cancelando.value = false;
}
</script>

<template>
  <section v-if="naoEncontrada" class="bloco max-w-xl">
    <h1 class="text-xl font-bold">OS não encontrada</h1>
    <p class="mt-1 mb-4 text-sm text-suave">{{ naoEncontrada }}</p>
    <RouterLink to="/" class="btn">Voltar ao painel</RouterLink>
  </section>

  <p v-else-if="!os" class="vazio">Carregando…</p>

  <section v-else>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="text-2xl font-bold">OS nº {{ os.numero }}</h1>
          <StatusBadge :status="os.status" />
        </div>
        <p class="text-sm text-suave">
          Aberta em {{ dataHora(os.abertura) }} · neste status {{ tempoDesde(os.statusDesde) }}
        </p>
      </div>
      <RouterLink to="/" class="btn btn-sm">← Painel</RouterLink>
    </div>

    <!-- Ações conforme o status -->
    <div v-if="final" class="mb-4" :class="os.status === 'Cancelada' ? 'aviso-perigo' : 'aviso'">
      <template v-if="os.status === 'Cancelada'">
        <strong>OS cancelada.</strong> Motivo: {{ os.motivoCancelamento }}.
      </template>
      <strong v-else>OS entregue ao cliente.</strong>
      Ela não pode mais ser alterada.
    </div>
    <div v-else class="bloco">
      <div class="flex flex-wrap gap-2">
        <button v-if="proximo" type="button" class="btn btn-primario flex-auto sm:flex-none" :disabled="enviando" @click="avancar">
          {{ proximo.rotulo }}
        </button>
        <template v-if="os.status === 'Aguardando aprovação'">
          <a
            v-if="whatsapp"
            :href="whatsapp.url"
            target="_blank"
            rel="noopener"
            class="btn btn-whats flex-auto sm:flex-none"
          >
            Enviar pelo WhatsApp
          </a>
          <button type="button" class="btn flex-auto sm:flex-none" :disabled="enviando" @click="mudarStatus('Aberta')">
            Devolver para Aberta
          </button>
        </template>
        <button type="button" class="btn btn-perigo flex-auto sm:flex-none" :disabled="enviando" @click="abrirCancelamento">
          Cancelar OS
        </button>
      </div>
      <p v-if="!aberta" class="mt-2.5 text-[0.8rem] text-suave">
        Itens e desconto só podem ser alterados com a OS Aberta.
      </p>

      <!-- Link de aprovação do cliente (US-05) -->
      <div
        v-if="os.status === 'Aguardando aprovação' && whatsapp"
        class="mt-3.5 rounded-lg border border-borda bg-fundo p-3"
      >
        <p class="text-sm font-semibold">Link de aprovação do cliente</p>
        <p class="text-[0.8rem] text-suave">
          Aguardando resposta<template v-if="os.aprovacao"> · vale até {{ dataHora(os.aprovacao.expiraEm) }}</template>.
          O link já vai na mensagem do WhatsApp.
        </p>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <code class="min-w-0 flex-1 truncate rounded bg-superficie-2 px-2 py-1.5 text-xs">{{ whatsapp.linkAprovacao }}</code>
          <button type="button" class="btn btn-sm" @click="copiarLink">Copiar link</button>
        </div>
      </div>
    </div>

    <!-- Recusa feita pelo cliente no link (RN-05.5) -->
    <div v-if="recusa" class="aviso-perigo mb-4" role="status">
      <strong>Recusado pelo cliente</strong> ({{ recusa.nome }}) em {{ dataHora(recusa.em) }}.
      Motivo: {{ recusa.motivo }}. Ajuste os itens e envie de novo para aprovação, ou cancele a OS.
    </div>

    <div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <!-- Itens, desconto e totais -->
      <section class="bloco">
        <h3 class="titulo-bloco">Itens ({{ os.itens.length }})</h3>

        <template v-if="os.itens.length">
          <!-- Tabela (telas médias e grandes) -->
          <table class="hidden w-full border-collapse md:table">
            <thead>
              <tr class="text-left text-xs tracking-wide text-suave uppercase">
                <th class="border-b border-borda px-2 py-2.5">Tipo</th>
                <th class="border-b border-borda px-2 py-2.5">Descrição</th>
                <th class="border-b border-borda px-2 py-2.5 text-right">Qtd</th>
                <th class="border-b border-borda px-2 py-2.5 text-right">Valor unit.</th>
                <th class="border-b border-borda px-2 py-2.5 text-right">Subtotal</th>
                <th v-if="aberta" class="border-b border-borda px-2 py-2.5"><span class="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in os.itens" :key="item.id" :class="{ 'bg-laranja/15': editandoId === item.id }">
                <td class="border-b border-borda px-2 py-2.5">
                  <span
                    class="rounded-md bg-superficie-3 px-2 py-0.5 text-xs font-bold"
                    :class="item.tipo === 'Peça' ? 'text-blue-300' : 'text-laranja-claro'"
                  >{{ item.tipo }}</span>
                </td>
                <td class="border-b border-borda px-2 py-2.5">{{ item.descricao }}</td>
                <td class="border-b border-borda px-2 py-2.5 text-right">{{ item.quantidade }}</td>
                <td class="border-b border-borda px-2 py-2.5 text-right whitespace-nowrap">{{ moeda(item.valorUnitario) }}</td>
                <td class="border-b border-borda px-2 py-2.5 text-right whitespace-nowrap">{{ moeda(item.subtotal) }}</td>
                <td v-if="aberta" class="border-b border-borda px-2 py-2.5 text-right whitespace-nowrap">
                  <button type="button" class="btn btn-sm mr-1.5" @click="editarItem(item)">Editar</button>
                  <button type="button" class="btn btn-sm btn-perigo" @click="removerItem(item)">Remover</button>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Cartões (celular) -->
          <ul class="flex flex-col gap-2 md:hidden">
            <li
              v-for="item in os.itens"
              :key="item.id"
              class="rounded-[10px] border border-borda px-3 py-2"
              :class="{ 'bg-laranja/15': editandoId === item.id }"
            >
              <div class="flex justify-between gap-3 py-0.5"><span class="text-sm text-suave">Tipo</span><span>{{ item.tipo }}</span></div>
              <div class="flex justify-between gap-3 py-0.5"><span class="text-sm text-suave">Descrição</span><span class="text-right">{{ item.descricao }}</span></div>
              <div class="flex justify-between gap-3 py-0.5"><span class="text-sm text-suave">Qtd</span><span>{{ item.quantidade }}</span></div>
              <div class="flex justify-between gap-3 py-0.5"><span class="text-sm text-suave">Valor unit.</span><span>{{ moeda(item.valorUnitario) }}</span></div>
              <div class="flex justify-between gap-3 py-0.5"><span class="text-sm text-suave">Subtotal</span><span>{{ moeda(item.subtotal) }}</span></div>
              <div v-if="aberta" class="flex justify-end gap-2 pt-2">
                <button type="button" class="btn btn-sm" @click="editarItem(item)">Editar</button>
                <button type="button" class="btn btn-sm btn-perigo" @click="removerItem(item)">Remover</button>
              </div>
            </li>
          </ul>
        </template>
        <p v-else class="vazio">Nenhum item lançado{{ aberta ? '. Adicione serviços e peças abaixo.' : '.' }}</p>

        <!-- Desconto -->
        <form v-if="aberta" class="mt-3.5 max-w-xs" novalidate @submit.prevent="aplicarDesconto">
          <div class="flex items-start gap-2.5">
            <div class="flex-1">
              <CampoForm rotulo="Desconto (%) — de 0 a 10" para="f-desconto" :erro="erroDesconto">
                <input
                  id="f-desconto"
                  v-model="descontoTexto"
                  class="campo"
                  :class="{ 'campo-invalido': erroDesconto }"
                  inputmode="decimal"
                  maxlength="6"
                />
              </CampoForm>
            </div>
            <button class="btn mt-6">Aplicar</button>
          </div>
        </form>

        <!-- Totais -->
        <div class="mt-3.5 ml-auto max-w-xs">
          <div class="flex justify-between py-1"><span>Subtotal</span><span>{{ moeda(os.subtotal) }}</span></div>
          <div class="flex justify-between py-1">
            <span>Desconto ({{ numeroBR(os.desconto) }}%)</span><span>- {{ moeda(os.valorDesconto) }}</span>
          </div>
          <div class="mt-1.5 flex justify-between border-t border-borda pt-2.5 text-xl font-extrabold text-laranja-claro">
            <span>Total</span><span>{{ moeda(os.total) }}</span>
          </div>
        </div>

        <details v-if="whatsapp" class="mt-3.5">
          <summary class="cursor-pointer text-sm font-semibold text-laranja-claro">Ver mensagem do orçamento</summary>
          <pre class="mt-2.5 rounded-lg border border-borda bg-fundo p-2.5 font-mono text-[0.82rem] whitespace-pre-wrap">{{ whatsapp.mensagem }}</pre>
        </details>

        <!-- Inclusão / edição de item -->
        <form v-if="aberta" class="mt-4 border-t border-dashed border-borda pt-4" novalidate @submit.prevent="salvarItem">
          <h3 class="titulo-bloco">{{ editandoId ? 'Editar item' : 'Adicionar item' }}</h3>
          <div class="grid grid-cols-2 gap-3 md:grid-cols-[140px_minmax(0,1fr)_110px_150px]">
            <CampoForm rotulo="Tipo" para="f-tipo" :erro="errosItem.tipo">
              <select id="f-tipo" v-model="itemForm.tipo" class="campo">
                <option v-for="tipo in TIPOS" :key="tipo" :value="tipo">{{ tipo }}</option>
              </select>
            </CampoForm>
            <div class="col-span-2 md:col-span-1">
              <CampoForm rotulo="Descrição" para="f-descricao" :erro="errosItem.descricao">
                <input
                  id="f-descricao"
                  ref="campoDescricao"
                  v-model="itemForm.descricao"
                  class="campo"
                  :class="{ 'campo-invalido': errosItem.descricao }"
                  maxlength="120"
                  placeholder="Ex.: Troca de óleo"
                />
              </CampoForm>
            </div>
            <CampoForm rotulo="Quantidade" para="f-quantidade" :erro="errosItem.quantidade">
              <input
                id="f-quantidade"
                v-model="itemForm.quantidade"
                class="campo"
                :class="{ 'campo-invalido': errosItem.quantidade }"
                inputmode="numeric"
                maxlength="5"
              />
            </CampoForm>
            <CampoForm rotulo="Valor unitário (R$)" para="f-valor" :erro="errosItem.valorUnitario">
              <input
                id="f-valor"
                v-model="itemForm.valor"
                class="campo"
                :class="{ 'campo-invalido': errosItem.valorUnitario }"
                inputmode="decimal"
                maxlength="12"
                placeholder="0,00"
              />
            </CampoForm>
          </div>
          <div class="mt-3.5 flex flex-wrap gap-2">
            <button class="btn btn-primario" :disabled="enviando">{{ editandoId ? 'Salvar item' : 'Adicionar item' }}</button>
            <button v-if="editandoId" type="button" class="btn" @click="limparItem">Cancelar edição</button>
          </div>
        </form>
      </section>

      <!-- Veículo e histórico -->
      <aside>
        <section class="bloco">
          <h3 class="titulo-bloco">Veículo e cliente</h3>
          <dl class="grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1.5">
            <dt class="text-sm text-suave">Placa</dt>
            <dd><PlacaTag :placa="os.placa" /></dd>
            <dt class="text-sm text-suave">Modelo</dt>
            <dd>{{ os.veiculo?.modelo }} ({{ os.veiculo?.ano }})</dd>
            <dt class="text-sm text-suave">Cliente</dt>
            <dd>{{ os.veiculo?.cliente }}</dd>
            <dt class="text-sm text-suave">WhatsApp</dt>
            <dd>{{ os.veiculo ? formatarFone(os.veiculo.whatsapp) : '' }}</dd>
            <dt class="text-sm text-suave">Km</dt>
            <dd>{{ os.km.toLocaleString('pt-BR') }}</dd>
            <dt class="text-sm text-suave">Relato</dt>
            <dd class="break-words whitespace-pre-wrap">{{ os.relato }}</dd>
          </dl>
        </section>
        <section class="bloco">
          <h3 class="titulo-bloco">Histórico</h3>
          <ol>
            <li
              v-for="(registro, indice) in os.historico"
              :key="indice"
              class="relative border-l-2 border-borda py-2 pl-4 before:absolute before:top-3.5 before:-left-1.5 before:size-2.5 before:rounded-full before:bg-laranja"
            >
              <StatusBadge :status="registro.status" />
              <time class="block text-[0.8rem] text-suave">{{ dataHora(registro.em) }}</time>
              <div v-if="registro.obs" class="mt-1 text-sm">
                {{ registro.status === 'Cancelada' ? `Motivo: ${registro.obs}` : registro.obs }}
              </div>
              <small v-if="registro.origem === 'cliente'" class="mt-1 inline-block rounded bg-laranja/15 px-1.5 text-xs text-laranja-claro">
                pelo cliente
              </small>
            </li>
          </ol>
        </section>
      </aside>
    </div>

    <!-- Confirmação de entrega -->
    <JanelaModal :aberto="entregando" :titulo="`Entregar a OS nº ${os.numero}?`" @fechar="entregando = false">
      <p>Depois de entregue, a OS não poderá mais ser alterada.</p>
      <template #acoes>
        <button type="button" class="btn" @click="entregando = false">Voltar</button>
        <button type="button" class="btn btn-primario" data-foco @click="confirmarEntrega">Confirmar entrega</button>
      </template>
    </JanelaModal>

    <!-- Cancelamento -->
    <JanelaModal :aberto="cancelando" :titulo="`Cancelar a OS nº ${os.numero}?`" @fechar="cancelando = false">
      <form id="form-cancelamento" novalidate @submit.prevent="confirmarCancelamento">
        <CampoForm rotulo="Motivo do cancelamento" para="f-motivo" :erro="erroMotivo">
          <textarea
            id="f-motivo"
            v-model="motivo"
            data-foco
            class="campo min-h-24 resize-y"
            :class="{ 'campo-invalido': erroMotivo }"
            maxlength="300"
          />
        </CampoForm>
      </form>
      <template #acoes>
        <button type="button" class="btn" @click="cancelando = false">Voltar</button>
        <button type="submit" form="form-cancelamento" class="btn btn-perigo" :disabled="enviando">Cancelar OS</button>
      </template>
    </JanelaModal>
  </section>
</template>
