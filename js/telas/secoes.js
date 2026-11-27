// Página feita de seções coloridas (usada por "A cidade" e "Visite").
import { esc } from '../util.js';
import { figura, ligarFotos, listaFatos, listaFontes, paragrafos } from '../ui.js';
import { criarMapa } from '../mapa.js';

/**
 * dados: { titulo, introducao, numeros?, fotos?, secoes, fontes }
 * rota: "cidade" ou "visite" — usada nos links do índice (#/rota/secao).
 */
export function renderSecoes(main, dados, rota) {
  const fotos = dados.fotos || [];
  main.innerHTML = `
    <section class="pagina">
      <h1>${esc(dados.titulo)}</h1>
      <p class="introducao">${esc(dados.introducao)}</p>
      ${dados.numeros?.length ? `<div class="numeros-cidade">
        ${dados.numeros.map((n) => `<div><strong>${esc(n.valor)}</strong><span>${esc(n.rotulo)}</span></div>`).join('')}
      </div>` : ''}
      ${fotos.length ? `<div class="fotos-cidade">
        ${fotos.map((f, i) => figura(f, { tamanho: i === 0 ? 'grande' : 'pequena', grupo: rota, indice: i, classe: i === 0 ? 'principal' : '' })).join('')}
      </div>` : ''}
      <nav class="fichas indice-cidade" aria-label="Assuntos desta página">
        ${dados.secoes.map((s) => `<a href="#/${esc(rota)}/${esc(s.id)}" style="--cor:${esc(s.cor)}">${esc(s.titulo)}</a>`).join('')}
      </nav>
    </section>
    ${dados.secoes.map((s) => `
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
    <section class="pagina estreita">${listaFontes(dados.fontes)}</section>`;

  if (fotos.length) ligarFotos(main, { [rota]: fotos });
  const el = main.querySelector('.mapa');
  const ctrl = el ? criarMapa(el, { zoom: 13, rolagem: false }) : null;
  return () => ctrl?.mapa.remove();
}
