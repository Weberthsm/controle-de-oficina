import { calcularTotais, centavosParaReais } from '../common/regras-negocio';
import { Veiculo } from '../veiculos/schemas/veiculo.schema';
import { codigoDoLink, situacaoDoLink, urlDoLink } from './aprovacao';
import { AprovacaoRespostaDto, OrdemServicoRespostaDto } from './dto/ordem-resposta.dto';
import { OrdemServico } from './schemas/ordem-servico.schema';

function paraAprovacaoResposta(os: OrdemServico): AprovacaoRespostaDto | null {
  const aprovacao = os.aprovacao;
  if (!aprovacao) return null;
  const situacao = situacaoDoLink(aprovacao);
  const resposta = aprovacao.resposta;
  return {
    situacao,
    link: situacao === 'pendente' ? urlDoLink(codigoDoLink(os.numero, aprovacao.semente)) : null,
    criadoEm: new Date(aprovacao.criadoEm).toISOString(),
    expiraEm: new Date(aprovacao.expiraEm).toISOString(),
    resposta: resposta
      ? {
          decisao: resposta.decisao,
          origem: resposta.origem,
          nome: resposta.nome ?? null,
          motivo: resposta.motivo ?? null,
          em: new Date(resposta.em).toISOString(),
        }
      : null,
  };
}

/** Converte a OS gravada (valores em centavos) para a resposta da API (valores em reais) */
export function paraOrdemResposta(os: OrdemServico, veiculo?: Veiculo | null): OrdemServicoRespostaDto {
  const totais = calcularTotais(os.itens, os.desconto);
  return {
    numero: os.numero,
    placa: os.placa,
    veiculo: veiculo
      ? { modelo: veiculo.modelo, ano: veiculo.ano, cliente: veiculo.cliente, whatsapp: veiculo.whatsapp }
      : null,
    abertura: new Date(os.abertura).toISOString(),
    km: os.km,
    relato: os.relato,
    itens: os.itens.map((item) => ({
      id: String(item._id),
      tipo: item.tipo,
      descricao: item.descricao,
      quantidade: item.quantidade,
      valorUnitario: centavosParaReais(item.valorCentavos),
      subtotal: centavosParaReais(item.quantidade * item.valorCentavos),
    })),
    desconto: os.desconto,
    subtotal: centavosParaReais(totais.subtotal),
    valorDesconto: centavosParaReais(totais.desconto),
    total: centavosParaReais(totais.total),
    status: os.status,
    statusDesde: new Date(os.statusDesde).toISOString(),
    historico: os.historico.map((h) => ({
      status: h.status,
      em: new Date(h.em).toISOString(),
      obs: h.obs ?? null,
      origem: h.origem ?? 'atendente',
    })),
    motivoCancelamento: os.motivoCancelamento ?? null,
    aprovacao: paraAprovacaoResposta(os),
  };
}
