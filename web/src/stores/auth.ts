import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { authApi } from '@/services/api';

const CHAVE = 'oficina-sessao';

interface Sessao {
  token: string;
  nome: string;
}

function lerSessao(): Sessao | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    return bruto ? (JSON.parse(bruto) as Sessao) : null;
  } catch {
    return null;
  }
}

/** Lê a data de expiração do JWT (sem validar a assinatura — isso é papel da API) */
function tokenExpirado(token: string): boolean {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(base64)) as { exp?: number };
    return typeof exp === 'number' && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export const useAuthStore = defineStore('auth', () => {
  const sessao = ref<Sessao | null>(lerSessao());

  const token = computed(() => sessao.value?.token ?? null);
  const nome = computed(() => sessao.value?.nome ?? '');
  const autenticado = computed(() => !!sessao.value && !tokenExpirado(sessao.value.token));

  async function entrar(usuario: string, senha: string) {
    const resposta = await authApi.login(usuario, senha);
    sessao.value = { token: resposta.accessToken, nome: resposta.usuario.nome };
    try {
      localStorage.setItem(CHAVE, JSON.stringify(sessao.value));
    } catch {
      /* sem armazenamento: a sessão vale só enquanto a página estiver aberta */
    }
  }

  function sair() {
    sessao.value = null;
    try {
      localStorage.removeItem(CHAVE);
    } catch {
      /* ignorado */
    }
  }

  return { token, nome, autenticado, entrar, sair };
});
