import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Contador } from '../ordens/schemas/contador.schema';
import { OrdemServico } from '../ordens/schemas/ordem-servico.schema';
import { Veiculo } from '../veiculos/schemas/veiculo.schema';
import { ordensIniciais, VEICULOS_INICIAIS } from './dados-iniciais';

/** Carrega os dados de teste ao iniciar. Desligue com SEED=false. */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger('DadosDeTeste');

  constructor(
    @InjectModel(Veiculo.name) private readonly veiculos: Model<Veiculo>,
    @InjectModel(OrdemServico.name) private readonly ordens: Model<OrdemServico>,
    @InjectModel(Contador.name) private readonly contadores: Model<Contador>,
  ) {}

  async onApplicationBootstrap() {
    if (process.env.SEED === 'false') return;
    if (await this.veiculos.estimatedDocumentCount()) {
      this.logger.log('O banco já tem dados; os dados de teste não foram carregados.');
      return;
    }
    const criadoEm = new Date();
    await this.veiculos.insertMany(VEICULOS_INICIAIS.map((v) => ({ ...v, criadoEm })));
    const ordens = ordensIniciais();
    await this.ordens.insertMany(ordens);
    await this.contadores.updateOne({ _id: 'ordens' }, { valor: ordens.length }, { upsert: true });
    this.logger.log(`Dados de teste carregados: ${VEICULOS_INICIAIS.length} veículos e ${ordens.length} OS.`);
  }
}
