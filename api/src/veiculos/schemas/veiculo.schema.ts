import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ collection: 'veiculos', versionKey: false })
export class Veiculo {
  /** Sempre em maiúsculas e sem hífen (RN-01.4); única (RN-01.5) */
  @Prop({ required: true, unique: true })
  placa: string;

  @Prop({ required: true })
  modelo: string;

  @Prop({ required: true })
  ano: number;

  @Prop({ required: true })
  cliente: string;

  /** Somente dígitos: DDD + número */
  @Prop({ required: true })
  whatsapp: string;

  @Prop({ required: true })
  criadoEm: Date;
}

export type VeiculoDocument = HydratedDocument<Veiculo>;
export const VeiculoSchema = SchemaFactory.createForClass(Veiculo);
