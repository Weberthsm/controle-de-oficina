import { ApiProperty } from '@nestjs/swagger';

export class VeiculoRespostaDto {
  @ApiProperty({ example: 'ABC1234' })
  placa: string;

  @ApiProperty({ example: 'VW Gol 1.0' })
  modelo: string;

  @ApiProperty({ example: 2018 })
  ano: number;

  @ApiProperty({ example: 'Ana Souza' })
  cliente: string;

  @ApiProperty({ example: '11987654321', description: 'Somente dígitos' })
  whatsapp: string;

  @ApiProperty({ example: '2026-11-17T12:00:00.000Z' })
  criadoEm: string;
}
