import { ApiProperty } from '@nestjs/swagger';

class UsuarioRespostaDto {
  @ApiProperty({ example: 'atendente' })
  login: string;

  @ApiProperty({ example: 'Atendente da oficina' })
  nome: string;
}

export class TokenRespostaDto {
  @ApiProperty({ description: 'Token JWT. Envie no cabeçalho Authorization: Bearer <token>' })
  accessToken: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType: string;

  @ApiProperty({ example: '8h' })
  expiresIn: string;

  @ApiProperty({ type: UsuarioRespostaDto })
  usuario: UsuarioRespostaDto;
}
