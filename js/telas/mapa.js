import { carregarVarios } from '../dados.js';
import { esc } from '../util.js';
import { definirTitulo } from '../ui.js';
import { criarMapa } from '../mapa.js';

export async function render(main, _partes, query) {
  definirTitulo('Mapa interativo');
  const { patrimonio } = await carregarVarios('patrimonio');
  const tipos = patrimonio.tipos;
  const corDo = Object.fromEntries(tipos.map((t) => [t.id, t.cor]));
  const noMapa = patrimonio.itens.filter((i) => Number.isFinite(i.lat) && Number.isFinite(i.lon));
  const ativos = new Set(tipos.map((t) => t.id));

  main.innerHTML = `
    <section class="pagina larga">
      <h1>Mapa interativo</h1>
      <p class="introducao">Toque num marcador para ver o lugar. Use os botões para mostrar ou esconder cada tipo.</p>
      <div class="fichas" role="group" aria-label="Tipos no mapa">
        ${tipos.map((t) => `<button type="button" data-tipo="${esc(t.id)}" aria-pressed="true" style="--cor:${esc(t.cor)}"><span class="bolinha"></span>${esc(t.nome)}</button>`).join('')}
      </div>
      <div class="mapa-layout">
        <div class="mapa grande" role="region" aria-label="Mapa do Sítio Histórico de Olinda"></div>
        <ol class="mapa-lista"></ol>
      </div>
    </section>`;

  const ctrl = criarMapa(main.querySelector('.mapa'), {
    pontos: noMapa.map((i) => ({ ...i, cor: corDo[i.tipo], foto: i.fotos?.[0] })),
  });
  const listaEl = main.querySelector('.mapa-lista');

  const atualizar = () => {
    const visiveis = noMapa.filter((i) => ativos.has(i.tipo));
    listaEl.innerHTML = visiveis.map((i) => `
      <li style="--cor:${esc(corDo[i.tipo])}">
        <button type="button" data-id="${esc(i.id)}"><span class="bolinha"></span>${esc(i.nome)}</button>
      </li>`).join('');
    if (ctrl) {
      for (const i of noMapa) {
        const m = ctrl.marcadores.get(i.id);
        if (ativos.has(i.tipo)) m.addTo(ctrl.mapa);
        else m.remove();
      }
    }
    main.querySelectorAll('[data-tipo]').forEach((b) => b.setAttribute('aria-pressed', String(ativos.has(b.dataset.tipo))));
  };

  main.querySelector('.fichas').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tipo]');
    if (!b) return;
    if (ativos.has(b.dataset.tipo)) ativos.delete(b.dataset.tipo);
    else ativos.add(b.dataset.tipo);
    atualizar();
  });

  const focar = (id) => {
    const item = noMapa.find((i) => i.id === id);
    if (!item) return;
    if (!ctrl) { location.hash = `#/patrimonio/${id}`; return; }
    ctrl.mapa.setView([item.lat, item.lon], 18);
    ctrl.marcadores.get(id)?.openPopup();
    main.querySelector('.mapa').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  listaEl.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-id]');
    if (b) focar(b.dataset.id);
  });

  atualizar();
  if (query.foco) setTimeout(() => focar(query.foco), 100);
  return () => ctrl?.mapa.remove();
}
