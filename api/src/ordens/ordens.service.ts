import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, SortOrder } from 'mongoose';
import { conflito, naoEncontrado, regraViolada } from '../common/erros';
import {
  MENSAGENS,
  normalizarPlaca,
  paraCentavos,
  STATUS,
  STATUS_EM_ANDAMENTO,
  STATUS_FINAIS,
  TRANSICOES,
} from '../common/regras-negocio';
import { VeiculosService } from '../veiculos/veiculos.service';
import { AbrirOrdemDto } from './dto/abrir-ordem.dto';
import { DescontoDto } from './dto/desconto.dto';
import { ItemDto } from './dto/item.dto';
import { ListarOrdensQuery } from './dto/listar-ordens.query';
import { MudarStatusDto } from './dto/mudar-status.dto';
import { OrdemServicoRespostaDto, WhatsappRespostaDto } from './dto/ordem-resposta.dto';
import { codigoDoLink, novaAprovacao, situacaoDoLink, urlDoLink } from './aprovacao';
import { paraOrdemResposta } from './ordens.mapper';
import { Contador } from './schemas/contador.schema';
import { OrdemServico, OrdemServicoDocument, RegistroHistorico } from './schemas/ordem-servico.schema';
import { montarLinkWhatsapp, montarMensagemOrcamento } from './whatsapp';

const escaparRegex = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

@Injectable()
export class OrdensService {
  constructor(
    @InjectModel(OrdemServico.name) private readonly ordens: Model<OrdemServico>,
    @InjectModel(Contador.name) private readonly contadores: Model<Contador>,
    private readonly veiculos: VeiculosService,
  ) {}

  /* ------------------------------ Consultas ------------------------------ */

  /** RN-04.1, RN-04.3, RN-04.4, RN-04.5 e histórico do veículo (RN-01.6) */
  async listar(consulta: ListarOrdensQuery): Promise<OrdemServicoRespostaDto[]> {
    const situacao = consulta.situacao ?? 'todas';
    const filtro: FilterQuery<OrdemServico> = {};
    if (situacao === 'andamento') filtro.status = { $in: STATUS_EM_ANDAMENTO };
    if (situacao === 'encerradas') filtro.status = { $in: STATUS_FINAIS };
    if (consulta.placa) filtro.placa = normalizarPlaca(consulta.placa);
    else if (consulta.buscaPlaca?.trim()) filtro.placa = { $regex: escaparRegex(normalizarPlaca(consulta.buscaPlaca)) };

    const ordenacao: Record<string, SortOrder> =
      situacao === 'andamento'
        ? { abertura: 1, numero: 1 }
        : situacao === 'encerradas'
          ? { statusDesde: -1 }
          : { numero: -1 };

    const lista = await this.ordens.find(filtro).sort(ordenacao).lean<OrdemServico[]>();
    const veiculos = await this.veiculos.mapaPorPlacas(lista.map((os) => os.placa));
    return lista.map((os) => paraOrdemResposta(os, veiculos.get(os.placa)));
  }

  async obter(numero: number): Promise<OrdemServicoRespostaDto> {
    return this.responder(await this.buscar(numero));
  }

  /** RN-03.4 / RN-05.1 — link do WhatsApp com o orçamento e o link de aprovação do cliente */
  async whatsapp(numero: number): Promise<WhatsappRespostaDto> {
    let os = await this.buscar(numero);
    if (os.status !== STATUS.AGUARDANDO) throw regraViolada(MENSAGENS.WHATSAPP_SO_AGUARDANDO);
    const veiculo = await this.veiculos.buscarPorPlaca(os.placa);
    if (!veiculo) throw naoEncontrado(MENSAGENS.VEICULO_NAO_CADASTRADO);

    // Link vencido (ou inexistente): gera um novo antes de enviar ao cliente
    if (!os.aprovacao || situacaoDoLink(os.aprovacao) !== 'pendente') {
      const atualizada = await this.ordens.findOneAndUpdate(
        { _id: os._id, status: STATUS.AGUARDANDO },
        {
          $set: { aprovacao: novaAprovacao(os.numero) },
          ...(os.aprovacao && { $push: { linksAnteriores: os.aprovacao.tokenHash } }),
        },
        { new: true },
      );
      if (!atualizada) throw conflito(MENSAGENS.OS_ALTERADA);
      os = atualizada;
    }

    const linkAprovacao = urlDoLink(codigoDoLink(os.numero, os.aprovacao!.semente));
    const mensagem = montarMensagemOrcamento(os.toObject(), veiculo, linkAprovacao);
    return { url: montarLinkWhatsapp(veiculo.whatsapp, mensagem), mensagem, linkAprovacao };
  }

