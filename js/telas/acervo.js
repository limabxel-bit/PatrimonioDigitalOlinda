import { carregarVarios } from '../dados.js';
import { esc } from '../util.js';
import { definirTitulo } from '../ui.js';

export async function render(main) {
  definirTitulo('Acervo e documentos');
  const { acervo } = await carregarVarios('acervo');
  main.innerHTML = `
    <section class="pagina estreita">
      <h1>Acervo e documentos</h1>
      <p class="introducao">Documentos oficiais, acervos de imagens e leituras para saber mais sobre Olinda.</p>
      ${acervo.grupos.map((g) => `
        <section class="grupo-acervo">
          <h2>${esc(g.nome)}</h2>
          <ul class="lista-acervo">
            ${g.itens.map((i) => `
              <li>
                <a href="${esc(i.url)}" target="_blank" rel="noopener"><strong>${esc(i.titulo)}</strong></a>
                <span class="etiqueta">${esc(i.tipo)}</span>
                <p>${esc(i.descricao)}</p>
              </li>`).join('')}
          </ul>
        </section>`).join('')}
      <p class="aviso">${esc(acervo.aviso)}</p>
    </section>`;
}
