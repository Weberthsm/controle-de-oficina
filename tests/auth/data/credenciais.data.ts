/** Usuário de demonstração da API (mesmos padrões de USUARIO_DEMO / SENHA_DEMO da API) */
export const atendente = {
  usuario: process.env.USUARIO_DEMO ?? 'atendente',
  senha: process.env.SENHA_DEMO ?? 'oficina123',
};

/** Chave em que o front-end guarda a sessão no navegador */
export const CHAVE_SESSAO = 'oficina-sessao';
