import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { conflito, naoEncontrado } from '../common/erros';
import { MENSAGENS, normalizarPlaca, somenteDigitos } from '../common/regras-negocio';
import { CriarVeiculoDto } from './dto/criar-veiculo.dto';
import { VeiculoRespostaDto } from './dto/veiculo-resposta.dto';
import { Veiculo } from './schemas/veiculo.schema';

export function paraVeiculoResposta(v: Veiculo): VeiculoRespostaDto {
  return {
    placa: v.placa,
    modelo: v.modelo,
    ano: v.ano,
    cliente: v.cliente,
    whatsapp: v.whatsapp,
    criadoEm: new Date(v.criadoEm).toISOString(),
  };
}

@Injectable()
export class VeiculosService {
  constructor(@InjectModel(Veiculo.name) private readonly veiculos: Model<Veiculo>) {}

  async listar(): Promise<VeiculoRespostaDto[]> {
    const lista = await this.veiculos.find().sort({ placa: 1 }).lean<Veiculo[]>();
    return lista.map(paraVeiculoResposta);
  }

  /** Recebe a placa já normalizada */
  buscarPorPlaca(placa: string): Promise<Veiculo | null> {
    return this.veiculos.findOne({ placa }).lean<Veiculo>();
  }

  /** RN-01.6 / RN-01.7 — 404 indica que a placa deve ir para o cadastro rápido */
  async obter(placa: string): Promise<VeiculoRespostaDto> {
    const veiculo = await this.buscarPorPlaca(placa);
    if (!veiculo) throw naoEncontrado(MENSAGENS.VEICULO_NAO_CADASTRADO, { placa });
    return paraVeiculoResposta(veiculo);
  }

  async mapaPorPlacas(placas: string[]): Promise<Map<string, Veiculo>> {
    const lista = await this.veiculos.find({ placa: { $in: [...new Set(placas)] } }).lean<Veiculo[]>();
    return new Map(lista.map((v) => [v.placa, v]));
  }

  /** RN-01.4, RN-01.5 */
  async cadastrar(dto: CriarVeiculoDto): Promise<VeiculoRespostaDto> {
    const placa = normalizarPlaca(dto.placa);
    const duplicada = () => conflito(MENSAGENS.PLACA_DUPLICADA, { placa: MENSAGENS.PLACA_DUPLICADA });
    if (await this.veiculos.exists({ placa })) throw duplicada();
    try {
      const criado = await this.veiculos.create({
        placa,
        modelo: dto.modelo,
        ano: dto.ano,
        cliente: dto.cliente,
        whatsapp: somenteDigitos(dto.whatsapp),
        criadoEm: new Date(),
      });
      return paraVeiculoResposta(criado.toObject());
    } catch (erro) {
      // Índice único: cobre dois cadastros simultâneos da mesma placa
      if ((erro as { code?: number }).code === 11000) throw duplicada();
      throw erro;
    }
  }
}
