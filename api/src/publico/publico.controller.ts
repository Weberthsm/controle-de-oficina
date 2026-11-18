import { Body, Controller, Get, Headers, HttpCode, Ip, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiGoneResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ErroRespostaDto } from '../common/erro-resposta.dto';
import { OrcamentoPublicoDto } from './dto/orcamento-publico.dto';
import { AprovarOrcamentoDto, RecusarOrcamentoDto } from './dto/responder-orcamento.dto';
import { PublicoService } from './publico.service';

const PARAM_CODIGO = { name: 'codigo', description: 'Código do link enviado ao cliente (veja "aprovacao.link" na OS)' };

/**
 * Rotas abertas (sem token JWT), usadas pela página que o cliente abre pelo link.
 * Limitadas por IP para dificultar tentativas de adivinhar códigos (RN-05.11).
 */
@ApiTags('Orçamento do cliente (público, sem token)')
@ApiNotFoundResponse({ type: ErroRespostaDto, description: 'Link não encontrado.' })
@ApiGoneResponse({ type: ErroRespostaDto, description: 'Link vencido, substituído ou cancelado.' })
@ApiTooManyRequestsResponse({ type: ErroRespostaDto, description: 'Muitas tentativas por minuto.' })
@UseGuards(ThrottlerGuard)
@Controller('publico/orcamentos')
export class PublicoController {
  constructor(private readonly publico: PublicoService) {}

  @Get(':codigo')
  @ApiOperation({ summary: 'Orçamento que o cliente vê pelo link' })
  @ApiParam(PARAM_CODIGO)
  @ApiOkResponse({ type: OrcamentoPublicoDto })
  obter(@Param('codigo') codigo: string) {
    return this.publico.obter(codigo);
  }

  @Post(':codigo/aprovar')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cliente aprova o orçamento (a OS vai para Em execução)' })
  @ApiParam(PARAM_CODIGO)
  @ApiOkResponse({ type: OrcamentoPublicoDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto, description: 'Nome ou confirmação ausentes.' })
  @ApiConflictResponse({ type: ErroRespostaDto, description: 'Orçamento já respondido.' })
  aprovar(
    @Param('codigo') codigo: string,
    @Body() dto: AprovarOrcamentoDto,
    @Ip() ip: string,
    @Headers('user-agent') navegador?: string,
  ) {
    return this.publico.aprovar(codigo, dto.nome, { ip: ip ?? null, navegador: navegador ?? null });
  }

  @Post(':codigo/recusar')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cliente recusa o orçamento (a OS volta para Aberta)' })
  @ApiParam(PARAM_CODIGO)
  @ApiOkResponse({ type: OrcamentoPublicoDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto, description: 'Nome ou motivo ausentes.' })
  @ApiConflictResponse({ type: ErroRespostaDto, description: 'Orçamento já respondido.' })
  recusar(
    @Param('codigo') codigo: string,
    @Body() dto: RecusarOrcamentoDto,
    @Ip() ip: string,
    @Headers('user-agent') navegador?: string,
  ) {
    return this.publico.recusar(codigo, dto.nome, dto.motivo, { ip: ip ?? null, navegador: navegador ?? null });
  }
}
