import {
  BadRequestException,
  ConflictException,
  GoneException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

/**
 * Todas as respostas de erro seguem o mesmo formato:
 * { statusCode, error, message, erros? }
 * onde "erros" relaciona o nome do campo à mensagem (usado pelo front-end).
 */
type ErrosDeCampo = Record<string, string>;

export function requisicaoInvalida(message: string, erros?: ErrosDeCampo) {
  return new BadRequestException({ statusCode: 400, error: 'Bad Request', message, ...(erros && { erros }) });
}

export function naoEncontrado(message: string, extras?: Record<string, unknown>) {
  return new NotFoundException({ statusCode: 404, error: 'Not Found', message, ...extras });
}

export function conflito(message: string, erros?: ErrosDeCampo) {
  return new ConflictException({ statusCode: 409, error: 'Conflict', message, ...(erros && { erros }) });
}

/** 410 — o recurso existiu, mas não está mais disponível (ex.: link vencido ou substituído) */
export function indisponivel(message: string) {
  return new GoneException({ statusCode: 410, error: 'Gone', message });
}

export function regraViolada(message: string, erros?: ErrosDeCampo) {
  return new UnprocessableEntityException({
    statusCode: 422,
    error: 'Unprocessable Entity',
    message,
    ...(erros && { erros }),
  });
}
