// Confere os arquivos de conteúdo: campos obrigatórios, ids únicos, coordenadas dentro de Olinda,
// paradas de roteiro que existem, fotos locais que existem e créditos das fotos do Commons.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const ler = (nome) => JSON.parse(readFileSync(new URL(`../dados/${nome}.json`, import.meta.url), 'utf8'));
const raiz = new URL('../', import.meta.url).pathname;

const patrimonio = ler('patrimonio');
const cultura = ler('cultura');
const roteiros = ler('roteiros');
const linha = ler('linha-do-tempo');
const galeria = ler('galeria');
const acervo = ler('acervo');
const escolas = ler('escolas');
const cidade = ler('cidade');
const visite = ler('visite');

// Caixa que cobre o município de Olinda com folga.
const dentroDeOlinda = (i) => i.lat > -8.06 && i.lat < -7.95 && i.lon > -34.90 && i.lon < -34.82;

function todasAsFotos() {
  return [
    ...patrimonio.itens.flatMap((i) => i.fotos || []),
    ...cultura.itens.flatMap((i) => i.fotos || []),
    ...galeria.extras,
    ...cidade.fotos,
  ];
}

test('cidade: seções com id único, título e conteúdo; links internos', () => {
  assert.ok(cidade.introducao && cidade.numeros.length >= 4);
  const ids = cidade.secoes.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'id de seção repetido');
  for (const s of cidade.secoes) {
    assert.match(s.id, /^[a-z0-9-]+$/);
    assert.ok(s.titulo, `${s.id}: falta título`);
    assert.ok(s.texto?.length || s.lista?.length, `${s.id}: seção vazia`);
    if (s.link) assert.match(s.link.url, /^#\//, `${s.id}: link interno inválido`);
  }
  // As fotos da página da cidade também aparecem na galeria, para entrar nos créditos.
  const naGaleria = new Set(fotosGaleria().map((f) => f.arquivo || f.commons));
  for (const f of cidade.fotos) assert.ok(naGaleria.has(f.arquivo || f.commons), `foto da cidade fora da galeria: ${f.arquivo || f.commons}`);
});

function fotosGaleria() {
  return [
    ...patrimonio.itens.flatMap((i) => i.fotos || []),
    ...cultura.itens.flatMap((i) => i.fotos || []),
    ...galeria.extras,
  ];
}

test('patrimônio: ids únicos, tipos válidos e campos obrigatórios', () => {
  const tipos = new Set(patrimonio.tipos.map((t) => t.id));
  const ids = new Set();
  for (const item of patrimonio.itens) {
    assert.match(item.id, /^[a-z0-9-]+$/, `id inválido: ${item.id}`);
    assert.ok(!ids.has(item.id), `id repetido: ${item.id}`);
    ids.add(item.id);
    assert.ok(tipos.has(item.tipo), `${item.id}: tipo desconhecido ${item.tipo}`);
    assert.ok(item.nome && item.resumo, `${item.id}: falta nome ou resumo`);
    assert.ok(Array.isArray(item.texto) && item.texto.length, `${item.id}: falta texto`);
    assert.ok(Array.isArray(item.fotos), `${item.id}: fotos deve ser uma lista`);
    assert.ok(item.fontes?.length, `${item.id}: falta fonte`);
  }
});

test('patrimônio: coordenadas dentro de Olinda (ou aviso de localização)', () => {
  for (const item of patrimonio.itens) {
    if (item.lat === undefined) {
      assert.ok(item.localizacao, `${item.id}: sem coordenadas e sem aviso de localização`);
      continue;
    }
    assert.ok(dentroDeOlinda(item), `${item.id}: coordenadas fora de Olinda (${item.lat}, ${item.lon})`);
  }
});

test('roteiros: todas as paradas existem e têm coordenadas', () => {
  const porId = new Map(patrimonio.itens.map((i) => [i.id, i]));
  for (const r of roteiros.itens) {
    assert.ok(r.paradas.length >= 3, `${r.id}: poucas paradas`);
    for (const p of r.paradas) {
      const item = porId.get(p.id);
      assert.ok(item, `${r.id}: parada inexistente ${p.id}`);
      assert.ok(Number.isFinite(item.lat), `${r.id}: parada ${p.id} sem coordenadas`);
    }
  }
});

test('linha do tempo: em ordem e com links válidos', () => {
  const anos = linha.itens.map((e) => Number(e.ano));
  assert.deepEqual(anos, [...anos].sort((a, b) => a - b), 'anos fora de ordem');
  const idsPatrimonio = new Set(patrimonio.itens.map((i) => i.id));
  const idsCultura = new Set(cultura.itens.map((i) => i.id));
  for (const e of linha.itens) {
    if (e.patrimonio) assert.ok(idsPatrimonio.has(e.patrimonio), `${e.ano}: ${e.patrimonio} não existe`);
    if (e.cultura) assert.ok(idsCultura.has(e.cultura), `${e.ano}: ${e.cultura} não existe`);
  }
});

test('cultura: ids únicos e links para o patrimônio válidos', () => {
  const ids = cultura.itens.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  const idsPatrimonio = new Set(patrimonio.itens.map((i) => i.id));
  for (const c of cultura.itens) {
    if (c.patrimonio) assert.ok(idsPatrimonio.has(c.patrimonio), `${c.id}: ${c.patrimonio} não existe`);
  }
});

test('fotos: as locais existem nas duas versões e as do Commons têm crédito', () => {
  for (const f of todasAsFotos()) {
    assert.ok(f.legenda, `foto sem legenda: ${f.arquivo || f.commons}`);
    if (f.arquivo) {
      assert.ok(existsSync(raiz + f.arquivo + '.jpg'), `falta ${f.arquivo}.jpg`);
      assert.ok(existsSync(raiz + f.arquivo + '-p.jpg'), `falta ${f.arquivo}-p.jpg`);
      assert.ok(f.autor, `${f.arquivo}: falta autor`);
    } else {
      assert.ok(f.commons, 'foto sem arquivo nem commons');
      assert.ok(f.autor && f.licenca, `${f.commons}: falta autor/licença (rode npm run creditos)`);
    }
  }
});

test('links externos usam https', () => {
  const urls = [
    ...patrimonio.itens.flatMap((i) => i.fontes.map((f) => f.url)),
    ...cultura.itens.flatMap((i) => (i.fontes || []).map((f) => f.url)),
    ...linha.fontes.map((f) => f.url),
    ...cidade.fontes.map((f) => f.url),
    ...visite.fontes.map((f) => f.url),
    ...acervo.grupos.flatMap((g) => g.itens.map((i) => i.url)),
  ];
  for (const u of urls) assert.match(u, /^https:\/\//, u);
  for (const a of escolas.itens) if (a.link) assert.match(a.link, /^#\//);
});

test('visite: seções com id único, título, conteúdo e links internos', () => {
  assert.ok(visite.titulo && visite.introducao);
  const ids = visite.secoes.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const x of visite.secoes) {
    assert.match(x.id, /^[a-z0-9-]+$/);
    assert.ok(x.titulo && (x.texto?.length || x.lista?.length), `${x.id}: seção vazia`);
    if (x.link) assert.match(x.link.url, /^#\//);
  }
});
