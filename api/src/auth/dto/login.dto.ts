import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { Aparar } from '../../common/validadores';

export class LoginDto {
  @ApiProperty({ example: 'atendente' })
  @Aparar()
  @IsString({ message: 'Informe o usuário.' })
  @IsNotEmpty({ message: 'Informe o usuário.' })
  usuario: string;

  @ApiProperty({ example: 'oficina123' })
  @IsString({ message: 'Informe a senha.' })
  @IsNotEmpty({ message: 'Informe a senha.' })
  senha: string;
}
