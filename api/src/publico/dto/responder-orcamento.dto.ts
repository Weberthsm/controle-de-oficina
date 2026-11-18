import { ApiProperty } from '@nestjs/swagger';
import { Equals, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { MENSAGENS } from '../../common/regras-negocio';
import { Aparar } from '../../common/validadores';

class IdentificacaoClienteDto {
  @ApiProperty({ example: 'Carlos Lima', maxLength: 80 })
  @Aparar()
  @IsString({ message: MENSAGENS.NOME_OBRIGATORIO })
  @IsNotEmpty({ message: MENSAGENS.NOME_OBRIGATORIO })
  @MaxLength(80, { message: 'O nome deve ter no máximo 80 caracteres.' })
  nome: string;
}

/** RN-05.4 */
export class AprovarOrcamentoDto extends IdentificacaoClienteDto {
  @ApiProperty({ example: true, description: 'Confirmação "Li e aprovo o orçamento"' })
  @Equals(true, { message: MENSAGENS.ACEITE_OBRIGATORIO })
  aceite: boolean;
}

/** RN-05.5 */
export class RecusarOrcamentoDto extends IdentificacaoClienteDto {
  @ApiProperty({ example: 'Achei o valor alto, vou pensar.', maxLength: 300 })
  @Aparar()
  @IsString({ message: MENSAGENS.MOTIVO_RECUSA_OBRIGATORIO })
  @IsNotEmpty({ message: MENSAGENS.MOTIVO_RECUSA_OBRIGATORIO })
  @MaxLength(300, { message: 'O motivo deve ter no máximo 300 caracteres.' })
  motivo: string;
}
