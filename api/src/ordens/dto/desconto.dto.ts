import { ApiProperty } from '@nestjs/swagger';
import { IsDefined, IsNumber, Max, Min } from 'class-validator';
import { DESCONTO_MAXIMO, MENSAGENS } from '../../common/regras-negocio';

export class DescontoDto {
  @ApiProperty({ example: 5, minimum: 0, maximum: DESCONTO_MAXIMO, description: 'Percentual sobre a soma dos itens' })
  @IsDefined({ message: MENSAGENS.DESCONTO_INVALIDO })
  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false }, { message: MENSAGENS.DESCONTO_INVALIDO })
  @Min(0, { message: MENSAGENS.DESCONTO_FORA_DO_LIMITE })
  @Max(DESCONTO_MAXIMO, { message: MENSAGENS.DESCONTO_FORA_DO_LIMITE })
  percentual: number;
}
