import { Module } from '@nestjs/common';
import { OrdensModule } from '../ordens/ordens.module';
import { VeiculosModule } from '../veiculos/veiculos.module';
import { SeedService } from './seed.service';

@Module({
  imports: [VeiculosModule, OrdensModule],
  providers: [SeedService],
})
export class SeedModule {}
