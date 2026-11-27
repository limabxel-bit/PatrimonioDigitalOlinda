import { carregarVarios } from '../dados.js';
import { esc } from '../util.js';
import { definirTitulo, figura, ligarFotos, listaFatos, listaFontes, paragrafos } from '../ui.js';
import { criarMapa } from '../mapa.js';

// #/cidade/nome rola até a seção "nome".
export const ancoraPorId = true;

export async function render(main) {
  definirTitulo('A cidade');
  const { cidade } = await carregarVarios('cidade');
  const fotos = cidade.fotos || [];

  main.innerHTML = `
    <section class="pagina">
      <h1>A cidade de Olinda</h1>
      <p class="introducao">${esc(cidade.introducao)}</p>
      <div class="numeros-cidade">
        ${cidade.numeros.map((n) => `<div><strong>${esc(n.valor)}</strong><span>${esc(n.rotulo)}</span></div>`).join('')}
      </div>
      <div class="fotos-cidade">
        ${fotos.map((f, i) => figura(f, { tamanho: i === 0 ? 'grande' : 'pequena', grupo: 'cidade', indice: i, classe: i === 0 ? 'principal' : '' })).join('')}
      </div>
      <nav class="fichas indice-cidade" aria-label="Assuntos desta página">
        ${cidade.secoes.map((s) => `<a href="#/cidade/${esc(s.id)}" style="--cor:${esc(s.cor)}">${esc(s.titulo)}</a>`).join('')}
      </nav>
    </section>
    ${cidade.secoes.map((s) => `
      <section class="pagina secao-cidade" id="${esc(s.id)}" style="--cor:${esc(s.cor)}">
        <h2>${esc(s.titulo)}</h2>
        <div class="${s.mapa || s.fatos ? 'secao-grade' : ''}">
          <div>
            ${paragrafos(s.texto)}
            ${s.lista ? `<ul class="lista-cidade">${s.lista.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
            ${s.curiosidade ? `<aside class="curiosidade"><strong>Curiosidade</strong><p>${esc(s.curiosidade)}</p></aside>` : ''}
            ${s.link ? `<p><a href="${esc(s.link.url)}">${esc(s.link.texto)} →</a></p>` : ''}
          </div>
          ${s.mapa || s.fatos ? `<div>
            ${s.mapa ? '<div class="mapa pequeno" role="region" aria-label="Mapa de Olinda"></div>' : ''}
            ${listaFatos(s.fatos)}
          </div>` : ''}
        </div>
      </section>`).join('')}
    <section class="pagina estreita">${listaFontes(cidade.fontes)}</section>`;

  ligarFotos(main, { cidade: fotos });
  const el = main.querySelector('.mapa');
  const ctrl = el ? criarMapa(el, { zoom: 13, rolagem: false }) : null;
  return () => ctrl?.mapa.remove();
}
