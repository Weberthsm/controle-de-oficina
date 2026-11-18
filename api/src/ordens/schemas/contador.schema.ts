import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

/** Sequência usada para numerar as OS (RN-02.1) */
@Schema({ collection: 'contadores', versionKey: false })
export class Contador {
  @Prop({ type: String })
  _id: string;

  @Prop({ required: true, default: 0 })
  valor: number;
}

export const ContadorSchema = SchemaFactory.createForClass(Contador);
