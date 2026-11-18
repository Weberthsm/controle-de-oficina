import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AuthMiddleware } from './auth/auth.middleware';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { OrdensController } from './ordens/ordens.controller';
import { OrdensModule } from './ordens/ordens.module';
import { PublicoModule } from './publico/publico.module';
import { SeedModule } from './seed/seed.module';
import { VeiculosController } from './veiculos/veiculos.controller';
import { VeiculosModule } from './veiculos/veiculos.module';

@Module({
  imports: [DatabaseModule, AuthModule, VeiculosModule, OrdensModule, PublicoModule, SeedModule],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  /** Todas as rotas de negócio exigem token JWT; login, saúde, Swagger e o link do cliente (publico) ficam abertos */
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(VeiculosController, OrdensController);
  }
}
