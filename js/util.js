// Funções puras (sem DOM), usadas pelas telas e pelos testes.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapa texto para inserir em HTML. */
export function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

/** Minúsculas e sem acentos, para busca. */
export function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Filtra itens do patrimônio por tipo e por texto (nome, subtítulo, resumo e texto). */
export function filtrarItens(itens, { busca = '', tipo = '' } = {}) {
  const termos = normalizar(busca).split(/\s+/).filter(Boolean);
  return itens.filter((item) => {
    if (tipo && item.tipo !== tipo) return false;
    if (!termos.length) return true;
    const alvo = normalizar([item.nome, item.subtitulo, item.resumo, ...(item.texto || [])].join(' '));
    return termos.every((t) => alvo.includes(t));
  });
}

/** Endereço da imagem. Fotos locais têm duas versões: grande (.jpg) e pequena (-p.jpg). */
export function urlFoto(foto, tamanho = 'grande') {
  if (!foto) return '';
  const pequena = tamanho === 'pequena';
  if (foto.arquivo) return foto.arquivo + (pequena ? '-p.jpg' : '.jpg');
  if (foto.commons) {
    return 'https://commons.wikimedia.org/wiki/Special:FilePath/' +
      encodeURIComponent(foto.commons) + '?width=' + (pequena ? 640 : 1280);
  }
  return '';
}

/** Página da foto no Wikimedia Commons (vazio para fotos do projeto). */
export function paginaFoto(foto) {
  if (!foto?.commons) return '';
  return 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(foto.commons.replace(/ /g, '_'));
}

/** Texto curto de crédito da foto. */
export function textoCredito(foto) {
  if (!foto) return '';
  if (foto.commons) {
    return `${foto.autor || 'Autor desconhecido'} · ${foto.licenca || 'licença no Commons'} · Wikimedia Commons`;
  }
  return foto.autor || 'Acervo do projeto';
}

/** Distância em km entre dois pontos {lat, lon} (fórmula de Haversine). */
export function distanciaKm(a, b) {
  const R = 6371;
  const rad = (g) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Soma das distâncias, em linha reta, entre pontos seguidos. */
export function distanciaPercurso(pontos) {
  let total = 0;
  for (let i = 1; i < pontos.length; i++) total += distanciaKm(pontos[i - 1], pontos[i]);
  return total;
}

/** "850 m" ou "1,4 km". */
export function formatarDistancia(km) {
  if (km < 1) return `${Math.round((km * 1000) / 10) * 10} m`;
  return `${km.toFixed(1).replace('.', ',')} km`;
}

/** Monta a lista de fotos da galeria, com o tema e o link de onde cada foto vem. */
export function fotosDaGaleria({ patrimonio, cultura, galeria }) {
  const lista = [];
  const vistos = new Set();
  const chave = (f) => f.arquivo || f.commons;
  const nomeTipo = Object.fromEntries((patrimonio.tipos || []).map((t) => [t.id, t.nome]));
  const add = (foto, tema, link, titulo) => {
    const k = chave(foto);
    if (!k || vistos.has(k)) return;
    vistos.add(k);
    lista.push({ ...foto, tema, link, titulo });
  };
  for (const item of patrimonio.itens) {
    for (const f of item.fotos || []) add(f, nomeTipo[item.tipo] || 'Patrimônio', `#/patrimonio/${item.id}`, item.nome);
  }
  for (const item of cultura.itens) {
    for (const f of item.fotos || []) add(f, 'Cultura', `#/cultura/${item.id}`, item.nome);
  }
  for (const f of galeria.extras || []) add(f, f.tema || 'Outras', '', '');
  return lista;
}

/** Lê "#/caminho/id?chave=valor" e devolve { partes, query }. */
export function lerRota(hash) {
  const semPrefixo = String(hash || '').replace(/^#\/?/, '');
  const [caminho, busca = ''] = semPrefixo.split('?');
  const partes = caminho.split('/').filter(Boolean).map(decodeURIComponent);
  const query = Object.fromEntries(new URLSearchParams(busca));
  return { partes, query };
}
