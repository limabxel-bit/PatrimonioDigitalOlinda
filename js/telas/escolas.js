import { carregarVarios } from '../dados.js';
import { esc } from '../util.js';
import { definirTitulo } from '../ui.js';

const CORES = ['#2b6cb0', '#e0607e', '#2e9e6b', '#d99a00', '#8a6bbf'];

export async function render(main) {
  definirTitulo('Para escolas');
  const { escolas } = await carregarVarios('escolas');
  main.innerHTML = `
    <section class="pagina">
      <h1>Para escolas</h1>
      <p class="introducao">${esc(escolas.introducao)}</p>
      <div class="grade atividades">
        ${escolas.itens.map((a, i) => `
          <article class="atividade" style="--cor:${CORES[i % CORES.length]}">
            <h2>${esc(a.titulo)}</h2>
            <ul class="info-roteiro">
              <li>👥 ${esc(a.publico)}</li>
              <li>⏱ ${esc(a.duracao)}</li>
            </ul>
            <p><strong>Objetivo:</strong> ${esc(a.objetivo)}</p>
            <ol>${a.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
            ${a.link ? `<a href="${esc(a.link)}">Abrir no site →</a>` : ''}
          </article>`).join('')}
      </div>
    </section>`;
}
