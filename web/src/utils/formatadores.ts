export function moeda(reais: number): string {
  return reais.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function numeroBR(valor: number): string {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

/** 89.9 → "89,90" (para preencher o campo ao editar um item) */
export function valorParaTexto(reais: number): string {
  return reais.toFixed(2).replace('.', ',');
}

export function dataHora(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function tempoDesde(iso: string, agora = Date.now()): string {
  const minutos = Math.floor((agora - new Date(iso).getTime()) / 60000);
  if (minutos < 1) return 'agora mesmo';
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h ${minutos % 60} min`;
  const dias = Math.floor(horas / 24);
  return `há ${dias} ${dias === 1 ? 'dia' : 'dias'} ${horas % 24} h`;
}

/** "11987654321" → "(11) 98765-4321" */
export function formatarFone(digitos: string): string {
  const ddd = digitos.slice(0, 2);
  const resto = digitos.slice(2);
  const corte = resto.length === 9 ? 5 : 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

/**
 * Converte o texto digitado num campo numérico para enviar à API.
 * Aceita vírgula ou ponto decimal. Vazio vira null. Qualquer outro texto é
 * enviado como está, para a API recusar com a mensagem da regra de negócio.
 */
export function paraNumero(texto: string): number | string | null {
  const s = texto.trim();
  if (s === '') return null;
  if (/^-?\d+$/.test(s)) return Number(s);
  if (/^-?\d+[.,]\d+$/.test(s)) return Number(s.replace(',', '.'));
  return s;
}
