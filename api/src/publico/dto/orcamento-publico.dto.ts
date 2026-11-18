import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Decisao, DECISOES, Origem, ORIGENS, TIPOS_ITEM, TipoItem } from '../../common/regras-negocio';

class ItemPublicoDto {
  @ApiProperty({ enum: TIPOS_ITEM })
  tipo: TipoItem;

  @ApiProperty({ example: 'Sensor de oxigênio' })
  descricao: string;

  @ApiProperty({ example: 1 })
  quantidade: number;

  @ApiProperty({ example: 289.9 })
  valorUnitario: number;

  @ApiProperty({ example: 289.9 })
  subtotal: number;
}

class RespostaPublicaDto {
  @ApiProperty({ enum: DECISOES })
  decisao: Decisao;

  @ApiProperty({ enum: ORIGENS, description: 'cliente: respondido pelo link · atendente: aprovado na oficina' })
  origem: Origem;

  @ApiProperty({ example: '2026-11-17T12:00:00.000Z' })
  em: string;

  @ApiPropertyOptional({ example: null, nullable: true, type: String })
  motivo: string | null;
}

/** O que o cliente vê na página do link (RN-05.9: sem dados pessoais completos) */
export class OrcamentoPublicoDto {
  @ApiProperty({ example: 'Oficina Modelo' })
  oficina: string;

  @ApiProperty({ example: 5 })
  numero: number;

  @ApiProperty({ example: 'BRA2E19' })
  placa: string;

  @ApiProperty({ example: 'Fiat Strada' })
  modelo: string;

  @ApiProperty({ example: 'Carlos', description: 'Só o primeiro nome' })
  cliente: string;

  @ApiProperty({ example: '(21) ****-7890', description: 'Telefone mascarado' })
  telefone: string;

  @ApiProperty({ type: [ItemPublicoDto] })
  itens: ItemPublicoDto[];

  @ApiProperty({ example: 5 })
  desconto: number;

  @ApiProperty({ example: 409.9 })
  subtotal: number;

  @ApiProperty({ example: 20.5 })
  valorDesconto: number;

  @ApiProperty({ example: 389.4 })
  total: number;

  @ApiProperty({ example: '2026-11-24T12:00:00.000Z' })
  expiraEm: string;

  @ApiProperty({ enum: ['pendente', 'respondido'] })
  situacao: 'pendente' | 'respondido';

  @ApiPropertyOptional({ type: RespostaPublicaDto, nullable: true })
  resposta: RespostaPublicaDto | null;
}
