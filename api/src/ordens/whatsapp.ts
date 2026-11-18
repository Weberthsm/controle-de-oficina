import { calcularTotais } from '../common/regras-negocio';
import { Veiculo } from '../veiculos/schemas/veiculo.schema';
import { OrdemServico } from './schemas/ordem-servico.schema';

const moeda = (centavos: number) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** RN-03.4 / RN-05.1 — mensagem com número da OS, placa, modelo, itens com valores, total e link de aprovação */
export function montarMensagemOrcamento(os: OrdemServico, veiculo: Veiculo, linkAprovacao: string): string {
  const totais = calcularTotais(os.itens, os.desconto);
  const linhas = [
    `Olá, ${veiculo.cliente}! Segue o orçamento do seu veículo:`,
    '',
    `*OS nº ${os.numero}*`,
    `Veículo: ${veiculo.modelo} - Placa ${os.placa}`,
    '',
    '*Itens:*',
  ];
  for (const item of os.itens) {
    const subtotal = moeda(item.quantidade * item.valorCentavos);
    linhas.push(
      item.quantidade > 1
        ? `• ${item.descricao} (${item.tipo}) - ${item.quantidade} x ${moeda(item.valorCentavos)} = ${subtotal}`
        : `• ${item.descricao} (${item.tipo}) - ${subtotal}`,
    );
  }
  linhas.push('');
  if (os.desconto > 0) {
    linhas.push(`Subtotal: ${moeda(totais.subtotal)}`);
    linhas.push(`Desconto (${os.desconto.toLocaleString('pt-BR')}%): -${moeda(totais.desconto)}`);
  }
  linhas.push(`*Total: ${moeda(totais.total)}*`);
  linhas.push('');
  linhas.push(`Aprove ou recuse o orçamento por este link: ${linkAprovacao}`);
  return linhas.join('\n');
}

export function montarLinkWhatsapp(telefone: string, mensagem: string): string {
  return `https://wa.me/55${telefone}?text=${encodeURIComponent(mensagem)}`;
}
