import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Veiculo, VeiculoSchema } from './schemas/veiculo.schema';
import { VeiculosController } from './veiculos.controller';
import { VeiculosService } from './veiculos.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Veiculo.name, schema: VeiculoSchema }])],
  controllers: [VeiculosController],
  providers: [VeiculosService],
  exports: [VeiculosService, MongooseModule],
})
export class VeiculosModule {}
