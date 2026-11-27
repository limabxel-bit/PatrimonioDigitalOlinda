import { carregarVarios } from '../dados.js';
import { esc } from '../util.js';
import { definirTitulo, listaFontes } from '../ui.js';

const CORES = ['#2b6cb0', '#c8553d', '#2e9e6b', '#d99a00', '#e0607e', '#8a6bbf'];

export async function render(main) {
  definirTitulo('Linha do tempo');
  const { linhaDoTempo } = await carregarVarios('linha-do-tempo');
  main.innerHTML = `
    <section class="pagina estreita">
      <h1>Linha do tempo</h1>
      <p class="introducao">Os principais momentos da história de Olinda, da fundação aos títulos de patrimônio.</p>
      <ol class="linha-tempo">
        ${linhaDoTempo.itens.map((e, i) => {
          const link = e.patrimonio ? `#/patrimonio/${e.patrimonio}` : e.cultura ? `#/cultura/${e.cultura}` : '';
          return `<li style="--cor:${CORES[i % CORES.length]}">
            <span class="ano">${esc(e.ano)}</span>
            <div class="evento">
              <h2>${esc(e.titulo)}</h2>
              <p>${esc(e.texto)}</p>
              ${link ? `<a href="${esc(link)}">Saiba mais →</a>` : ''}
            </div>
          </li>`;
        }).join('')}
      </ol>
      ${listaFontes(linhaDoTempo.fontes)}
    </section>`;
}
