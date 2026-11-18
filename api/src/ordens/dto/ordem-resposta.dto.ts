import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Decisao,
  DECISOES,
  Origem,
  ORIGENS,
  StatusOS,
  TIPOS_ITEM,
  TipoItem,
  TODOS_STATUS,
} from '../../common/regras-negocio';
import { SituacaoLink } from '../aprovacao';

export class VeiculoDaOrdemDto {
  @ApiProperty({ example: 'VW Gol 1.0' })
  modelo: string;

  @ApiProperty({ example: 2018 })
  ano: number;

  @ApiProperty({ example: 'Ana Souza' })
  cliente: string;

  @ApiProperty({ example: '11987654321' })
  whatsapp: string;
}

export class ItemRespostaDto {
  @ApiProperty({ example: '6740f0c2a1b2c3d4e5f60718' })
  id: string;

  @ApiProperty({ enum: TIPOS_ITEM })
  tipo: TipoItem;

  @ApiProperty({ example: 'Pastilha de freio' })
  descricao: string;

  @ApiProperty({ example: 2 })
  quantidade: number;

  @ApiProperty({ example: 89.9 })
  valorUnitario: number;

  @ApiProperty({ example: 179.8, description: 'quantidade × valor unitário' })
  subtotal: number;
}

export class HistoricoRespostaDto {
  @ApiProperty({ enum: TODOS_STATUS })
  status: StatusOS;

  @ApiProperty({ example: '2026-11-17T12:00:00.000Z' })
  em: string;

  @ApiPropertyOptional({
    example: null,
    nullable: true,
    type: String,
    description: 'Motivo do cancelamento ou detalhe da aprovação/recusa',
  })
  obs: string | null;

  @ApiProperty({ enum: ORIGENS, description: 'Quem fez a mudança' })
  origem: Origem;
}

export class RespostaAprovacaoDto {
  @ApiProperty({ enum: DECISOES })
  decisao: Decisao;

  @ApiProperty({ enum: ORIGENS })
  origem: Origem;

  @ApiPropertyOptional({ example: 'Ana Souza', nullable: true, type: String })
  nome: string | null;

  @ApiPropertyOptional({ example: null, nullable: true, type: String, description: 'Motivo da recusa' })
  motivo: string | null;

  @ApiProperty({ example: '2026-11-17T12:00:00.000Z' })
  em: string;
}

export class AprovacaoRespostaDto {
  @ApiProperty({ enum: ['pendente', 'respondido', 'vencido', 'invalidado'] })
  situacao: SituacaoLink;

  @ApiPropertyOptional({
    example: 'http://localhost:5173/orcamento/Xy...',
    nullable: true,
    type: String,
    description: 'Presente enquanto o link pode ser respondido',
  })
  link: string | null;

  @ApiProperty({ example: '2026-11-17T12:00:00.000Z' })
  criadoEm: string;

  @ApiProperty({ example: '2026-11-24T12:00:00.000Z' })
  expiraEm: string;

  @ApiPropertyOptional({ type: RespostaAprovacaoDto, nullable: true })
  resposta: RespostaAprovacaoDto | null;
}

export class OrdemServicoRespostaDto {
  @ApiProperty({ example: 7 })
  numero: number;

  @ApiProperty({ example: 'ABC1234' })
  placa: string;

  @ApiProperty({ type: VeiculoDaOrdemDto, nullable: true })
  veiculo: VeiculoDaOrdemDto | null;

  @ApiProperty({ example: '2026-11-17T12:00:00.000Z' })
  abertura: string;

  @ApiProperty({ example: 45200 })
  km: number;

  @ApiProperty({ example: 'Barulho no freio ao frear' })
  relato: string;

  @ApiProperty({ type: [ItemRespostaDto] })
  itens: ItemRespostaDto[];

  @ApiProperty({ example: 5, description: 'Percentual de desconto' })
  desconto: number;

  @ApiProperty({ example: 329.8 })
  subtotal: number;

  @ApiProperty({ example: 16.49 })
  valorDesconto: number;

  @ApiProperty({ example: 313.31 })
  total: number;

  @ApiProperty({ enum: TODOS_STATUS })
  status: StatusOS;

  @ApiProperty({ example: '2026-11-17T12:00:00.000Z' })
  statusDesde: string;

  @ApiProperty({ type: [HistoricoRespostaDto] })
  historico: HistoricoRespostaDto[];

  @ApiPropertyOptional({ example: null, nullable: true, type: String })
  motivoCancelamento: string | null;

  @ApiPropertyOptional({ type: AprovacaoRespostaDto, nullable: true, description: 'Link de aprovação atual (US-05)' })
  aprovacao: AprovacaoRespostaDto | null;
}

export class WhatsappRespostaDto {
  @ApiProperty({ example: 'https://wa.me/5511987654321?text=Ol%C3%A1...' })
  url: string;

  @ApiProperty({ example: 'http://localhost:5173/orcamento/Xy...', description: 'Link de aprovação do cliente' })
  linkAprovacao: string;

  @ApiProperty({ example: 'Olá, Ana Souza! Segue o orçamento do seu veículo: ...' })
  mensagem: string;
}
