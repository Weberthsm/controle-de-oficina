import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { criarValidationPipe } from './common/validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' });
  app.useGlobalPipes(criarValidationPipe());
  app.enableShutdownHooks();

  const config = new DocumentBuilder()
    .setTitle('Controle de Oficina — API')
    .setDescription(
      'API das Ordens de Serviço da oficina. Faça login em POST /api/auth/login ' +
        '(usuário de demonstração: atendente / oficina123) e use o token no botão "Authorize".',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config), {
    swaggerOptions: { persistAuthorization: true },
  });

  const porta = Number(process.env.PORT ?? 3000);
  await app.listen(porta);
  const logger = new Logger('Oficina');
  logger.log(`API no ar em http://localhost:${porta}/api`);
  logger.log(`Swagger em http://localhost:${porta}/api/docs`);
}

void bootstrap();
