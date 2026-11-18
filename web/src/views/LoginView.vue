<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import CampoForm from '@/components/CampoForm.vue';
import IconeChave from '@/components/IconeChave.vue';
import { errosDeCampo, mensagemDeErro } from '@/services/erros';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const rota = useRoute();
const router = useRouter();

const form = reactive({ usuario: '', senha: '' });
const erros = ref<Record<string, string>>({});
const erroGeral = ref('');
const enviando = ref(false);
const expirou = rota.query.expirou === '1';

async function entrar() {
  erros.value = {};
  erroGeral.value = '';
  enviando.value = true;
  try {
    await auth.entrar(form.usuario, form.senha);
    const destino = typeof rota.query.redirect === 'string' ? rota.query.redirect : '/';
    await router.replace(destino);
  } catch (erro) {
    erros.value = errosDeCampo(erro);
    if (!Object.keys(erros.value).length) erroGeral.value = mensagemDeErro(erro);
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <div class="grid min-h-[80vh] place-items-center">
    <form class="bloco w-full max-w-sm p-6" novalidate @submit.prevent="entrar">
      <div class="mb-5 flex items-center gap-3">
        <IconeChave />
        <div>
          <h1 class="text-xl font-bold">Controle de Oficina</h1>
          <p class="text-sm text-suave">Entre para acessar as Ordens de Serviço</p>
        </div>
      </div>

      <p v-if="expirou && !erroGeral" class="aviso text-sm">Sua sessão expirou. Entre novamente.</p>
      <p v-if="erroGeral" class="aviso-perigo text-sm" role="alert">{{ erroGeral }}</p>

      <div class="flex flex-col gap-3">
        <CampoForm rotulo="Usuário" para="f-usuario" :erro="erros.usuario">
          <input
            id="f-usuario"
            v-model="form.usuario"
            class="campo"
            :class="{ 'campo-invalido': erros.usuario }"
            autocomplete="username"
            autofocus
          />
        </CampoForm>
        <CampoForm rotulo="Senha" para="f-senha" :erro="erros.senha">
          <input
            id="f-senha"
            v-model="form.senha"
            type="password"
            class="campo"
            :class="{ 'campo-invalido': erros.senha }"
            autocomplete="current-password"
          />
        </CampoForm>
      </div>

      <button class="btn btn-primario mt-5 w-full" :disabled="enviando">
        {{ enviando ? 'Entrando…' : 'Entrar' }}
      </button>

      <p class="mt-4 text-center text-xs text-suave">
        Usuário de demonstração: <strong class="text-texto">atendente</strong> /
        <strong class="text-texto">oficina123</strong>
      </p>
    </form>
  </div>
</template>
