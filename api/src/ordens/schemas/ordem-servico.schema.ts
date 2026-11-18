import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  Decisao,
  DECISOES,
  Origem,
  ORIGENS,
  StatusOS,
  TIPOS_ITEM,
  TipoItem,
  TODOS_STATUS,
} from '../../common/regras-negocio';

@Schema({ versionKey: false })
export class ItemOS {
  _id: Types.ObjectId;

  @Prop({ required: true, type: String, enum: TIPOS_ITEM })
  tipo: TipoItem;

  @Prop({ required: true })
  descricao: string;

  @Prop({ required: true })
  quantidade: number;

  /** Valor unitário em centavos */
  @Prop({ required: true })
  valorCentavos: number;
}
export const ItemOSSchema = SchemaFactory.createForClass(ItemOS);

@Schema({ _id: false, versionKey: false })
export class RegistroHistorico {
  @Prop({ required: true, type: String, enum: TODOS_STATUS })
  status: StatusOS;

  @Prop({ required: true })
  em: Date;

  /** Motivo do cancelamento ou detalhe da aprovação/recusa */
  @Prop({ type: String, default: null })
  obs?: string | null;

  /** RN-05.8 — quem fez a mudança */
  @Prop({ type: String, enum: ORIGENS, default: 'atendente' })
  origem?: Origem;
}
export const RegistroHistoricoSchema = SchemaFactory.createForClass(RegistroHistorico);

@Schema({ _id: false, versionKey: false })
export class RespostaAprovacao {
  @Prop({ required: true, type: String, enum: DECISOES })
  decisao: Decisao;

  @Prop({ required: true, type: String, enum: ORIGENS })
  origem: Origem;

  /** Nome informado pelo cliente (vazio quando o atendente aprova) */
  @Prop({ type: String, default: null })
  nome: string | null;

  @Prop({ type: String, default: null })
  motivo: string | null;

  @Prop({ required: true })
  em: Date;

  @Prop({ type: String, default: null })
  ip: string | null;

  @Prop({ type: String, default: null })
  navegador: string | null;
}
export const RespostaAprovacaoSchema = SchemaFactory.createForClass(RespostaAprovacao);

/** US-05 — link de aprovação do orçamento */
@Schema({ _id: false, versionKey: false })
export class Aprovacao {
  /** Valor aleatório usado para recalcular o código do link (HMAC); sozinho não abre o link */
  @Prop({ required: true })
  semente: string;

  /** SHA-256 do código do link (RN-05.10) */
  @Prop({ required: true, index: true })
  tokenHash: string;

  @Prop({ required: true })
  criadoEm: Date;

  @Prop({ required: true })
  expiraEm: Date;

  @Prop({ type: Date, default: null })
  revogadoEm: Date | null;

  @Prop({ type: RespostaAprovacaoSchema, default: null })
  resposta: RespostaAprovacao | null;
}
export const AprovacaoSchema = SchemaFactory.createForClass(Aprovacao);

@Schema({ collection: 'ordens', versionKey: false })
export class OrdemServico {
  @Prop({ required: true, unique: true })
  numero: number;

  @Prop({ required: true, index: true })
  placa: string;

  @Prop({ required: true })
  abertura: Date;

  @Prop({ required: true })
  km: number;

  @Prop({ required: true })
  relato: string;

  @Prop({ type: [ItemOSSchema], default: [] })
  itens: ItemOS[];

  /** Percentual de 0 a 10 */
  @Prop({ default: 0 })
  desconto: number;

  @Prop({ required: true, type: String, enum: TODOS_STATUS })
  status: StatusOS;

  @Prop({ required: true })
  statusDesde: Date;

  @Prop({ type: [RegistroHistoricoSchema], default: [] })
  historico: RegistroHistorico[];

  @Prop({ type: String, default: null })
  motivoCancelamento: string | null;

  /** Link de aprovação atual (US-05) */
  @Prop({ type: AprovacaoSchema, default: null })
  aprovacao: Aprovacao | null;

  /** Hashes dos links anteriores, para responder "link substituído" (RN-05.3) */
  @Prop({ type: [String], default: [], index: true })
  linksAnteriores: string[];
}

export type OrdemServicoDocument = HydratedDocument<OrdemServico>;
export const OrdemServicoSchema = SchemaFactory.createForClass(OrdemServico);
