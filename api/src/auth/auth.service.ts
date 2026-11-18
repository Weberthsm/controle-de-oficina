import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { timingSafeEqual } from 'node:crypto';
import { LoginDto } from './dto/login.dto';
import { TokenRespostaDto } from './dto/token-resposta.dto';

export interface UsuarioToken {
  sub: string;
  nome: string;
}

export const VALIDADE_TOKEN = '8h';

function iguais(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/**
 * Login e usuários estão fora do escopo do produto: existe apenas um usuário de
 * demonstração, usado para obter o token JWT que protege a API.
 */
@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  login(dto: LoginDto): TokenRespostaDto {
    const usuario = process.env.USUARIO_DEMO ?? 'atendente';
    const senha = process.env.SENHA_DEMO ?? 'oficina123';
    if (!iguais(dto.usuario, usuario) || !iguais(dto.senha, senha)) {
      throw new UnauthorizedException({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Usuário ou senha inválidos.',
      });
    }
    const payload: UsuarioToken = { sub: usuario, nome: 'Atendente da oficina' };
    return {
      accessToken: this.jwt.sign(payload),
      tokenType: 'Bearer',
      expiresIn: VALIDADE_TOKEN,
      usuario: { login: usuario, nome: payload.nome },
    };
  }
}
