import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsNotEmpty, IsNumber, IsString, MaxLength, Min } from 'class-validator';
import { MENSAGENS, TIPOS_ITEM, TipoItem } from '../../common/regras-negocio';
import { Aparar } from '../../common/validadores';

export class ItemDto {
  @ApiProperty({ enum: TIPOS_ITEM, example: 'Serviço' })
  @IsIn(TIPOS_ITEM, { message: MENSAGENS.TIPO_ITEM_INVALIDO })
  tipo: TipoItem;

  @ApiProperty({ example: 'Troca de pastilhas', maxLength: 120 })
  @Aparar()
  @IsString({ message: MENSAGENS.DESCRICAO_OBRIGATORIA })
  @IsNotEmpty({ message: MENSAGENS.DESCRICAO_OBRIGATORIA })
  @MaxLength(120, { message: 'A descrição deve ter no máximo 120 caracteres.' })
  descricao: string;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt({ message: MENSAGENS.QUANTIDADE_INVALIDA })
  @Min(1, { message: MENSAGENS.QUANTIDADE_INVALIDA })
  quantidade: number;

  @ApiProperty({ example: 150.0, description: 'Em reais, maior que zero, até 2 casas decimais' })
  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false }, { message: MENSAGENS.VALOR_INVALIDO })
  @Min(0.01, { message: MENSAGENS.VALOR_INVALIDO })
  valorUnitario: number;
}
