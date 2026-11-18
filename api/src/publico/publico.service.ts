import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { conflito, indisponivel, naoEncontrado } from '../common/erros';
import { Decisao, MENSAGENS, mascararTelefone, primeiroNome, STATUS } from '../common/regras-negocio';
import { hashDoCodigo, situacaoDoLink } from '../ordens/aprovacao';
import { paraOrdemResposta } from '../ordens/ordens.mapper';
import { Aprovacao, OrdemServico, OrdemServicoDocument } from '../ordens/schemas/ordem-servico.schema';
import { VeiculosService } from '../veiculos/veiculos.service';
import { OrcamentoPublicoDto } from './dto/orcamento-publico.dto';

export interface ContextoResposta {
  ip: string | null;
  navegador: string | null;
}

/** US-05 — consulta e resposta do orçamento pelo próprio cliente, sem login */
@Injectable()
export class PublicoService {
  constructor(
    @InjectModel(OrdemServico.name) private readonly ordens: Model<OrdemServico>,
    private readonly veiculos: VeiculosService,
  ) {}

  async obter(codigo: string): Promise<OrcamentoPublicoDto> {
    const os = await this.localizar(codigo);
    this.garantirDisponivel(os.aprovacao!);
    return this.montarVisao(os);
  }

  async aprovar(codigo: string, nome: string, contexto: ContextoResposta): Promise<OrcamentoPublicoDto> {
    return this.responder(codigo, 'Aprovado', nome, null, contexto);
  }

  async recusar(codigo: string, nome: string, motivo: string, contexto: ContextoResposta) {
    return this.responder(codigo, 'Recusado', nome, motivo, contexto);
  }

  /** RN-05.4 a RN-05.8 */
  private async responder(
    codigo: string,
    decisao: Decisao,
    nome: string,
    motivo: string | null,
    contexto: ContextoResposta,
  ): Promise<OrcamentoPublicoDto> {
    const os = await this.localizar(codigo);
    const aprovacao = os.aprovacao!;
    if (situacaoDoLink(aprovacao) === 'respondido') throw conflito(MENSAGENS.ORCAMENTO_JA_RESPONDIDO);
    this.garantirDisponivel(aprovacao);

    const agora = new Date();
    const aprovado = decisao === 'Aprovado';
    const novoStatus = aprovado ? STATUS.EXECUCAO : STATUS.ABERTA;
    const obs = aprovado ? `Aprovado pelo cliente (${nome}) pelo link` : `Recusado pelo cliente (${nome}): ${motivo}`;

    // Grava só se o orçamento ainda estiver esperando resposta: quem responder primeiro vale (RN-05.6, RN-05.7)
    const atualizada = await this.ordens.findOneAndUpdate(
      {
        _id: os._id,
        status: STATUS.AGUARDANDO,
        'aprovacao.tokenHash': aprovacao.tokenHash,
        'aprovacao.resposta': null,
        'aprovacao.revogadoEm': null,
        'aprovacao.expiraEm': { $gt: agora },
      },
      {
        $set: {
          status: novoStatus,
          statusDesde: agora,
          'aprovacao.resposta': {
            decisao,
            origem: 'cliente',
            nome,
            motivo,
            em: agora,
            ip: contexto.ip,
            navegador: contexto.navegador?.slice(0, 300) ?? null,
          },
        },
        $push: { historico: { status: novoStatus, em: agora, obs, origem: 'cliente' } },
      },
      { new: true },
    );
    if (!atualizada) throw conflito(MENSAGENS.ORCAMENTO_JA_RESPONDIDO);
    return this.montarVisao(atualizada);
  }

  /** RN-05.10 — procura pelo hash do código; links substituídos respondem 410 */
  private async localizar(codigo: string): Promise<OrdemServicoDocument> {
    if (!/^[A-Za-z0-9_-]{20,100}$/.test(codigo)) throw naoEncontrado(MENSAGENS.LINK_NAO_ENCONTRADO);
    const hash = hashDoCodigo(codigo);
    const os = await this.ordens.findOne({ 'aprovacao.tokenHash': hash });
    if (os) return os;
    if (await this.ordens.exists({ linksAnteriores: hash })) throw indisponivel(MENSAGENS.LINK_INVALIDADO);
    throw naoEncontrado(MENSAGENS.LINK_NAO_ENCONTRADO);
  }

  /** RN-05.2, RN-05.3 — um link já respondido continua podendo ser consultado */
  private garantirDisponivel(aprovacao: Aprovacao) {
    const situacao = situacaoDoLink(aprovacao);
    if (situacao === 'invalidado') throw indisponivel(MENSAGENS.LINK_INVALIDADO);
    if (situacao === 'vencido') throw indisponivel(MENSAGENS.LINK_VENCIDO);
  }

  /** RN-05.9 — só o primeiro nome e o telefone mascarado */
  private async montarVisao(os: OrdemServicoDocument): Promise<OrcamentoPublicoDto> {
    const veiculo = await this.veiculos.buscarPorPlaca(os.placa);
    const completa = paraOrdemResposta(os.toObject(), veiculo);
    const resposta = completa.aprovacao?.resposta ?? null;
    return {
      oficina: process.env.NOME_OFICINA ?? 'Oficina Modelo',
      numero: completa.numero,
      placa: completa.placa,
      modelo: veiculo?.modelo ?? '',
      cliente: veiculo ? primeiroNome(veiculo.cliente) : '',
      telefone: veiculo ? mascararTelefone(veiculo.whatsapp) : '',
      itens: completa.itens.map(({ tipo, descricao, quantidade, valorUnitario, subtotal }) => ({
        tipo,
        descricao,
        quantidade,
        valorUnitario,
        subtotal,
      })),
      desconto: completa.desconto,
      subtotal: completa.subtotal,
      valorDesconto: completa.valorDesconto,
      total: completa.total,
      expiraEm: completa.aprovacao!.expiraEm,
      situacao: resposta ? 'respondido' : 'pendente',
      resposta: resposta
        ? { decisao: resposta.decisao, origem: resposta.origem, em: resposta.em, motivo: resposta.motivo }
        : null,
    };
  }
}
