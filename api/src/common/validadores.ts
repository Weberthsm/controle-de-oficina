import { Transform } from 'class-transformer';
import { registerDecorator, ValidationOptions } from 'class-validator';
import { anoValido, MENSAGENS, placaValida, whatsappValido } from './regras-negocio';

function criarDecorador(nome: string, validar: (valor: unknown) => boolean, mensagem: string | (() => string)) {
  return (opcoes?: ValidationOptions): PropertyDecorator =>
    (alvo: object, propriedade: string | symbol) => {
      registerDecorator({
        name: nome,
        target: alvo.constructor,
        propertyName: propriedade as string,
        options: { message: typeof mensagem === 'function' ? () => mensagem() : mensagem, ...opcoes },
        validator: { validate: (valor: unknown) => validar(valor) },
      });
    };
}

/** RN-01.1, RN-01.2, RN-01.3 */
export const IsPlaca = criarDecorador('isPlaca', placaValida, MENSAGENS.PLACA_INVALIDA);

/** RN-01.9 */
export const IsAnoVeiculo = criarDecorador('isAnoVeiculo', anoValido, MENSAGENS.ANO_INVALIDO);

/** RN-01.10 */
export const IsWhatsapp = criarDecorador('isWhatsapp', whatsappValido, MENSAGENS.WHATSAPP_INVALIDO);

/** Remove espaços do início e do fim de textos (campo só com espaços conta como vazio) */
export const Aparar = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
