import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ErroRespostaDto {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'Bad Request' })
  error: string;

  @ApiProperty({ example: 'Placa inválida. Use o formato ABC1234, ABC-1234 ou ABC1D23.' })
  message: string;

  @ApiPropertyOptional({
    description: 'Mensagem por campo (presente nos erros de validação e em algumas regras de negócio)',
    type: 'object',
    additionalProperties: { type: 'string' },
    example: { placa: 'Placa inválida. Use o formato ABC1234, ABC-1234 ou ABC1D23.' },
  })
  erros?: Record<string, string>;
}
