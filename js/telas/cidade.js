import { carregarVarios } from '../dados.js';
import { definirTitulo } from '../ui.js';
import { renderSecoes } from './secoes.js';

// #/cidade/nome rola até a seção "nome".
export const ancoraPorId = true;

export async function render(main) {
  definirTitulo('A cidade');
  const { cidade } = await carregarVarios('cidade');
  return renderSecoes(main, { titulo: 'A cidade de Olinda', ...cidade }, 'cidade');
}
