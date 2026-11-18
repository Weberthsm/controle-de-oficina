import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { MENSAGENS } from '../../common/regras-negocio';
import { Aparar, IsAnoVeiculo, IsPlaca, IsWhatsapp } from '../../common/validadores';

export class CriarVeiculoDto {
  @ApiProperty({ example: 'ABC1D23', description: 'ABC1234, ABC-1234 ou ABC1D23 (gravada em maiúsculas e sem hífen)' })
  @IsPlaca()
  placa: string;

  @ApiProperty({ example: 'VW Gol 1.0', maxLength: 60 })
  @Aparar()
  @IsString({ message: MENSAGENS.MODELO_OBRIGATORIO })
  @IsNotEmpty({ message: MENSAGENS.MODELO_OBRIGATORIO })
  @MaxLength(60, { message: 'A marca/modelo deve ter no máximo 60 caracteres.' })
  modelo: string;

  @ApiProperty({ example: 2018, description: 'Entre 1950 e o ano atual + 1' })
  @IsAnoVeiculo()
  ano: number;

  @ApiProperty({ example: 'Ana Souza', maxLength: 80 })
  @Aparar()
  @IsString({ message: MENSAGENS.CLIENTE_OBRIGATORIO })
  @IsNotEmpty({ message: MENSAGENS.CLIENTE_OBRIGATORIO })
  @MaxLength(80, { message: 'O nome do cliente deve ter no máximo 80 caracteres.' })
  cliente: string;

  @ApiProperty({ example: '(11) 98765-4321', description: 'DDD + número (10 ou 11 dígitos)' })
  @Aparar()
  @IsWhatsapp()
  whatsapp: string;
}
