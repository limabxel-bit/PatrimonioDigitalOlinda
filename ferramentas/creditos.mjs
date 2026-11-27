// Preenche autor e licença das fotos do Wikimedia Commons usadas nos arquivos dados/*.json.
// Uso: node ferramentas/creditos.mjs
// Procura todo objeto com o campo "commons" (nome do arquivo no Commons) e grava
// "autor", "licenca" e "licencaUrl". Avisa se algum arquivo não existir no Commons.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const PASTA = new URL('../dados/', import.meta.url).pathname;
const API = 'https://commons.wikimedia.org/w/api.php';

function coletar(no, lista) {
  if (Array.isArray(no)) no.forEach((x) => coletar(x, lista));
  else if (no && typeof no === 'object') {
    if (typeof no.commons === 'string') lista.push(no);
    Object.values(no).forEach((x) => coletar(x, lista));
  }
}

const semTags = (html) => String(html || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function consultar(nomes) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo',
    iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
    titles: nomes.map((n) => 'File:' + n).join('|'),
  });
  const r = await fetch(`${API}?${params}`, { headers: { 'User-Agent': 'patrimonio-digital-olinda/0.1 (ferramenta de créditos)' } });
  if (!r.ok) throw new Error(`Commons respondeu ${r.status}`);
  const d = await r.json();
  const normal = new Map((d.query.normalized || []).map((n) => [n.to, n.from]));
  const res = new Map();
  for (const p of d.query.pages) {
    const pedido = (normal.get(p.title) || p.title).replace(/^File:/, '');
    if (p.missing || !p.imageinfo) { res.set(pedido, null); continue; }
    const m = p.imageinfo[0].extmetadata || {};
    res.set(pedido, {
      autor: semTags(m.Artist?.value) || 'Autor desconhecido',
      licenca: semTags(m.LicenseShortName?.value) || 'ver página do arquivo',
      licencaUrl: m.LicenseUrl?.value || '',
    });
  }
  return res;
}

const arquivos = (await readdir(PASTA)).filter((f) => f.endsWith('.json'));
const docs = [];
const fotos = [];
for (const f of arquivos) {
  const caminho = join(PASTA, f);
  const json = JSON.parse(await readFile(caminho, 'utf8'));
  const lista = [];
  coletar(json, lista);
  docs.push({ caminho, json, lista });
  fotos.push(...lista);
}

const nomes = [...new Set(fotos.map((f) => f.commons))];
const info = new Map();
for (let i = 0; i < nomes.length; i += 40) {
  for (const [k, v] of await consultar(nomes.slice(i, i + 40))) info.set(k, v);
}

let faltando = 0;
for (const foto of fotos) {
  const dado = info.get(foto.commons);
  if (!dado) { faltando++; console.warn('Não encontrado no Commons:', foto.commons); continue; }
  Object.assign(foto, dado);
}
for (const d of docs) {
  if (d.lista.length) await writeFile(d.caminho, JSON.stringify(d.json, null, 2) + '\n');
}
console.log(`${nomes.length} fotos do Commons conferidas, ${faltando} não encontradas.`);
process.exitCode = faltando ? 1 : 0;
