import { createHash, createHmac, randomBytes } from 'node:crypto';
import { validadeLinkHoras } from '../common/regras-negocio';
import { Aprovacao } from './schemas/ordem-servico.schema';

/**
 * Link de aprovação do orçamento (US-05).
 *
 * O código do link é um HMAC da semente com um segredo do servidor. No banco ficam
 * só a semente e o hash do código: quem lê o banco não consegue montar um link
 * válido, mas o atendente consegue recuperar o link a qualquer momento.
 */
function segredo(): string {
  return process.env.LINK_SECRET ?? process.env.JWT_SECRET ?? 'oficina-segredo-dos-links';
}

export function codigoDoLink(numeroOS: number, semente: string): string {
  return createHmac('sha256', segredo()).update(`${numeroOS}:${semente}`).digest('base64url');
}

export function hashDoCodigo(codigo: string): string {
  return createHash('sha256').update(codigo).digest('hex');
}

export function urlDoLink(codigo: string): string {
  const base = (process.env.APP_URL ?? 'http://localhost:5173').replace(/\/$/, '');
  return `${base}/orcamento/${codigo}`;
}

/** RN-05.1 — cria um link novo (válido por VALIDADE_LINK_HORAS) */
export function novaAprovacao(numeroOS: number, agora = new Date()): Aprovacao {
  const semente = randomBytes(24).toString('base64url');
  return {
    semente,
    tokenHash: hashDoCodigo(codigoDoLink(numeroOS, semente)),
    criadoEm: agora,
    expiraEm: new Date(agora.getTime() + validadeLinkHoras() * 3_600_000),
    revogadoEm: null,
    resposta: null,
  };
}

export type SituacaoLink = 'pendente' | 'respondido' | 'vencido' | 'invalidado';

export function situacaoDoLink(aprovacao: Aprovacao, agora = new Date()): SituacaoLink {
  if (aprovacao.resposta) return 'respondido';
  if (aprovacao.revogadoEm) return 'invalidado';
  if (new Date(aprovacao.expiraEm).getTime() <= agora.getTime()) return 'vencido';
  return 'pendente';
}
