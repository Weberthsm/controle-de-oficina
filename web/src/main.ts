import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { configurarAutenticacao } from './services/http';
import { useAuthStore } from './stores/auth';
import './style.css';

const app = createApp(App);
app.use(createPinia());

const auth = useAuthStore();
configurarAutenticacao({
  token: () => auth.token,
  aoExpirar: () => {
    auth.sair();
    const atual = router.currentRoute.value;
    if (atual.name !== 'login') {
      void router.push({ name: 'login', query: { redirect: atual.fullPath, expirou: '1' } });
    }
  },
});

app.use(router);
app.mount('#app');
