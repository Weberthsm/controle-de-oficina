/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL da API. Padrão: /api (repassado pelo Vite para http://localhost:3000) */
  readonly VITE_API_URL?: string;
}
