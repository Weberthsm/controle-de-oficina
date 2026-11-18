import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { MENSAGENS, StatusOS, TODOS_STATUS } from '../../common/regras-negocio';
import { Aparar } from '../../common/validadores';

export class MudarStatusDto {
  @ApiProperty({ enum: TODOS_STATUS, example: 'Aguardando aprovação' })
  @IsIn(TODOS_STATUS, { message: MENSAGENS.STATUS_INVALIDO })
  status: StatusOS;

  @ApiPropertyOptional({ example: 'Cliente desistiu do serviço', description: 'Obrigatório quando o status é Cancelada' })
  @IsOptional()
  @Aparar()
  @IsString({ message: MENSAGENS.MOTIVO_OBRIGATORIO })
  @MaxLength(300, { message: 'O motivo deve ter no máximo 300 caracteres.' })
  motivo?: string;
}
