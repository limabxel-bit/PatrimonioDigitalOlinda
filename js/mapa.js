// Mapa com Leaflet + OpenStreetMap. Se o Leaflet não carregar (sem internet), mostra um aviso.
import { esc, urlFoto } from './util.js';

export const CENTRO_OLINDA = [-8.0147, -34.8510];

export function leafletDisponivel() {
  return typeof window !== 'undefined' && typeof window.L !== 'undefined';
}

/**
 * Cria um mapa dentro de `el`.
 * pontos: [{ id, nome, lat, lon, cor, resumo, foto, numero }]
 * rota: true para ligar os pontos com uma linha (roteiros).
 */
export function criarMapa(el, { pontos = [], rota = false, corRota = '#c8553d', zoom = 16, rolagem = true } = {}) {
  if (!leafletDisponivel()) {
    el.innerHTML = '<p class="aviso-mapa">O mapa precisa de internet para carregar. A lista de lugares continua disponível abaixo.</p>';
    return null;
  }
  const L = window.L;
  const mapa = L.map(el, { scrollWheelZoom: rolagem }).setView(CENTRO_OLINDA, zoom);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; colaboradores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);

  const marcadores = new Map();
  const validos = pontos.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
  if (rota && validos.length > 1) {
    L.polyline(validos.map((p) => [p.lat, p.lon]), { color: corRota, weight: 4, opacity: 0.8, dashArray: '8 8' }).addTo(mapa);
  }
  for (const p of validos) {
    const icone = L.divIcon({
      className: 'marcador',
      html: `<span style="--cor:${esc(p.cor || corRota)}">${p.numero ?? ''}</span>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
    });
    const m = L.marker([p.lat, p.lon], { icon: icone, title: p.nome, alt: p.nome }).addTo(mapa);
    m.bindPopup(
      `<div class="popup">${p.foto ? `<img src="${esc(urlFoto(p.foto, 'pequena'))}" alt="">` : ''}
        <strong>${esc(p.nome)}</strong>${p.resumo ? `<p>${esc(p.resumo)}</p>` : ''}
        <a href="#/patrimonio/${esc(p.id)}">Ver mais →</a></div>`,
      { maxWidth: 240 },
    );
    marcadores.set(p.id, m);
  }
  if (validos.length > 1) mapa.fitBounds(L.latLngBounds(validos.map((p) => [p.lat, p.lon])), { padding: [30, 30], maxZoom: 17 });
  else if (validos.length === 1) mapa.setView([validos[0].lat, validos[0].lon], 17);
  setTimeout(() => mapa.invalidateSize(), 50);
  return { mapa, marcadores };
}
