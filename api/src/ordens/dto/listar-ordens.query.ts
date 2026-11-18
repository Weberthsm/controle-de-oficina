import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { IsPlaca } from '../../common/validadores';

export const SITUACOES = ['andamento', 'encerradas', 'todas'] as const;
export type Situacao = (typeof SITUACOES)[number];

export class ListarOrdensQuery {
  @ApiPropertyOptional({
    enum: SITUACOES,
    default: 'todas',
    description: 'andamento: Aberta a Pronta (mais antigas primeiro) · encerradas: Entregue e Cancelada (mais recentes primeiro)',
  })
  @IsOptional()
  @IsIn(SITUACOES, { message: 'Situação inválida. Use andamento, encerradas ou todas.' })
  situacao?: Situacao;

  @ApiPropertyOptional({ example: 'ABC1234', description: 'Placa exata (histórico do veículo)' })
  @IsOptional()
  @IsPlaca()
  placa?: string;

  @ApiPropertyOptional({ example: 'BRA', description: 'Parte da placa (busca nas encerradas)' })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  buscaPlaca?: string;
}
