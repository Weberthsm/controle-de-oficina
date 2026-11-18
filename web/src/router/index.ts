import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

declare module 'vue-router' {
  interface RouteMeta {
    publica?: boolean;
    semCabecalho?: boolean;
    titulo?: string;
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { publica: true, semCabecalho: true, titulo: 'Entrar' },
    },
    {
      // Página que o cliente abre pelo link do WhatsApp (sem login) — US-05
      path: '/orcamento/:codigo',
      name: 'orcamento-cliente',
      component: () => import('@/views/OrcamentoClienteView.vue'),
      props: true,
      meta: { publica: true, semCabecalho: true, titulo: 'Seu orçamento' },
    },
    { path: '/', name: 'painel', component: () => import('@/views/PainelView.vue'), meta: { titulo: 'Painel' } },
    { path: '/nova', name: 'nova', component: () => import('@/views/NovaOSView.vue'), meta: { titulo: 'Nova OS' } },
    {
      path: '/os/:numero(\\d+)',
      name: 'os',
      component: () => import('@/views/OSDetalheView.vue'),
      props: (rota) => ({ numero: Number(rota.params.numero) }),
      meta: { titulo: 'OS' },
    },
    {
      path: '/encerradas',
      name: 'encerradas',
      component: () => import('@/views/EncerradasView.vue'),
      meta: { titulo: 'OS encerradas' },
    },
    {
      path: '/:caminho(.*)*',
      name: 'nao-encontrada',
      component: () => import('@/views/NaoEncontradaView.vue'),
      meta: { titulo: 'Página não encontrada' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((destino) => {
  const auth = useAuthStore();
  if (!destino.meta.publica && !auth.autenticado) {
    return { name: 'login', query: destino.fullPath !== '/' ? { redirect: destino.fullPath } : {} };
  }
  if (destino.name === 'login' && auth.autenticado) return { name: 'painel' };
});

router.afterEach((destino) => {
  document.title = destino.meta.titulo ? `${destino.meta.titulo} · Controle de Oficina` : 'Controle de Oficina';
});

export default router;
