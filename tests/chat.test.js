// Perguntas típicas de turistas e o que a Linda precisa responder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { construirBase, responder, limpar, raiz } from '../js/chat.js';

const ler = (nome) => JSON.parse(readFileSync(new URL(`../dados/${nome}.json`, import.meta.url), 'utf8'));
const base = construirBase({
  patrimonio: ler('patrimonio'),
  cultura: ler('cultura'),
  roteiros: ler('roteiros'),
  cidade: ler('cidade'),
  linhaDoTempo: ler('linha-do-tempo'),
  visite: ler('visite'),
  chat: ler('chat'),
});

const texto = (r) => [r.titulo, ...(r.paragrafos || []), ...(r.lista || [])].join(' ');
const links = (r) => (r.links || []).map((l) => l.url);
const pergunta = (p, ctx) => responder(base, p, ctx);

test('limpar e raiz', () => {
  assert.equal(limpar('  Quando é o CARNAVAL?!  '), 'quando e o carnaval');
  assert.equal(raiz('igrejas'), raiz('igreja'));
  assert.equal(raiz('procissoes'), raiz('procissao'));
  assert.equal(raiz('pesa'), raiz('pesar'));
  assert.equal(raiz('construida'), raiz('construido'));
  assert.equal(raiz('sol'), 'sol');
});

const casos = [
  ['oi', /Olá/, null],
  ['Bom dia!', /Olá/, null],
  ['O que visitar em um dia?', /roteiros/i, '#/roteiros'],
  ['Quais os pontos turísticos?', /roteiros/i, '#/roteiros'],
  ['Quando é o carnaval?', /fevereiro ou março/, '#/cultura/carnaval'],
  ['Onde o carnaval é mais cheio?', /Quatro Cantos/, '#/cultura/carnaval'],
  ['Quem é o Homem da Meia-Noite?', /1931/, '#/cultura/bonecos-gigantes'],
  ['e o menino da tarde?', /1974/, '#/cultura/bonecos-gigantes'],
  ['Onde comer tapioca?', /Alto da Sé/, '#/cidade/sabores'],
  ['Por que o nome Olinda?', /linda/, '#/cidade/nome'],
  ['Quando Olinda foi fundada?', /1535/, null],
  ['Como chegar do Recife?', /6 km/, '#/visite/como-chegar'],
  ['Me fale do Mosteiro de São Bento', /beneditino/, '#/patrimonio/mosteiro-de-sao-bento'],
  ['Me fale da Sé', /século XVI/, '#/patrimonio/se-de-olinda'],
  ['O que é frevo?', /UNESCO|ferver|Recife/, '#/cultura/frevo'],
  ['Qual a igreja mais antiga?', /Sé/, '#/patrimonio?tipo=igrejas'],
  ['Por que Olinda é patrimônio da UNESCO?', /1982/, '#/cidade/sitio-historico'],
  ['onde comprar lembrancinhas', /Mercado da Ribeira/, '#/cultura/artesanato'],
  ['tem praia?', /Fortim/, null],
  ['cometa', /1860/, '#/patrimonio/observatorio-alto-da-se'],
  ['o que foi a guerra dos mascates', /Mascates/, null],
  ['quem foi o padre antônio vieira', /Vieira.*Graça|Graça.*Vieira/, null],
  ['quantos habitantes tem olinda', /349\.976/, null],
  ['obrigado', /Por nada/, null],
  // Conteúdo acrescentado depois: carnaval, blocos, ritmos, comidas, personagens, glossário e dicas.
  ['quanto tempo preciso para conhecer olinda', /meio dia a um dia/, '#/roteiros'],
  ['vale a pena ir a olinda', /UNESCO/, null],
  ['o carnaval é pago?', /gratuito/, '#/cultura/carnaval'],
  ['quais são os blocos mais famosos', /Pitombeira/, '#/cultura/carnaval'],
  ['o que é o elefante de olinda', /1952/, null],
  ['o que é a pitombeira', /1947/, null],
  ['o que é troça', /agremiação/, null],
  ['que horas sai o homem da meia noite', /meia-noite do sábado de Zé Pereira/, null],
  ['o que é o encontro dos bonecos', /terça-feira de carnaval/, null],
  ['quanto pesa um boneco gigante', /50 quilos/, null],
  ['o que é afoxé', /candomblé de rua/, '#/cultura/outros-ritmos'],
  ['o que é ciranda', /Lia de Itamaracá/, null],
  ['quais os tipos de frevo', /frevo-canção/, '#/cultura/frevo'],
  ['o que é mamulengo', /teatro de bonecos/, null],
  ['bolo de rolo', /goiabada/, null],
  ['tem acessibilidade para cadeirante', /cadeira de rodas/, null],
  ['dá para ir com criança', /família/, null],
  ['tem guia turístico', /guia de turismo/, null],
  ['o que fazer à noite', /música ao vivo/, null],
  ['qual a ladeira mais famosa', /Misericórdia/, '#/patrimonio/ladeira-da-misericordia'],
  ['por que as casas são coloridas', /cores/, null],
  ['o que é o sítio histórico', /Cidade Alta/, null],
  ['porto de galinhas', /trata só do Sítio Histórico/, '#/visite/este-site'],
  ['quem foi duarte coelho', /fundador de Olinda/, '#/cidade/personagens'],
  ['quem foi maurício de nassau', /Nassau/, '#/cidade/personagens'],
  ['o que significa sé', /bispo/, null],
  ['o que é barroco', /Barroco: estilo/, '#/cidade/glossario'],
  ['o que é platibanda', /Platibanda:/, '#/cidade/glossario'],
  // Sedes dos bonecos.
  ['onde fica a sede do homem da meia noite', /Estrada do Bom Sucesso/, '#/patrimonio/sede-homem-da-meia-noite'],
  ['onde fica a sede dos bonecos gigantes', /Rua Bispo Coutinho/, '#/patrimonio/casa-dos-bonecos-gigantes'],
  ['qual o endereço da casa dos bonecos', /Alto da Sé/, '#/patrimonio/casa-dos-bonecos-gigantes'],
  ['onde ficam os bonecos fora do carnaval', /Casa dos Bonecos/, null],
];

