import { Origem, paraCentavos, STATUS, StatusOS, TipoItem } from '../common/regras-negocio';
import { novaAprovacao } from '../ordens/aprovacao';

/**
 * Dados de teste carregados a cada início da API (o banco é em memória).
 * Os horários são relativos ao momento em que a API sobe, para o painel mostrar
 * tempos diferentes em cada status.
 */

export const VEICULOS_INICIAIS = [
  { placa: 'ABC1234', modelo: 'VW Gol 1.0', ano: 2018, cliente: 'Ana Souza', whatsapp: '11987654321' },
  { placa: 'BRA2E19', modelo: 'Fiat Strada', ano: 2022, cliente: 'Carlos Lima', whatsapp: '2134567890' },
  { placa: 'QWE4R56', modelo: 'Honda CG 160', ano: 2024, cliente: 'Bruna Alves', whatsapp: '31998765432' },
  { placa: 'MNO5678', modelo: 'Chevrolet Onix', ano: 2015, cliente: 'Diego Rocha', whatsapp: '41988887777' },
  { placa: 'RIO7B34', modelo: 'Toyota Hilux', ano: 2023, cliente: 'Elisa Martins', whatsapp: '5132221111' },
  { placa: 'KLM3N45', modelo: 'Renault Kwid', ano: 2020, cliente: 'Fernanda Dias', whatsapp: '61991234567' },
];

type ItemInicial = [TipoItem, string, number, number]; // tipo, descrição, quantidade, valor em reais
type Passo = [StatusOS, number]; // status, horas atrás

const horasAtras = (agora: number, horas: number) => new Date(agora - horas * 3_600_000);

function montarOS(
  agora: number,
  numero: number,
  placa: string,
  km: number,
  relato: string,
  itens: ItemInicial[],
  desconto: number,
  passos: Passo[],
  motivo: string | null = null,
) {
  const historico = passos.map(([status, horas]) => ({
    status,
    em: horasAtras(agora, horas),
    obs: status === STATUS.CANCELADA ? motivo : null,
  }));
  const ultimo = historico[historico.length - 1];
  return {
    numero,
    placa,
    abertura: historico[0].em,
    km,
    relato,
    itens: itens.map(([tipo, descricao, quantidade, valor]) => ({
      tipo,
      descricao,
      quantidade,
      valorCentavos: paraCentavos(valor),
    })),
    desconto,
    status: ultimo.status,
    statusDesde: ultimo.em,
    historico,
    motivoCancelamento: motivo,
  };
}

type OSInicial = ReturnType<typeof montarOS>;
type ModoAprovacao = 'pendente' | 'atendente' | 'cliente' | 'invalidado';

/**
 * Cria o link de aprovação (US-05) a partir do momento em que a OS foi para
 * "Aguardando aprovação" e registra quem respondeu no passo seguinte.
 */
function comAprovacao(os: OSInicial, modo: ModoAprovacao, nomeCliente?: string) {
  const indice = os.historico.findIndex((h) => h.status === STATUS.AGUARDANDO);
  const aprovacao = novaAprovacao(os.numero, os.historico[indice].em);
  const seguinte = os.historico[indice + 1] as (typeof os.historico)[number] & { origem?: Origem };
  if (modo === 'invalidado') aprovacao.revogadoEm = seguinte.em;
  if (modo === 'atendente' || modo === 'cliente') {
    aprovacao.resposta = {
      decisao: 'Aprovado',
      origem: modo,
      nome: modo === 'cliente' ? (nomeCliente ?? null) : null,
      motivo: null,
      em: seguinte.em,
      ip: null,
      navegador: null,
    };
    seguinte.obs = modo === 'cliente' ? `Aprovado pelo cliente (${nomeCliente}) pelo link` : 'Aprovado pelo atendente';
    seguinte.origem = modo;
  }
  return { ...os, aprovacao };
}

export function ordensIniciais(agora = Date.now()) {
  return [
    comAprovacao(montarOS(agora, 1, 'ABC1234', 40000, 'Troca de óleo e filtros', [
      ['Serviço', 'Troca de óleo', 1, 80],
      ['Peça', 'Óleo 5W30 (litro)', 4, 42.9],
      ['Peça', 'Filtro de óleo', 1, 38.5],
    ], 0, [
      [STATUS.ABERTA, 720], [STATUS.AGUARDANDO, 719], [STATUS.EXECUCAO, 718], [STATUS.PRONTA, 715], [STATUS.ENTREGUE, 714],
    ]), 'atendente'),
    comAprovacao(montarOS(agora, 2, 'RIO7B34', 15000, 'Ruído na suspensão dianteira', [
      ['Serviço', 'Diagnóstico de suspensão', 1, 150],
      ['Peça', 'Bieleta', 2, 95],
    ], 0, [
      [STATUS.ABERTA, 240], [STATUS.AGUARDANDO, 238], [STATUS.CANCELADA, 200],
    ], 'Cliente desistiu do serviço'), 'invalidado'),
    comAprovacao(montarOS(agora, 3, 'QWE4R56', 8300, 'Revisão dos 8 mil km', [
      ['Serviço', 'Revisão completa', 1, 180],
      ['Peça', 'Kit relação', 1, 249.9],
      ['Peça', 'Óleo 10W30 (litro)', 1, 38],
    ], 0, [
      [STATUS.ABERTA, 50], [STATUS.AGUARDANDO, 49], [STATUS.EXECUCAO, 26],
    ]), 'cliente', 'Bruna Alves'),
    comAprovacao(montarOS(agora, 4, 'MNO5678', 98000, 'Carro puxando para a direita', [
      ['Serviço', 'Alinhamento', 1, 90],
      ['Serviço', 'Balanceamento (por roda)', 4, 25],
    ], 10, [
      [STATUS.ABERTA, 28], [STATUS.AGUARDANDO, 27], [STATUS.EXECUCAO, 26], [STATUS.PRONTA, 3],
    ]), 'atendente'),
    comAprovacao(montarOS(agora, 5, 'BRA2E19', 12000, 'Luz da injeção acesa', [
      ['Serviço', 'Diagnóstico eletrônico', 1, 120],
      ['Peça', 'Sensor de oxigênio', 1, 289.9],
    ], 5, [
      [STATUS.ABERTA, 5], [STATUS.AGUARDANDO, 4],
    ]), 'pendente'),
    montarOS(agora, 6, 'ABC1234', 45200, 'Barulho no freio ao frear', [], 0, [[STATUS.ABERTA, 0.7]]),
  ];
}
