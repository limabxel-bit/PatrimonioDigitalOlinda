import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  esc, normalizar, filtrarItens, urlFoto, paginaFoto, textoCredito,
  distanciaKm, distanciaPercurso, formatarDistancia, fotosDaGaleria, lerRota,
} from '../js/util.js';

test('esc escapa caracteres de HTML', () => {
  assert.equal(esc('<a href="x">Sé & \'Carmo\'</a>'), '&lt;a href=&quot;x&quot;&gt;Sé &amp; &#39;Carmo&#39;&lt;/a&gt;');
  assert.equal(esc(null), '');
});

test('normalizar tira acentos e põe em minúsculas', () => {
  assert.equal(normalizar('  Misericórdia SÃO Bento '), 'misericordia sao bento');
});

const itens = [
  { id: 'a', nome: 'Sé de Olinda', tipo: 'igrejas', resumo: 'Catedral', texto: ['Alto da Sé'] },
  { id: 'b', nome: 'Rua do Amparo', tipo: 'ladeiras', resumo: 'Ateliês', texto: [] },
  { id: 'c', nome: 'Igreja do Amparo', tipo: 'igrejas', resumo: '', texto: ['talha dourada'] },
];

test('filtrarItens por tipo, por texto sem acento e pelos dois', () => {
  assert.deepEqual(filtrarItens(itens, { tipo: 'igrejas' }).map((i) => i.id), ['a', 'c']);
  assert.deepEqual(filtrarItens(itens, { busca: 'se' }).map((i) => i.id), ['a']);
  assert.deepEqual(filtrarItens(itens, { busca: 'amparo' }).map((i) => i.id), ['b', 'c']);
  assert.deepEqual(filtrarItens(itens, { busca: 'amparo', tipo: 'igrejas' }).map((i) => i.id), ['c']);
  assert.deepEqual(filtrarItens(itens, { busca: 'talha dourada' }).map((i) => i.id), ['c']);
  assert.equal(filtrarItens(itens, {}).length, 3);
});

test('urlFoto para foto local e do Commons', () => {
  assert.equal(urlFoto({ arquivo: 'img/fotos/se' }), 'img/fotos/se.jpg');
  assert.equal(urlFoto({ arquivo: 'img/fotos/se' }, 'pequena'), 'img/fotos/se-p.jpg');
  assert.equal(
    urlFoto({ commons: 'Igreja da Sé (1).jpg' }, 'pequena'),
    'https://commons.wikimedia.org/wiki/Special:FilePath/Igreja%20da%20S%C3%A9%20(1).jpg?width=640',
  );
  assert.equal(urlFoto(undefined), '');
});

test('crédito e página da foto', () => {
  assert.equal(textoCredito({ arquivo: 'x', autor: 'Acervo do projeto' }), 'Acervo do projeto');
  assert.equal(textoCredito({ commons: 'a.jpg', autor: 'Fulano', licenca: 'CC BY 2.0' }), 'Fulano · CC BY 2.0 · Wikimedia Commons');
  assert.equal(paginaFoto({ commons: 'Farol de Olinda-1.jpg' }), 'https://commons.wikimedia.org/wiki/File:Farol_de_Olinda-1.jpg');
  assert.equal(paginaFoto({ arquivo: 'x' }), '');
});

test('distâncias', () => {
  const se = { lat: -8.0139, lon: -34.84914 };
  const carmo = { lat: -8.0175, lon: -34.8493 };
  const d = distanciaKm(se, carmo);
  assert.ok(d > 0.38 && d < 0.42, `esperado ~0,4 km, veio ${d}`);
  assert.equal(distanciaPercurso([se]), 0);
  assert.ok(Math.abs(distanciaPercurso([se, carmo, se]) - 2 * d) < 1e-9);
  assert.equal(formatarDistancia(0.401), '400 m');
  assert.equal(formatarDistancia(1.36), '1,4 km');
});

test('fotosDaGaleria junta as fontes sem repetir fotos', () => {
  const dados = {
    patrimonio: { tipos: [{ id: 'igrejas', nome: 'Igrejas' }], itens: [{ id: 'se', nome: 'Sé', tipo: 'igrejas', fotos: [{ arquivo: 'f1' }, { commons: 'c1.jpg' }] }] },
    cultura: { itens: [{ id: 'frevo', nome: 'Frevo', fotos: [{ arquivo: 'f1' }, { commons: 'c2.jpg' }] }] },
    galeria: { extras: [{ arquivo: 'f3', tema: 'Paisagens' }] },
  };
  const fotos = fotosDaGaleria(dados);
  assert.deepEqual(fotos.map((f) => f.arquivo || f.commons), ['f1', 'c1.jpg', 'c2.jpg', 'f3']);
  assert.equal(fotos[0].tema, 'Igrejas');
  assert.equal(fotos[0].link, '#/patrimonio/se');
  assert.equal(fotos[2].link, '#/cultura/frevo');
  assert.equal(fotos[3].tema, 'Paisagens');
});

test('lerRota', () => {
  assert.deepEqual(lerRota(''), { partes: [], query: {} });
  assert.deepEqual(lerRota('#/patrimonio/se-de-olinda'), { partes: ['patrimonio', 'se-de-olinda'], query: {} });
  assert.deepEqual(lerRota('#/patrimonio?tipo=igrejas&busca=s%C3%A9'), { partes: ['patrimonio'], query: { tipo: 'igrejas', busca: 'sé' } });
});