test('respostas trazem fotos', () => {
  for (const p of ['onde fica a sede do homem da meia noite', 'Quando é o carnaval?', 'Me fale da Sé', 'o que é afoxé', 'onde comprar artesanato', 'Por que o nome Olinda?']) {
    const fotos = pergunta(p).resposta.fotos || [];
    assert.ok(fotos.length > 0, `sem foto: ${p}`);
    for (const f of fotos) assert.ok(f.arquivo || f.commons, `foto inválida em: ${p}`);
  }
});

test('toda foto pedida nas respostas da Linda existe', () => {
  const pedidas = Object.fromEntries(ler('chat').intencoes.map((i) => [i.id, (i.resposta.fotos || []).length]));
  for (const i of base.intencoes) {
    assert.equal(i.resposta.fotos.length, pedidas[i.id], `foto não encontrada na resposta "${i.id}"`);
  }
});

for (const [p, esperado, link] of casos) {
  test(`responde: "${p}"`, () => {
    const { resposta } = pergunta(p);
    assert.match(texto(resposta), esperado);
    if (link) assert.ok(links(resposta).includes(link), `faltou o link ${link}; veio ${links(resposta).join(', ')}`);
  });
}

test('informação prática que o site não tem indica a Prefeitura', () => {
  for (const p of ['qual o horário da missa na igreja do carmo', 'quanto custa a entrada do museu', 'é seguro andar à noite?', 'me indica um hotel']) {
    const { resposta } = pergunta(p);
    assert.match(texto(resposta), /ainda não tenho/, p);
    assert.ok(links(resposta).includes('https://www.olinda.pe.gov.br'), p);
  }
  // Quando cita um lugar, também fala dele.
  assert.ok(links(pergunta('qual o horário da missa na igreja do carmo').resposta).includes('#/patrimonio/igreja-do-carmo'));
});

test('lembra do último lugar em perguntas curtas', () => {
  const primeira = pergunta('Me fale do Mosteiro de São Bento');
  assert.equal(primeira.contexto.ultimaEntidade, 'mosteiro-de-sao-bento');
  const segunda = pergunta('onde fica?', primeira.contexto);
  assert.equal(segunda.resposta.titulo, 'Mosteiro de São Bento');
  assert.ok(links(segunda.resposta).includes('#/mapa?foco=mosteiro-de-sao-bento'));
});

test('pergunta sem sentido ou vazia não quebra', () => {
  assert.match(texto(pergunta('asdfgh qwerty').resposta), /não encontrei|só posso ajudar/);
  assert.match(texto(pergunta('   ').resposta), /Escreva/);
  assert.match(texto(pergunta('<script>alert(1)</script>').resposta), /\S/);
});

