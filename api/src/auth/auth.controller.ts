import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ErroRespostaDto } from '../common/erro-resposta.dto';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { TokenRespostaDto } from './dto/token-resposta.dto';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Obtém o token de acesso',
    description: 'Usuário de demonstração: atendente / oficina123. Use o token no botão "Authorize".',
  })
  @ApiOkResponse({ type: TokenRespostaDto })
  @ApiBadRequestResponse({ type: ErroRespostaDto, description: 'Usuário ou senha não informados.' })
  @ApiUnauthorizedResponse({ type: ErroRespostaDto, description: 'Usuário ou senha inválidos.' })
  login(@Body() dto: LoginDto): TokenRespostaDto {
    return this.auth.login(dto);
  }
}
