import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { limiteTentativasPorMinuto, MENSAGENS } from '../common/regras-negocio';
import { OrdensModule } from '../ordens/ordens.module';
import { VeiculosModule } from '../veiculos/veiculos.module';
import { PublicoController } from './publico.controller';
import { PublicoService } from './publico.service';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: limiteTentativasPorMinuto() }],
      errorMessage: MENSAGENS.MUITAS_TENTATIVAS,
    }),
    OrdensModule,
    VeiculosModule,
  ],
  controllers: [PublicoController],
  providers: [PublicoService],
})
export class PublicoModule {}