  /* ------------------------------ Abertura ------------------------------ */

  /** RN-02.1 a RN-02.5 */
  async abrir(dto: AbrirOrdemDto): Promise<OrdemServicoRespostaDto> {
    const placa = normalizarPlaca(dto.placa);
    const veiculo = await this.veiculos.buscarPorPlaca(placa);
    if (!veiculo) throw naoEncontrado(MENSAGENS.VEICULO_NAO_CADASTRADO, { placa });

    const emAndamento = await this.ordens.findOne({ placa, status: { $in: STATUS_EM_ANDAMENTO } }).lean<OrdemServico>();
    if (emAndamento) throw conflito(MENSAGENS.OS_EM_ANDAMENTO(emAndamento.numero, emAndamento.status));

    const ultima = await this.ordens.findOne({ placa }).sort({ numero: -1 }).lean<OrdemServico>();
    if (ultima && dto.km < ultima.km) {
      const mensagem = MENSAGENS.KM_MENOR(ultima.km, ultima.numero);
      throw regraViolada(mensagem, { km: mensagem });
    }

    const agora = new Date();
    const os = await this.ordens.create({
      numero: await this.proximoNumero(),
      placa,
      abertura: agora,
      km: dto.km,
      relato: dto.relato,
      itens: [],
      desconto: 0,
      status: STATUS.ABERTA,
      statusDesde: agora,
      historico: [{ status: STATUS.ABERTA, em: agora, obs: null }],
      motivoCancelamento: null,
    });
    return paraOrdemResposta(os.toObject(), veiculo);
  }

  /* ------------------------------ Itens e desconto ------------------------------ */

  /** RN-02.6 a RN-02.8, RN-02.12 */
  async adicionarItem(numero: number, dto: ItemDto): Promise<OrdemServicoRespostaDto> {
    const os = await this.buscarAberta(numero);
    os.itens.push({
      tipo: dto.tipo,
      descricao: dto.descricao,
      quantidade: dto.quantidade,
      valorCentavos: paraCentavos(dto.valorUnitario),
    } as OrdemServico['itens'][number]);
    await os.save();
    return this.responder(os);
  }

  async atualizarItem(numero: number, itemId: string, dto: ItemDto): Promise<OrdemServicoRespostaDto> {
    const os = await this.buscarAberta(numero);
    const item = os.itens.find((i) => String(i._id) === itemId);
    if (!item) throw naoEncontrado(MENSAGENS.ITEM_NAO_ENCONTRADO);
    item.tipo = dto.tipo;
    item.descricao = dto.descricao;
    item.quantidade = dto.quantidade;
    item.valorCentavos = paraCentavos(dto.valorUnitario);
    await os.save();
    return this.responder(os);
  }

  async removerItem(numero: number, itemId: string): Promise<OrdemServicoRespostaDto> {
    const os = await this.buscarAberta(numero);
    if (!os.itens.some((i) => String(i._id) === itemId)) throw naoEncontrado(MENSAGENS.ITEM_NAO_ENCONTRADO);
    os.itens = os.itens.filter((i) => String(i._id) !== itemId);
    await os.save();
    return this.responder(os);
  }

  /** RN-02.10, RN-02.12 */
  async aplicarDesconto(numero: number, dto: DescontoDto): Promise<OrdemServicoRespostaDto> {
    const os = await this.buscarAberta(numero);
    os.desconto = dto.percentual;
    await os.save();
    return this.responder(os);
  }

  /* ------------------------------ Andamento ------------------------------ */

