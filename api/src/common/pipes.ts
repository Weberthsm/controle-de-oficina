import { Injectable, ParseIntPipe, PipeTransform } from '@nestjs/common';
import { requisicaoInvalida } from './erros';
import { MENSAGENS, normalizarPlaca, placaValida } from './regras-negocio';

/** Valida a placa recebida na URL e devolve a placa normalizada (maiúsculas, sem hífen) */
@Injectable()
export class PlacaPipe implements PipeTransform<string, string> {
  transform(valor: string): string {
    if (!placaValida(valor)) throw requisicaoInvalida(MENSAGENS.PLACA_INVALIDA, { placa: MENSAGENS.PLACA_INVALIDA });
    return normalizarPlaca(valor);
  }
}

/** Converte o número da OS recebido na URL */
export const NumeroOSPipe = new ParseIntPipe({
  exceptionFactory: () => requisicaoInvalida(MENSAGENS.NUMERO_OS_INVALIDO),
});
