// Pedaços de interface usados por várias telas.
import { esc, urlFoto, paginaFoto, textoCredito } from './util.js';

const CORES_CASARIO = ['#f2b632', '#e0607e', '#2e9e6b', '#2b6cb0', '#c8553d', '#ee8434', '#8a6bbf', '#5bb8c9'];

/** Faixa decorativa de casinhas coloridas (SVG). */
export function faixaCasario(quantidade = 24, semente = 7) {
  let x = 0;
  let s = semente;
  const aleatorio = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const casas = [];
  for (let i = 0; i < quantidade; i++) {
    const largura = 34 + Math.round(aleatorio() * 18);
    const altura = 34 + Math.round(aleatorio() * 22);
    const cor = CORES_CASARIO[i % CORES_CASARIO.length];
    const topo = 60 - altura;
    const temSobrado = altura > 46;
    const janelas = temSobrado
      ? `<rect x="${x + 7}" y="${topo + 9}" width="7" height="9" rx="3" fill="#fff8" /><rect x="${x + largura - 14}" y="${topo + 9}" width="7" height="9" rx="3" fill="#fff8" />`
      : '';
    casas.push(
      `<rect x="${x}" y="${topo}" width="${largura}" height="${altura}" fill="${cor}" />` +
      `<rect x="${x - 1}" y="${topo - 4}" width="${largura + 2}" height="5" fill="${cor}" />` +
      `<rect x="${x - 1}" y="${topo - 4}" width="${largura + 2}" height="5" fill="#0002" />` +
      `<rect x="${x + largura / 2 - 5}" y="${60 - 16}" width="10" height="16" rx="5" fill="#0003" />` +
      janelas,
    );
    x += largura;
  }
  return `<svg class="faixa-casario" viewBox="0 0 ${x} 60" preserveAspectRatio="none" aria-hidden="true">${casas.join('')}</svg>`;
}

/** Imagem com crédito. Abre a foto grande ao clicar (via data-foto). */
export function figura(foto, { tamanho = 'grande', classe = '', grupo = '', indice = 0, carregar = 'lazy' } = {}) {
  if (!foto) return `<div class="foto-vazia ${classe}">${faixaCasario(6, 3)}<span>Foto a definir</span></div>`;
  return `<figure class="foto ${classe}">
    <button type="button" class="foto-botao" data-foto-grupo="${esc(grupo)}" data-foto-indice="${indice}" aria-label="Ampliar foto: ${esc(foto.legenda || '')}">
      <img src="${esc(urlFoto(foto, tamanho))}" alt="${esc(foto.legenda || '')}" loading="${carregar}" decoding="async">
    </button>
    <figcaption>${foto.legenda ? `<span>${esc(foto.legenda)}</span>` : ''}<small>Foto: ${creditoHtml(foto)}</small></figcaption>
  </figure>`;
}

export function creditoHtml(foto) {
  const pagina = paginaFoto(foto);
  return pagina
    ? `<a href="${esc(pagina)}" target="_blank" rel="noopener">${esc(textoCredito(foto))}</a>`
    : esc(textoCredito(foto));
}

/** Liga os botões [data-foto-grupo] de um contêiner ao visualizador de fotos. */
export function ligarFotos(raiz, grupos) {
  raiz.addEventListener('click', (ev) => {
    const botao = ev.target.closest('[data-foto-grupo]');
    if (!botao || !raiz.contains(botao)) return;
    const lista = grupos[botao.dataset.fotoGrupo];
    if (lista?.length) abrirVisualizador(lista, Number(botao.dataset.fotoIndice) || 0);
  });
}

let dialogo;
export function abrirVisualizador(lista, indice) {
  if (!dialogo) {
    dialogo = document.createElement('dialog');
    dialogo.className = 'visualizador';
    dialogo.innerHTML = `
      <button type="button" class="vis-fechar" aria-label="Fechar">×</button>
      <button type="button" class="vis-anterior" aria-label="Foto anterior">‹</button>
      <figure><img alt=""><figcaption></figcaption></figure>
      <button type="button" class="vis-proxima" aria-label="Próxima foto">›</button>`;
    document.body.append(dialogo);
    dialogo.addEventListener('click', (ev) => {
      if (ev.target === dialogo || ev.target.closest('.vis-fechar')) dialogo.close();
      else if (ev.target.closest('.vis-anterior')) mostrar(-1);
      else if (ev.target.closest('.vis-proxima')) mostrar(1);
    });
    dialogo.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowLeft') mostrar(-1);
      if (ev.key === 'ArrowRight') mostrar(1);
    });
  }
  dialogo._lista = lista;
  dialogo._indice = indice;
  mostrar(0);
  if (!dialogo.open) dialogo.showModal();
}

function mostrar(passo) {
  const lista = dialogo._lista;
  dialogo._indice = (dialogo._indice + passo + lista.length) % lista.length;
  const foto = lista[dialogo._indice];
  const img = dialogo.querySelector('img');
  img.src = urlFoto(foto, 'grande');
  img.alt = foto.legenda || '';
  dialogo.querySelector('figcaption').innerHTML =
    `${foto.legenda ? `<strong>${esc(foto.legenda)}</strong>` : ''}` +
    `<small>Foto: ${creditoHtml(foto)} · ${dialogo._indice + 1} de ${lista.length}</small>` +
    (foto.link ? ` <a class="vis-link" href="${esc(foto.link)}">Ver ${esc(foto.titulo || 'página')} →</a>` : '');
  const varias = lista.length > 1;
  dialogo.querySelector('.vis-anterior').hidden = !varias;
  dialogo.querySelector('.vis-proxima').hidden = !varias;
}

export function fecharVisualizador() {
  if (dialogo?.open) dialogo.close();
}

export function listaFontes(fontes) {
  if (!fontes?.length) return '';
  return `<section class="fontes"><h2>Fontes</h2><ul>${fontes
    .map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo)}</a></li>`)
    .join('')}</ul></section>`;
}

export function listaFatos(fatos) {
  if (!fatos?.length) return '';
  return `<dl class="fatos">${fatos.map((f) => `<div><dt>${esc(f.rotulo)}</dt><dd>${esc(f.valor)}</dd></div>`).join('')}</dl>`;
}

export function paragrafos(texto) {
  return (texto || []).map((p) => `<p>${esc(p)}</p>`).join('');
}

export function cartaoLugar(item, tipos) {
  const tipo = tipos.find((t) => t.id === item.tipo);
  const foto = item.fotos?.[0];
  return `<a class="cartao" href="#/patrimonio/${esc(item.id)}" style="--cor:${esc(tipo?.cor || '#c8553d')}">
    <div class="cartao-foto">${foto
      ? `<img src="${esc(urlFoto(foto, 'pequena'))}" alt="" loading="lazy" decoding="async">`
      : `<div class="foto-vazia">${faixaCasario(6, item.id.length)}<span>Foto a definir</span></div>`}</div>
    <div class="cartao-corpo">
      <span class="etiqueta">${esc(tipo?.nome || '')}</span>
      <h3>${esc(item.nome)}</h3>
      <p>${esc(item.resumo || '')}</p>
    </div>
  </a>`;
}

export function definirTitulo(titulo) {
  document.title = titulo ? `${titulo} · Patrimônio Digital de Olinda` : 'Patrimônio Digital de Olinda';
}