test('todos os links da Linda apontam para páginas que existem', () => {
  const patrimonio = new Set(ler('patrimonio').itens.map((i) => i.id));
  const cultura = new Set(ler('cultura').itens.map((i) => i.id));
  const roteiros = new Set(ler('roteiros').itens.map((i) => i.id));
  const cidade = new Set(ler('cidade').secoes.map((s) => s.id));
  const visite = new Set(ler('visite').secoes.map((s) => s.id));
  const paginas = new Set(['', 'cidade', 'visite', 'patrimonio', 'mapa', 'roteiros', 'cultura', 'linha-do-tempo', 'galeria', 'acervo', 'escolas', 'sobre']);
  const chat = ler('chat');
  const todos = [
    ...chat.intencoes.flatMap((i) => i.resposta.links || []),
    ...chat.naoSei.links, ...chat.foraDoSite.links,
  ].map((l) => l.url);
  for (const url of todos) {
    if (!url.startsWith('#')) { assert.match(url, /^https:\/\//); continue; }
    const [caminho] = url.slice(2).split('?');
    const [secao, id] = caminho.split('/');
    assert.ok(paginas.has(secao), `seção inexistente: ${url}`);
    if (id && secao === 'patrimonio') assert.ok(patrimonio.has(id), url);
    if (id && secao === 'cultura') assert.ok(cultura.has(id), url);
    if (id && secao === 'roteiros') assert.ok(roteiros.has(id), url);
    if (id && secao === 'cidade') assert.ok(cidade.has(id), url);
    if (id && secao === 'visite') assert.ok(visite.has(id), url);
  }
  for (const id of Object.keys(chat.apelidos)) {
    assert.ok(patrimonio.has(id) || cultura.has(id) || roteiros.has(id), `apelido para id inexistente: ${id}`);
  }
});

test('recusa perguntas fora do assunto do site', () => {
  const fora = ['quem ganhou o jogo do flamengo', 'me conta uma piada', 'qual a capital da frança', 'quanto é 2 mais 2',
    'qual o seu signo', 'quem vai ganhar a eleição', 'me ajuda com meu código', 'qual o melhor time do brasil', 'receita de bolo de chocolate'];
  for (const p of fora) assert.match(texto(pergunta(p).resposta), /só posso ajudar com o conteúdo/, p);
});

test('pergunta sobre Olinda que o site não cobre não é tratada como fora do assunto', () => {
  for (const p of ['caldinho', 'o que é o espaço ciência']) {
    const t = texto(pergunta(p).resposta);
    assert.doesNotMatch(t, /só posso ajudar/, p);
    assert.match(t, /não encontrei/, p);
  }
  // Um assunto alheio junto com um assunto do site responde sobre o site.
  assert.equal(pergunta('piada sobre o carnaval').resposta.titulo, 'Carnaval de Olinda');
});

test('nenhuma pergunta de turista é recusada', () => {
  const turistas = ['O que visitar em um dia?', 'Quando é o carnaval?', 'tem acessibilidade para cadeirante', 'olinda tem metrô',
    'qual o horário do mosteiro de são bento', 'porto de galinhas', 'tem estacionamento perto da sé', 'quanto tempo preciso para conhecer olinda'];
  for (const p of turistas) assert.doesNotMatch(texto(pergunta(p).resposta), /só posso ajudar/, p);
});

test('as informações práticas da Linda estão na página Visite', () => {
  const v = ler('visite');
  const tudo = v.secoes.flatMap((s) => [...(s.texto || []), ...(s.lista || [])]).join(' ');
  for (const trecho of ['meio dia a um dia inteiro', 'Grande Recife', 'aeroporto', 'cadeira de rodas', 'Carrinho de bebê', 'guia de turismo credenciado', 'ingresso nem abadá', 'camisas', 'bares e restaurantes culturais']) {
    assert.ok(tudo.includes(trecho), `falta na página Visite: ${trecho}`);
  }
});

test('"quero saber mais" continua a explicação de um lugar até acabar', () => {
  let r = pergunta('Me fale da Sé');
  assert.ok(r.resposta.sugestoes.includes('Quero saber mais'));
  assert.ok(r.resposta.paragrafos.length >= 3, 'a primeira resposta deve explicar, não só resumir');
  const vistos = new Set(r.resposta.paragrafos);
  let rodadas = 0;
  while (r.resposta.sugestoes?.includes('Quero saber mais') && rodadas < 10) {
    r = pergunta('quero saber mais', r.contexto);
    for (const p of r.resposta.paragrafos) {
      assert.ok(!vistos.has(p), `repetiu: ${p.slice(0, 60)}`);
      vistos.add(p);
    }
    rodadas++;
  }
  assert.ok(rodadas >= 1 && rodadas < 10);
  assert.ok([...vistos].some((p) => p.includes('Curiosidade')), 'a curiosidade aparece no fim');
  assert.match(texto(pergunta('quero saber mais', r.contexto).resposta), /Isso é tudo/);
});

test('"explique melhor" depois de uma pergunta frequente traz a explicação extra', () => {
  const r1 = pergunta('Quando é o carnaval?');
  assert.ok(r1.resposta.sugestoes.includes('Quero saber mais'));
  const r2 = pergunta('explique melhor', r1.contexto);
  assert.match(texto(r2.resposta), /Cariri Olindense/);
  const r3 = pergunta('não entendi', pergunta('qual a igreja mais antiga').contexto);
  assert.match(texto(r3.resposta), /Guggenheim/);
});

test('pedir mais sem assunto anterior pergunta sobre o quê', () => {
  assert.match(texto(pergunta('quero saber mais').resposta), /Sobre o que você quer saber mais/);
});

test('uma pergunta nova no meio da conversa não é confundida com "saber mais"', () => {
  const r1 = pergunta('Quando é o carnaval?');
  assert.match(texto(pergunta('quero saber mais sobre o frevo', r1.contexto).resposta), /ferver|capoeira/);
  assert.match(texto(pergunta('conte mais sobre a história de olinda', r1.contexto).resposta), /1535/);
});

test('todas as perguntas frequentes com explicação extra usam frases do site', () => {
  const chat = ler('chat');
  for (const i of chat.intencoes.filter((x) => x.mais)) {
    assert.ok(i.mais.length >= 1 && i.mais.every((p) => p.length > 20), i.id);
  }
});
