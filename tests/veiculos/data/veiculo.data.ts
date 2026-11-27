import { randomInt } from 'node:crypto';

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const letra = () => LETRAS[randomInt(LETRAS.length)];
const digito = () => String(randomInt(10));

/**
 * Placa Mercosul aleatória (ex.: TQK4B27).
 * Começa com T para não colidir com as placas dos dados de teste da API.
 */
export function gerarPlaca(): string {
  return `T${letra()}${letra()}${digito()}${letra()}${digito()}${digito()}`;
}

export function novoVeiculo(dados: Partial<VeiculoNovo> = {}): VeiculoNovo {
  return {
    placa: gerarPlaca(),
    modelo: 'VW Gol 1.0',
    ano: 2020,
    cliente: 'Cliente de Teste',
    whatsapp: '(11) 98765-4321',
    ...dados,
  };
}

export interface VeiculoNovo {
  placa: string;
  modelo: string;
  ano: number;
  cliente: string;
  whatsapp: string;
}
