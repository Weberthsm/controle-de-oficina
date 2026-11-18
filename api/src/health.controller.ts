import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Saúde')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Verifica se a API está no ar (não exige token)' })
  @ApiOkResponse({ schema: { example: { status: 'ok', horario: '2026-11-17T12:00:00.000Z' } } })
  verificar() {
    return { status: 'ok', horario: new Date().toISOString() };
  }
}
