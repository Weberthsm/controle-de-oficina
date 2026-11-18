import type { StatusOS } from '@/types';

export const STATUS_EM_ANDAMENTO: StatusOS[] = ['Aberta', 'Aguardando aprovação', 'Em execução', 'Pronta'];
export const STATUS_FINAIS: StatusOS[] = ['Entregue', 'Cancelada'];

export const ehFinal = (status: StatusOS) => STATUS_FINAIS.includes(status);

/** Próximo passo do fluxo principal (rótulos dos botões; a API valida a mudança) */
export const PROXIMO: Partial<Record<StatusOS, { status: StatusOS; rotulo: string; curto: string }>> = {
  Aberta: { status: 'Aguardando aprovação', rotulo: 'Enviar para aprovação', curto: 'Enviar p/ aprovação' },
  'Aguardando aprovação': { status: 'Em execução', rotulo: 'Aprovar orçamento', curto: 'Aprovar' },
  'Em execução': { status: 'Pronta', rotulo: 'Marcar como pronta', curto: 'Pronta' },
  Pronta: { status: 'Entregue', rotulo: 'Entregar ao cliente', curto: 'Entregar' },
};

/** Classes completas (o Tailwind só gera classes escritas por extenso no código) */
export const CORES_STATUS: Record<StatusOS, { badge: string; borda: string; texto: string }> = {
  Aberta: {
    badge: 'text-orange-300 bg-orange-300/10 border-orange-300/40',
    borda: 'border-t-orange-300',
    texto: 'text-orange-300',
  },
  'Aguardando aprovação': {
    badge: 'text-yellow-300 bg-yellow-300/10 border-yellow-300/40',
    borda: 'border-t-yellow-300',
    texto: 'text-yellow-300',
  },
  'Em execução': {
    badge: 'text-orange-500 bg-orange-500/10 border-orange-500/40',
    borda: 'border-t-orange-500',
    texto: 'text-orange-500',
  },
  Pronta: {
    badge: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/40',
    borda: 'border-t-emerald-400',
    texto: 'text-emerald-400',
  },
  Entregue: {
    badge: 'text-zinc-400 bg-zinc-400/10 border-zinc-400/40',
    borda: 'border-t-zinc-400',
    texto: 'text-zinc-400',
  },
  Cancelada: {
    badge: 'text-red-400 bg-red-400/10 border-red-400/40',
    borda: 'border-t-red-400',
    texto: 'text-red-400',
  },
};