  /** RN-03.1 a RN-03.8 */
  async mudarStatus(numero: number, dto: MudarStatusDto): Promise<OrdemServicoRespostaDto> {
    const os = await this.buscar(numero);
    if (STATUS_FINAIS.includes(os.status)) throw regraViolada(MENSAGENS.OS_FINALIZADA(os.numero, os.status));
    if (!TRANSICOES[os.status].includes(dto.status)) {
      throw regraViolada(MENSAGENS.TRANSICAO_INVALIDA(os.status, dto.status));
    }
    if (dto.status === STATUS.AGUARDANDO && os.itens.length === 0) throw regraViolada(MENSAGENS.SEM_ITENS);
    if (dto.status === STATUS.CANCELADA && !dto.motivo) {
      throw regraViolada(MENSAGENS.MOTIVO_OBRIGATORIO, { motivo: MENSAGENS.MOTIVO_OBRIGATORIO });
    }

    const agora = new Date();
    const anterior = os.status;
    const definir: Record<string, unknown> = { status: dto.status, statusDesde: agora };
    const empilhar: Record<string, unknown> = {};
    const registro: RegistroHistorico = { status: dto.status, em: agora, obs: null, origem: 'atendente' };

    if (dto.status === STATUS.CANCELADA) {
      definir.motivoCancelamento = dto.motivo;
      registro.obs = dto.motivo ?? null;
    }

    // RN-05.1 / RN-05.3 — enviar para aprovação gera um link novo; o anterior deixa de valer
    if (dto.status === STATUS.AGUARDANDO) {
      definir.aprovacao = novaAprovacao(os.numero, agora);
      if (os.aprovacao) empilhar.linksAnteriores = os.aprovacao.tokenHash;
    }

    if (anterior === STATUS.AGUARDANDO && dto.status === STATUS.EXECUCAO) {
      // RN-05.7 — aprovação manual: o link passa a mostrar "já respondido"
      registro.obs = 'Aprovado pelo atendente';
      if (os.aprovacao) {
        definir['aprovacao.resposta'] = {
          decisao: 'Aprovado',
          origem: 'atendente',
          nome: null,
          motivo: null,
          em: agora,
          ip: null,
          navegador: null,
        };
      }
    } else if (anterior === STATUS.AGUARDANDO && os.aprovacao) {
      // RN-05.3 — devolver para Aberta ou cancelar invalida o link
      definir['aprovacao.revogadoEm'] = agora;
    }

    empilhar.historico = registro;
    // Só grava se ninguém (nem o cliente pelo link) mudou o status no meio do caminho (RN-05.7)
    const atualizada = await this.ordens.findOneAndUpdate(
      { _id: os._id, status: anterior },
      { $set: definir, $push: empilhar },
      { new: true },
    );
    if (!atualizada) throw conflito(MENSAGENS.OS_ALTERADA);
    return this.responder(atualizada);
  }

  /* ------------------------------ Auxiliares ------------------------------ */

  private async buscar(numero: number): Promise<OrdemServicoDocument> {
    const os = await this.ordens.findOne({ numero });
    if (!os) throw naoEncontrado(MENSAGENS.OS_NAO_ENCONTRADA(numero));
    return os;
  }

  /** RN-02.12 — itens e desconto só com a OS Aberta */
  private async buscarAberta(numero: number): Promise<OrdemServicoDocument> {
    const os = await this.buscar(numero);
    if (os.status !== STATUS.ABERTA) throw regraViolada(MENSAGENS.SO_COM_OS_ABERTA);
    return os;
  }

  private async responder(os: OrdemServicoDocument): Promise<OrdemServicoRespostaDto> {
    const veiculo = await this.veiculos.buscarPorPlaca(os.placa);
    return paraOrdemResposta(os.toObject(), veiculo);
  }

  /** RN-02.1 — número sequencial (incremento atômico) */
  private async proximoNumero(): Promise<number> {
    const contador = await this.contadores
      .findOneAndUpdate({ _id: 'ordens' }, { $inc: { valor: 1 } }, { upsert: true, new: true })
      .lean<Contador>();
    return contador.valor;
  }
}
