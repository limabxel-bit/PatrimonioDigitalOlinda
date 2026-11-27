import { carregarVarios } from '../dados.js';
import { definirTitulo } from '../ui.js';
import { renderSecoes } from './secoes.js';

// #/visite/acessibilidade rola até a seção "acessibilidade".
export const ancoraPorId = true;

export async function render(main) {
  definirTitulo('Planeje a visita');
  const { visite } = await carregarVarios('visite');
  return renderSecoes(main, visite, 'visite');
}
