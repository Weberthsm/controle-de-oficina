import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErroRespostaDto } from '../common/erro-resposta.dto';
import { PlacaPipe } from '../common/pipes';
import { CriarVeiculoDto } from './dto/criar-veiculo.dto';
import { VeiculoRespostaDto } from './dto/veiculo-resposta.dto';
import { VeiculosService } from './veiculos.service';

@ApiTags('Veículos')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ type: ErroRespostaDto, description: 'Token ausente, inválido ou expirado.' })
@Controller('veiculos')
export class VeiculosController {
  constructor(private readonly veiculos: VeiculosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os veículos cadastrados' })
  @ApiOkResponse({ type: [VeiculoRespostaDto] })
  listar() {
    return this.veiculos.listar();
  }

  @Get(':placa')
  @ApiOperation({
    summary: 'Busca o veículo e o cliente pela placa',
    description:
      'Aceita ABC1234, ABC-1234 ou ABC1D23, sem diferenciar maiúsculas. Quando a placa não está cadastrada, ' +
      'responde 404 com a placa normalizada (o front-end abre o cadastro rápido). O histórico de OS fica em GET /ordens?placa=.',
  })
  @ApiParam({ name: 'placa', example: 'abc-1234' })
  @ApiOkResponse({ type: VeiculoRespostaDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto, description: 'Placa fora dos formatos aceitos.' })
  @ApiNotFoundResponse({ type: ErroRespostaDto, description: 'Veículo não cadastrado.' })
  obter(@Param('placa', PlacaPipe) placa: string) {
    return this.veiculos.obter(placa);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastro rápido de veículo e cliente' })
  @ApiCreatedResponse({ type: VeiculoRespostaDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto, description: 'Dados inválidos.' })
  @ApiConflictResponse({ type: ErroRespostaDto, description: 'Já existe um veículo com esta placa.' })
  cadastrar(@Body() dto: CriarVeiculoDto) {
    return this.veiculos.cadastrar(dto);
  }
}
