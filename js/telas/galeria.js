import { carregarVarios } from '../dados.js';
import { esc, fotosDaGaleria, urlFoto } from '../util.js';
import { definirTitulo, ligarFotos } from '../ui.js';

export async function render(main, _partes, query) {
  definirTitulo('Galeria de fotos');
  const dados = await carregarVarios('patrimonio', 'cultura', 'galeria');
  const todas = fotosDaGaleria(dados);
  const temas = [...new Set(todas.map((f) => f.tema))];
  let tema = temas.includes(query.tema) ? query.tema : '';
  let soProjeto = query.origem === 'projeto';
  const grupos = { galeria: [] };

  main.innerHTML = `
    <section class="pagina larga">
      <h1>Galeria de fotos</h1>
      <p class="introducao">Fotos do acervo do projeto e de acervos abertos. Toque numa foto para ampliar e ver o crédito.</p>
      <div class="filtros">
        <div class="fichas" role="group" aria-label="Filtrar por tema">
          <button type="button" data-tema="">Todas</button>
          ${temas.map((t) => `<button type="button" data-tema="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
        <label class="alternar"><input type="checkbox" ${soProjeto ? 'checked' : ''}> Só fotos do projeto</label>
      </div>
      <p class="contagem" aria-live="polite"></p>
      <div class="mosaico"></div>
    </section>`;

  const mosaico = main.querySelector('.mosaico');
  const atualizar = () => {
    const fotos = todas.filter((f) => (!tema || f.tema === tema) && (!soProjeto || f.arquivo));
    grupos.galeria = fotos;
    mosaico.innerHTML = fotos.map((f, i) => `
      <button type="button" class="mosaico-item" data-foto-grupo="galeria" data-foto-indice="${i}">
        <img src="${esc(urlFoto(f, 'pequena'))}" alt="${esc(f.legenda || '')}" loading="lazy" decoding="async">
        <span>${esc(f.legenda || f.titulo || '')}</span>
      </button>`).join('') || '<p class="vazio">Nenhuma foto neste filtro.</p>';
    main.querySelector('.contagem').textContent = `${fotos.length} fotos`;
    main.querySelectorAll('[data-tema]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tema === tema)));
  };
  main.querySelector('.fichas').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tema]');
    if (b) { tema = b.dataset.tema; atualizar(); }
  });
  main.querySelector('.alternar input').addEventListener('change', (ev) => { soProjeto = ev.target.checked; atualizar(); });
  ligarFotos(main, grupos);
  atualizar();
}
