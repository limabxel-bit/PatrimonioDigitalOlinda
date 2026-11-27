import { carregarVarios } from '../dados.js';
import { esc, filtrarItens } from '../util.js';
import { cartaoLugar, definirTitulo, figura, ligarFotos, listaFatos, listaFontes, paragrafos } from '../ui.js';
import { criarMapa } from '../mapa.js';

export async function render(main, [id], query) {
  const { patrimonio, roteiros } = await carregarVarios('patrimonio', 'roteiros');
  if (id) return detalhe(main, patrimonio, roteiros, id);
  return lista(main, patrimonio, query);
}

function lista(main, patrimonio, query) {
  definirTitulo('Patrimônio');
  const tipos = patrimonio.tipos;
  let estado = { busca: query.busca || '', tipo: tipos.some((t) => t.id === query.tipo) ? query.tipo : '' };

  main.innerHTML = `
    <section class="pagina">
      <h1>Patrimônio</h1>
      <p class="introducao">Igrejas e conventos, monumentos, casarios e ladeiras do Sítio Histórico de Olinda.</p>
      <div class="filtros">
        <label class="busca">
          <span class="visualmente-oculto">Buscar</span>
          <input type="search" placeholder="Buscar por nome ou assunto…" value="${esc(estado.busca)}">
        </label>
        <div class="fichas" role="group" aria-label="Filtrar por tipo">
          <button type="button" data-tipo="">Todos</button>
          ${tipos.map((t) => `<button type="button" data-tipo="${esc(t.id)}" style="--cor:${esc(t.cor)}">${esc(t.nome)}</button>`).join('')}
        </div>
      </div>
      <p class="contagem" aria-live="polite"></p>
      <div class="grade"></div>
    </section>`;

  const grade = main.querySelector('.grade');
  const contagem = main.querySelector('.contagem');
  const atualizar = () => {
    const itens = filtrarItens(patrimonio.itens, estado);
    grade.innerHTML = itens.map((i) => cartaoLugar(i, tipos)).join('') ||
      '<p class="vazio">Nenhum lugar encontrado. Tente outra palavra.</p>';
    contagem.textContent = `${itens.length} ${itens.length === 1 ? 'lugar' : 'lugares'}`;
    main.querySelectorAll('[data-tipo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tipo === estado.tipo)));
    const params = new URLSearchParams();
    if (estado.tipo) params.set('tipo', estado.tipo);
    if (estado.busca) params.set('busca', estado.busca);
    const novo = '#/patrimonio' + (params.size ? `?${params}` : '');
    if (location.hash !== novo) history.replaceState(null, '', novo);
  };
  main.querySelector('input').addEventListener('input', (ev) => { estado = { ...estado, busca: ev.target.value }; atualizar(); });
  main.querySelector('.fichas').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tipo]');
    if (b) { estado = { ...estado, tipo: b.dataset.tipo }; atualizar(); }
  });
  atualizar();
}

function detalhe(main, patrimonio, roteiros, id) {
  const item = patrimonio.itens.find((i) => i.id === id);
  if (!item) {
    definirTitulo('Não encontrado');
    main.innerHTML = `<section class="pagina estreita"><h1>Lugar não encontrado</h1><p><a href="#/patrimonio">Ver todos os lugares</a></p></section>`;
    return;
  }
  definirTitulo(item.nome);
  const tipo = patrimonio.tipos.find((t) => t.id === item.tipo);
  const fotos = item.fotos || [];
  const temLocal = Number.isFinite(item.lat) && Number.isFinite(item.lon);
  const nosRoteiros = roteiros.itens.filter((r) => r.paradas.some((p) => p.id === item.id));
  const mesmoTipo = patrimonio.itens.filter((i) => i.tipo === item.tipo);
  const pos = mesmoTipo.indexOf(item);
  const anterior = mesmoTipo[(pos - 1 + mesmoTipo.length) % mesmoTipo.length];
  const proximo = mesmoTipo[(pos + 1) % mesmoTipo.length];

  main.innerHTML = `
    <article class="pagina detalhe" style="--cor:${esc(tipo?.cor || '#c8553d')}">
      <nav class="trilha" aria-label="Você está em">
        <a href="#/patrimonio">Patrimônio</a> ›
        <a href="#/patrimonio?tipo=${esc(item.tipo)}">${esc(tipo?.nome || '')}</a>
      </nav>
      <header class="detalhe-topo">
        <span class="etiqueta">${esc(tipo?.nome || '')}</span>
        <h1>${esc(item.nome)}</h1>
        ${item.subtitulo ? `<p class="subtitulo">${esc(item.subtitulo)}</p>` : ''}
      </header>
      ${item.confirmar ? `<p class="aviso">⚠️ ${esc(item.confirmar)}</p>` : ''}
      <div class="detalhe-grade">
        <div class="detalhe-fotos">
          ${figura(fotos[0], { classe: 'principal', grupo: 'item', indice: 0, carregar: 'eager' })}
          ${fotos.length > 1 ? `<div class="miniaturas">${fotos.slice(1).map((f, i) => figura(f, { tamanho: 'pequena', grupo: 'item', indice: i + 1 })).join('')}</div>` : ''}
        </div>
        <div class="detalhe-texto">
          ${listaFatos(item.fatos)}
          ${paragrafos(item.texto)}
          ${item.curiosidade ? `<aside class="curiosidade"><strong>Curiosidade</strong><p>${esc(item.curiosidade)}</p></aside>` : ''}
          ${nosRoteiros.length ? `<p class="nos-roteiros">Faz parte do roteiro: ${nosRoteiros.map((r) => `<a href="#/roteiros/${esc(r.id)}">${esc(r.nome)}</a>`).join(', ')}</p>` : ''}
        </div>
      </div>
      <section class="detalhe-mapa">
        <h2>Onde fica</h2>
        ${item.endereco ? `<p class="endereco"><strong>Endereço:</strong> ${esc(item.endereco)}</p>` : ''}
        ${temLocal
          ? `<div class="mapa pequeno" role="region" aria-label="Mapa de ${esc(item.nome)}"></div>
             <p><a href="#/mapa?foco=${esc(item.id)}">Ver no mapa completo →</a> ·
             <a href="https://www.openstreetmap.org/?mlat=${item.lat}&mlon=${item.lon}#map=18/${item.lat}/${item.lon}" target="_blank" rel="noopener">Abrir no OpenStreetMap</a></p>`
          : `<p>${esc(item.localizacao || 'Localização a definir.')}</p>`}
      </section>
      ${listaFontes(item.fontes)}
      <nav class="vizinhos" aria-label="Outros lugares do mesmo tipo">
        <a href="#/patrimonio/${esc(anterior.id)}">‹ ${esc(anterior.nome)}</a>
        <a href="#/patrimonio/${esc(proximo.id)}">${esc(proximo.nome)} ›</a>
      </nav>
    </article>`;

  ligarFotos(main, { item: fotos });
  if (temLocal) {
    const m = criarMapa(main.querySelector('.mapa'), {
      pontos: [{ ...item, cor: tipo?.cor, foto: fotos[0] }],
      rolagem: false,
    });
    return () => m?.mapa.remove();
  }
}
