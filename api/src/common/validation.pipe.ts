import { ValidationError, ValidationPipe } from '@nestjs/common';
import { requisicaoInvalida } from './erros';

/**
 * Escolhe uma mensagem por campo: primeiro "campo obrigatório", depois erro de tipo
 * (ex.: texto onde se espera número) e só então os limites (mínimo, máximo).
 */
function mensagemDoCampo(erro: ValidationError): string | undefined {
  const restricoes = erro.constraints ?? {};
  if (restricoes.whitelistValidation) return `O campo "${erro.property}" não é permitido.`;
  return (
    restricoes.isDefined ??
    restricoes.isNotEmpty ??
    restricoes.isNumber ??
    restricoes.isInt ??
    restricoes.isString ??
    Object.values(restricoes)[0]
  );
}

function coletarErros(erros: ValidationError[], prefixo = '', saida: Record<string, string> = {}) {
  for (const erro of erros) {
    const campo = prefixo ? `${prefixo}.${erro.property}` : erro.property;
    const mensagem = mensagemDoCampo(erro);
    if (mensagem) saida[campo] = mensagem;
    if (erro.children?.length) coletarErros(erro.children, campo, saida);
  }
  return saida;
}

export function criarValidationPipe() {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (erros) => {
      const campos = coletarErros(erros);
      return requisicaoInvalida(Object.values(campos)[0] ?? 'Dados inválidos.', campos);
    },
  });
}
