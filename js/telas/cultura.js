import { carregarVarios } from '../dados.js';
import { esc } from '../util.js';
import { definirTitulo, figura, ligarFotos, listaFatos, listaFontes, paragrafos } from '../ui.js';

// #/cultura/frevo rola até a seção "frevo".
export const ancoraPorId = true;

const CORES = ['#e0607e', '#f2b632', '#2b6cb0', '#2e9e6b', '#c8553d', '#8a6bbf'];

export async function render(main) {
  definirTitulo('Cultura');
  const { cultura } = await carregarVarios('cultura');
  const grupos = {};

  main.innerHTML = `
    <section class="pagina">
      <h1>Cultura</h1>
      <p class="introducao">O patrimônio de Olinda também é feito de música, dança, festa e trabalho de artesãos. Conheça as tradições que dão vida às ladeiras.</p>
      <nav class="fichas" aria-label="Assuntos">
        ${cultura.itens.map((c, i) => `<a href="#/cultura/${esc(c.id)}" style="--cor:${CORES[i % CORES.length]}">${esc(c.nome)}</a>`).join('')}
      </nav>
    </section>
    ${cultura.itens.map((c, i) => {
      grupos[c.id] = c.fotos || [];
      return `
      <section class="pagina bloco-cultura" id="${esc(c.id)}" style="--cor:${CORES[i % CORES.length]}">
        <div class="bloco-texto">
          <h2>${esc(c.nome)}</h2>
          <p class="subtitulo">${esc(c.resumo)}</p>
          ${listaFatos(c.fatos)}
          ${paragrafos(c.texto)}
          ${c.curiosidade ? `<aside class="curiosidade"><strong>Curiosidade</strong><p>${esc(c.curiosidade)}</p></aside>` : ''}
          ${c.patrimonio ? `<p><a href="#/patrimonio/${esc(c.patrimonio)}">Ver o lugar no patrimônio →</a></p>` : ''}
          ${listaFontes(c.fontes)}
        </div>
        <div class="bloco-fotos">
          ${(c.fotos || []).map((f, j) => figura(f, { tamanho: j === 0 ? 'grande' : 'pequena', grupo: c.id, indice: j, classe: j === 0 ? 'principal' : '' })).join('')}
        </div>
      </section>`;
    }).join('')}`;

  ligarFotos(main, grupos);
}
