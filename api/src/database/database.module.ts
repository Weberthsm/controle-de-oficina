import { Logger, Module, OnApplicationShutdown } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let servidorEmMemoria: MongoMemoryServer | undefined;

/**
 * Banco MongoDB em memória (mongodb-memory-server).
 * Os dados existem só enquanto a API está em execução e são recriados a cada início.
 * Para usar um MongoDB real, defina a variável de ambiente MONGO_URI.
 */
@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: async () => {
        const logger = new Logger('Banco');
        if (process.env.MONGO_URI) {
          logger.log('Usando o MongoDB informado em MONGO_URI.');
          return { uri: process.env.MONGO_URI };
        }
        servidorEmMemoria = await MongoMemoryServer.create();
        logger.log('MongoDB em memória iniciado.');
        return { uri: servidorEmMemoria.getUri(), dbName: 'oficina' };
      },
    }),
  ],
})
export class DatabaseModule implements OnApplicationShutdown {
  async onApplicationShutdown() {
    await servidorEmMemoria?.stop();
  }
}
