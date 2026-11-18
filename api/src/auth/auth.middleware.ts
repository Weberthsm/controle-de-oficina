import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { NextFunction, Request, Response } from 'express';
import { UsuarioToken } from './auth.service';

export type RequisicaoAutenticada = Request & { usuario?: UsuarioToken };

function naoAutorizado(message: string) {
  return new UnauthorizedException({ statusCode: 401, error: 'Unauthorized', message });
}

/** Exige um token JWT válido no cabeçalho Authorization: Bearer <token> */
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly jwt: JwtService) {}

  use(req: RequisicaoAutenticada, _res: Response, next: NextFunction) {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) {
      throw naoAutorizado('Token ausente. Faça login e envie o cabeçalho Authorization: Bearer <token>.');
    }
    try {
      req.usuario = this.jwt.verify<UsuarioToken>(token);
    } catch {
      throw naoAutorizado('Token inválido ou expirado. Faça login novamente.');
    }
    next();
  }
}
