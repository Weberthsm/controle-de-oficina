import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VeiculosModule } from '../veiculos/veiculos.module';
import { OrdensController } from './ordens.controller';
import { OrdensService } from './ordens.service';
import { Contador, ContadorSchema } from './schemas/contador.schema';
import { OrdemServico, OrdemServicoSchema } from './schemas/ordem-servico.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: OrdemServico.name, schema: OrdemServicoSchema },
      { name: Contador.name, schema: ContadorSchema },
    ]),
    VeiculosModule,
  ],
  controllers: [OrdensController],
  providers: [OrdensService],
  exports: [MongooseModule],
})
export class OrdensModule {}
