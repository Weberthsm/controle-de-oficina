import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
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
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { ErroRespostaDto } from '../common/erro-resposta.dto';
import { NumeroOSPipe } from '../common/pipes';
import { AbrirOrdemDto } from './dto/abrir-ordem.dto';
import { DescontoDto } from './dto/desconto.dto';
import { ItemDto } from './dto/item.dto';
import { ListarOrdensQuery } from './dto/listar-ordens.query';
import { MudarStatusDto } from './dto/mudar-status.dto';
import { OrdemServicoRespostaDto, WhatsappRespostaDto } from './dto/ordem-resposta.dto';
import { OrdensService } from './ordens.service';

@ApiTags('Ordens de Serviço')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ type: ErroRespostaDto, description: 'Token ausente, inválido ou expirado.' })
@Controller('ordens')
export class OrdensController {
  constructor(private readonly ordens: OrdensService) {}

  @Get()
  @ApiOperation({ summary: 'Lista as OS (painel, encerradas ou histórico do veículo)' })
  @ApiOkResponse({ type: [OrdemServicoRespostaDto] })
  @ApiBadRequestResponse({ type: ErroRespostaDto })
  listar(@Query() consulta: ListarOrdensQuery) {
    return this.ordens.listar(consulta);
  }

  @Get(':numero')
  @ApiOperation({ summary: 'Detalhe da OS' })
  @ApiParam({ name: 'numero', example: 1 })
  @ApiOkResponse({ type: OrdemServicoRespostaDto })
  @ApiNotFoundResponse({ type: ErroRespostaDto })
  obter(@Param('numero', NumeroOSPipe) numero: number) {
    return this.ordens.obter(numero);
  }

  @Post()
  @ApiOperation({ summary: 'Abre uma OS para um veículo cadastrado' })
  @ApiCreatedResponse({ type: OrdemServicoRespostaDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto, description: 'Dados inválidos.' })
  @ApiNotFoundResponse({ type: ErroRespostaDto, description: 'Veículo não cadastrado.' })
  @ApiConflictResponse({ type: ErroRespostaDto, description: 'O veículo já tem uma OS em andamento.' })
  @ApiUnprocessableEntityResponse({ type: ErroRespostaDto, description: 'Km menor que o da última OS.' })
  abrir(@Body() dto: AbrirOrdemDto) {
    return this.ordens.abrir(dto);
  }

  @Post(':numero/itens')
  @ApiOperation({ summary: 'Inclui um item (só com a OS Aberta)' })
  @ApiParam({ name: 'numero', example: 7 })
  @ApiCreatedResponse({ type: OrdemServicoRespostaDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto })
  @ApiNotFoundResponse({ type: ErroRespostaDto })
  @ApiUnprocessableEntityResponse({ type: ErroRespostaDto, description: 'A OS não está Aberta.' })
  adicionarItem(@Param('numero', NumeroOSPipe) numero: number, @Body() dto: ItemDto) {
    return this.ordens.adicionarItem(numero, dto);
  }

  @Put(':numero/itens/:itemId')
  @ApiOperation({ summary: 'Altera um item (só com a OS Aberta)' })
  @ApiParam({ name: 'numero', example: 7 })
  @ApiOkResponse({ type: OrdemServicoRespostaDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto })
  @ApiNotFoundResponse({ type: ErroRespostaDto })
  @ApiUnprocessableEntityResponse({ type: ErroRespostaDto, description: 'A OS não está Aberta.' })
  atualizarItem(
    @Param('numero', NumeroOSPipe) numero: number,
    @Param('itemId') itemId: string,
    @Body() dto: ItemDto,
  ) {
    return this.ordens.atualizarItem(numero, itemId, dto);
  }

  @Delete(':numero/itens/:itemId')
  @ApiOperation({ summary: 'Remove um item (só com a OS Aberta)' })
  @ApiParam({ name: 'numero', example: 7 })
  @ApiOkResponse({ type: OrdemServicoRespostaDto })
  @ApiNotFoundResponse({ type: ErroRespostaDto })
  @ApiUnprocessableEntityResponse({ type: ErroRespostaDto, description: 'A OS não está Aberta.' })
  removerItem(@Param('numero', NumeroOSPipe) numero: number, @Param('itemId') itemId: string) {
    return this.ordens.removerItem(numero, itemId);
  }

  @Patch(':numero/desconto')
  @ApiOperation({ summary: 'Aplica o desconto percentual (0% a 10%, só com a OS Aberta)' })
  @ApiParam({ name: 'numero', example: 7 })
  @ApiOkResponse({ type: OrdemServicoRespostaDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto })
  @ApiNotFoundResponse({ type: ErroRespostaDto })
  @ApiUnprocessableEntityResponse({ type: ErroRespostaDto, description: 'A OS não está Aberta.' })
  aplicarDesconto(@Param('numero', NumeroOSPipe) numero: number, @Body() dto: DescontoDto) {
    return this.ordens.aplicarDesconto(numero, dto);
  }

  @Patch(':numero/status')
  @ApiOperation({
    summary: 'Muda o status da OS',
    description:
      'Aberta → Aguardando aprovação → Em execução → Pronta → Entregue. Em Aguardando aprovação pode voltar para Aberta. ' +
      'Cancelada a partir de qualquer status antes de Entregue, com motivo obrigatório.',
  })
  @ApiParam({ name: 'numero', example: 6 })
  @ApiOkResponse({ type: OrdemServicoRespostaDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto })
  @ApiNotFoundResponse({ type: ErroRespostaDto })
  @ApiUnprocessableEntityResponse({ type: ErroRespostaDto, description: 'Mudança de status não permitida.' })
  mudarStatus(@Param('numero', NumeroOSPipe) numero: number, @Body() dto: MudarStatusDto) {
    return this.ordens.mudarStatus(numero, dto);
  }

  @Get(':numero/whatsapp')
  @ApiOperation({ summary: 'Link do WhatsApp com o orçamento (só em Aguardando aprovação)' })
  @ApiParam({ name: 'numero', example: 5 })
  @ApiOkResponse({ type: WhatsappRespostaDto })
  @ApiNotFoundResponse({ type: ErroRespostaDto })
  @ApiUnprocessableEntityResponse({ type: ErroRespostaDto, description: 'A OS não está em Aguardando aprovação.' })
  whatsapp(@Param('numero', NumeroOSPipe) numero: number) {
    return this.ordens.whatsapp(numero);
  }
}
