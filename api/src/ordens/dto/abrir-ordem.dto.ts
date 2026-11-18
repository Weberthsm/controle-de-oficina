import { ApiProperty } from '@nestjs/swagger';
import { IsDefined, IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';
import { MENSAGENS } from '../../common/regras-negocio';
import { Aparar, IsPlaca } from '../../common/validadores';

export class AbrirOrdemDto {
  @ApiProperty({ example: 'KLM3N45' })
  @IsPlaca()
  placa: string;

  @ApiProperty({ example: 32000, description: 'Inteiro; não pode ser menor que o km da última OS do veículo' })
  @IsDefined({ message: MENSAGENS.KM_OBRIGATORIO })
  @IsInt({ message: MENSAGENS.KM_FORMATO })
  @Min(0, { message: MENSAGENS.KM_FORMATO })
  km: number;

  @ApiProperty({ example: 'Barulho no freio ao frear', maxLength: 1000 })
  @Aparar()
  @IsString({ message: MENSAGENS.RELATO_OBRIGATORIO })
  @IsNotEmpty({ message: MENSAGENS.RELATO_OBRIGATORIO })
  @MaxLength(1000, { message: 'O relato deve ter no máximo 1000 caracteres.' })
  relato: string;
}
