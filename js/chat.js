// Motor de respostas da Linda (sem IA): entende a pergunta procurando nomes de lugares,
// perguntas frequentes (dados/chat.json) e, se nada disso servir, frases do próprio site.
// Funções puras, sem DOM, para poder testar com `node --test`.
import { normalizar } from './util.js';

const PALAVRAS_VAZIAS = new Set((
  'a o e as os de da do das dos em no na nos nas num numa um uma uns umas para pra pro por pelo pela ' +
  'com sem que qual quais quem como onde quando quanto quanta quantos quantas e eh foi era ser sao esta ' +
  'estao sua seu suas seus me te se nao sim mais muito muita muitos ao aos ou isso esse essa este esta ' +
  'aqui ali la tem ter ha voce vc voces eu tu ele ela eles elas meu minha olinda cidade sobre fala fale ' +
  'falar diga dizer conta conte contar saber sabe quero queria gostaria pode poderia vai ir algum alguma ' +
  'tambem ja so bem ate porque por que oque coisa coisas tipo'
).split(' '));

const PERGUNTA_ONDE = ['onde', 'fica', 'localizacao', 'localiza', 'endereco', 'chegar', 'mapa'];
const PERGUNTA_QUANDO = ['quando', 'ano', 'data', 'construida', 'construido', 'construcao', 'fundada', 'fundado',
  'erguida', 'erguido', 'antiga', 'antigo', 'idade', 'seculo', 'historia', 'criada', 'criado'];
const PALAVRAS_PERGUNTA = new Set(['onde', 'quando', 'quem', 'como', 'qual', 'quais', 'porque', 'por', 'o', 'que', 'fica']);

/** Texto normalizado, só com letras, números e espaços simples. */
export function limpar(texto) {
  return normalizar(texto).replace(/[^a-z0-9]+/g, ' ').trim();
}

// Terminações cortadas para comparar formas da mesma palavra
// ("igrejas" e "igreja", "pesa" e "pesar", "construída" e "construído").
const TERMINACOES = ['amento', 'imento', 'mente', 'acao', 'icao', 'ando', 'endo', 'indo',
  'ados', 'adas', 'idos', 'idas', 'ado', 'ada', 'ido', 'ida', 'ar', 'er', 'ir',
  'as', 'es', 'os', 'is', 'a', 'e', 'o', 's'];

/** Radical simples de uma palavra já limpa (sem acentos, minúscula). */
export function raiz(palavra) {
  if (palavra.length <= 3) return palavra;
  const p = palavra.replace(/(oes|aes)$/, 'ao');
  for (const t of TERMINACOES) {
    if (p.endsWith(t) && p.length - t.length >= 3) return p.slice(0, -t.length);
  }
  return p;
}

function termos(texto) {
  // Números curtos ("2", "15") não identificam assunto; anos ("1535") sim.
  return limpar(texto).split(' ').filter((t) => t && !PALAVRAS_VAZIAS.has(t) && !/^\d{1,2}$/.test(t)).map(raiz);
}

/** Procura uma expressão (já limpa) como palavras inteiras dentro de um texto limpo. Devolve a posição ou -1. */
function posicao(textoLimpo, expressao) {
  const i = (' ' + textoLimpo + ' ').indexOf(' ' + expressao + ' ');
  return i;
}

function frases(texto) {
  return String(texto || '').split(/(?<=[.!?])(?<![\s(][A-Za-z]\.)\s+/).map((f) => f.trim()).filter(Boolean);
}

/**
 * Monta a base de conhecimento a partir dos arquivos de dados.
 * dados: { patrimonio, cultura, roteiros, cidade, linhaDoTempo, chat }
 */
export function construirBase(dados) {
  const { patrimonio, cultura, roteiros, cidade, linhaDoTempo, chat } = dados;
  const visite = dados.visite || { secoes: [] };
  const nomeTipo = Object.fromEntries((patrimonio.tipos || []).map((t) => [t.id, t.nome]));
  const entidades = [];

  const addEntidade = (e) => {
    const extra = chat.apelidos?.[e.id];
    const automaticos = extra && extra.length === 0 ? [] : [e.nome, e.subtitulo].filter(Boolean);
    const apelidos = [...new Set([...automaticos, ...(extra || [])].map(limpar).filter((a) => a.length >= 3))];
    entidades.push({ ...e, apelidos });
  };

  for (const i of patrimonio.itens) {
    addEntidade({
      id: i.id, tipo: 'patrimonio', nome: i.nome, subtitulo: i.subtitulo, resumo: i.resumo,
      textos: i.texto || [], fatos: i.fatos || [], curiosidade: i.curiosidade, fotos: i.fotos || [],
      endereco: i.endereco, link: `#/patrimonio/${i.id}`, temMapa: Number.isFinite(i.lat), categoria: nomeTipo[i.tipo],
    });
  }
  for (const i of cultura.itens) {
    addEntidade({
      id: i.id, tipo: 'cultura', nome: i.nome, resumo: i.resumo, textos: i.texto || [],
      fatos: i.fatos || [], curiosidade: i.curiosidade, fotos: i.fotos || [], link: `#/cultura/${i.id}`,
    });
  }
  for (const r of roteiros.itens) {
    addEntidade({
      id: r.id, tipo: 'roteiro', nome: `Roteiro ${r.nome}`, resumo: r.resumo,
      textos: [`Duração: ${r.duracao}. ${r.nivel}.`], fatos: [], fotos: [], link: `#/roteiros/${r.id}`,
    });
  }

  // Roteiros de que cada lugar faz parte.
  for (const r of roteiros.itens) {
    for (const p of r.paradas) {
      const e = entidades.find((x) => x.id === p.id);
      if (e) (e.roteiros ||= []).push(r.nome);
    }
  }

  // Frases de todo o site, para a busca livre.
  const docs = [];
  const addDoc = (texto, titulo, link) => {
    for (const f of frases(texto)) {
      // "Termo: definição" (glossário, personagens): guarda o termo para dar prioridade a ele.
      const [antes, depois] = f.split(/:\s/);
      const termo = depois && antes.length <= 40 ? termos(antes.replace(/\(.*\)/, '')) : [];
      docs.push({ texto: f, titulo, link, termos: new Set(termos(f + ' ' + titulo)), termo });
    }
  };
  for (const e of entidades) {
    for (const t of [e.resumo, ...e.textos, e.curiosidade]) addDoc(t, e.nome, e.link);
    for (const f of e.fatos) addDoc(`${f.rotulo}: ${f.valor}.`, e.nome, e.link);
  }
  for (const s of cidade.secoes) {
    for (const t of [...(s.texto || []), ...(s.lista || []), s.curiosidade]) addDoc(t, s.titulo, `#/cidade/${s.id}`);
    for (const f of s.fatos || []) addDoc(`${f.rotulo}: ${f.valor}.`, s.titulo, `#/cidade/${s.id}`);
  }
  for (const ev of linhaDoTempo.itens) addDoc(`${ev.ano}: ${ev.titulo}. ${ev.texto}`, 'Linha do tempo', '#/linha-do-tempo');
  for (const s of visite.secoes) {
    for (const t of [...(s.texto || []), ...(s.lista || [])]) addDoc(t, s.titulo, `#/visite/${s.id}`);
  }

  const df = new Map();
  for (const d of docs) for (const t of d.termos) df.set(t, (df.get(t) || 0) + 1);
  const idf = (t) => Math.log((docs.length + 1) / ((df.get(t) || 0) + 0.5));

  // Perguntas frequentes: cada grupo é uma lista de expressões já limpas.
  // Fotos das respostas: "id" (1ª foto do lugar), "id#2" (2ª foto), "cidade#1" (fotos da página A cidade) ou a própria foto.
  const porId = new Map(entidades.map((e) => [e.id, e]));
  const resolverFoto = (ref) => {
    if (ref && typeof ref === 'object') return ref;
    const [id, n = '1'] = String(ref).split('#');
    const lista = id === 'cidade' ? cidade.fotos || [] : porId.get(id)?.fotos || [];
    return lista[Number(n) - 1] || null;
  };
  const intencoes = chat.intencoes.map((i) => ({
    ...i,
    grupos: i.grupos.map((g) => g.map(limpar)),
    resposta: { ...i.resposta, fotos: (i.resposta.fotos || []).map(resolverFoto).filter(Boolean) },
  }));
  const entidadePorLink = new Map(entidades.map((e) => [e.link, e]));
  const fora = Object.entries(chat.foraDoSite.temas).map(([tema, palavras]) => ({ tema, palavras: palavras.map(limpar) }));

  // Palavras que mostram que a pergunta é sobre o assunto do site (Olinda, patrimônio, cultura, visita).
  const dominio = new Set([
    ...(chat.temasDoSite || []),
    ...chat.intencoes.flatMap((i) => i.grupos[0] || []),
    ...entidades.flatMap((e) => e.apelidos),
  ].flatMap((x) => termos(x)));
  const foraDoAssunto = (chat.foraDoAssunto?.palavras || []).map(limpar);

  const pedirMais = (chat.pedirMais || []).map(limpar);

  return { chat, entidades, docs, idf, intencoes, fora, resolverFoto, entidadePorLink, dominio, foraDoAssunto, pedirMais };
}

function acharEntidade(base, q) {
  let melhor = null;
  for (const e of base.entidades) {
    for (const a of e.apelidos) {
      const pos = posicao(q, a);
      if (pos < 0) continue;
      const tamanho = a.split(' ').length;
      if (!melhor || tamanho > melhor.tamanho || (tamanho === melhor.tamanho && pos < melhor.pos)) {
        melhor = { entidade: e, tamanho, pos, apelido: a };
      }
    }
  }
  return melhor;
}

function acharIntencao(base, q) {
  let melhor = null;
  for (const i of base.intencoes) {
    let pontos = 0;
    let primeira = Infinity;
    let ok = true;
    for (const grupo of i.grupos) {
      let melhorGrupo = 0;
      for (const expr of grupo) {
        const pos = posicao(q, expr);
        if (pos >= 0) {
          melhorGrupo = Math.max(melhorGrupo, expr.split(' ').length);
          primeira = Math.min(primeira, pos);
        }
      }
      if (!melhorGrupo) { ok = false; break; }
      pontos += melhorGrupo;
    }
    if (!ok) continue;
    // Intenções "curtas" (oi, obrigado) só valem quando a mensagem é curta.
    if (i.curta && q.split(' ').length > 5) continue;
    const candidato = { intencao: i, pontos, grupos: i.grupos.length, primeira };
    if (!melhor || candidato.grupos > melhor.grupos ||
      (candidato.grupos === melhor.grupos && (candidato.pontos > melhor.pontos ||
        (candidato.pontos === melhor.pontos && candidato.primeira < melhor.primeira)))) {
      melhor = candidato;
    }
  }
  return melhor;
}

function acharForaDoSite(base, q) {
  for (const f of base.fora) if (f.palavras.some((p) => posicao(q, p) >= 0)) return f.tema;
  return null;
}

function tipoPergunta(q) {
  const palavras = q.split(' ');
  if (palavras.some((p) => PERGUNTA_ONDE.includes(p))) return 'onde';
  if (palavras.some((p) => PERGUNTA_QUANDO.includes(p)) || /\b\d{4}\b/.test(q)) return 'quando';
  return 'geral';
}

/** Frases da entidade mais ligadas à pergunta. */
function frasesRelevantes(base, e, q, quantas, filtro = () => true) {
  const qt = new Set(termos(q));
  const candidatas = [];
  for (const t of e.textos) for (const f of frases(t)) candidatas.push(f);
  if (e.curiosidade) candidatas.push(e.curiosidade);
  return candidatas
    .filter(filtro)
    .map((f, ordem) => {
      let pontos = 0;
      for (const t of new Set(termos(f))) if (qt.has(t)) pontos += base.idf(t);
      return { f, pontos, ordem };
    })
    .filter((x) => x.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || a.ordem - b.ordem)
    .slice(0, quantas)
    .sort((a, b) => a.ordem - b.ordem)
    .map((x) => x.f);
}

function linksDaEntidade(e) {
  const links = [{ texto: `Ver ${e.nome}`, url: e.link }];
  if (e.temMapa) links.push({ texto: 'Ver no mapa', url: `#/mapa?foco=${e.id}` });
  return links;
}

const QUERO_MAIS = 'Quero saber mais';

function sugestoesDaEntidade(e) {
  if (e.tipo === 'patrimonio') return [QUERO_MAIS, 'Onde fica?', 'Quando foi construída?'];
  if (e.tipo === 'cultura') return [QUERO_MAIS, 'Quando é o carnaval?', 'Quem é o Homem da Meia-Noite?'];
  return [QUERO_MAIS, 'O que visitar em um dia?'];
}

/** Todas as frases da entidade, na ordem do site (sem o resumo, que é dito primeiro). */
function frasesDaEntidade(e) {
  return e.textos.flatMap((t) => frases(t)).filter((f) => f !== e.resumo);
}

function linhaOndeFica(e) {
  const partes = [];
  if (e.endereco) partes.push(`Endereço: ${e.endereco}.`);
  if (e.roteiros?.length) partes.push(`Faz parte do roteiro ${e.roteiros.map((r) => `"${r}"`).join(' e ')}.`);
  return partes.join(' ');
}

/**
 * Explicação completa de um lugar ou tema: resumo, o primeiro parágrafo inteiro (ou as frases mais ligadas
 * à pergunta), os fatos principais e onde fica. Devolve também as frases já ditas, para o "Quero saber mais".
 */
function respostaEntidade(base, e, q) {
  const tipo = tipoPergunta(q);
  const todas = frasesDaEntidade(e);
  let escolhidas;
  let lista;
  const extras = [];

  if (tipo === 'onde') {
    escolhidas = frasesRelevantes(base, e, 'fica localizado onde alto rua largo praia perto lado colina frente', 2);
    const onde = linhaOndeFica(e);
    if (onde) extras.push(onde);
    extras.push(e.temMapa ? 'Toque em "Ver no mapa" para ver a localização exata.' : 'A localização exata ainda não está no mapa do site.');
  } else if (tipo === 'quando') {
    escolhidas = frasesRelevantes(base, e, q + ' ' + q, 3, (f) => /\b1[5-9]\d\d\b|\b20\d\d\b/.test(f));
    if (!escolhidas.length) escolhidas = todas.slice(0, 2);
    if (e.fatos.length) lista = e.fatos.map((f) => `${f.rotulo}: ${f.valor}`);
  } else {
    // Começa pelo primeiro parágrafo inteiro, que explica o que é; junta a frase mais ligada à pergunta, se for outra.
    const primeiro = e.textos[0] ? frases(e.textos[0]).filter((f) => f !== e.resumo) : [];
    const relevantes = frasesRelevantes(base, e, q, 2).filter((f) => !primeiro.includes(f));
    escolhidas = [...primeiro.slice(0, 3), ...relevantes.slice(0, 1)];
    if (e.fatos.length) lista = e.fatos.slice(0, 5).map((f) => `${f.rotulo}: ${f.valor}`);
    const onde = linhaOndeFica(e);
    if (onde) extras.push(onde);
  }

  const restantes = todas.filter((f) => !escolhidas.includes(f)).length + (e.curiosidade ? 1 : 0);
  return {
    resposta: {
      titulo: e.nome,
      subtitulo: e.categoria || (e.tipo === 'cultura' ? 'Cultura' : e.tipo === 'roteiro' ? 'Roteiro a pé' : ''),
      paragrafos: [...new Set([e.resumo, ...escolhidas, ...extras].filter(Boolean))],
      lista,
      links: linksDaEntidade(e),
      fotos: e.fotos.slice(0, 3),
      sugestoes: restantes ? sugestoesDaEntidade(e) : sugestoesDaEntidade(e).filter((x) => x !== QUERO_MAIS),
    },
    mostradas: escolhidas,
  };
}

/** Continua a explicação de um lugar ou tema com o que ainda não foi dito. */
function maisSobreEntidade(e, mostradas) {
  const jaDitas = new Set(mostradas);
  const faltam = frasesDaEntidade(e).filter((f) => !jaDitas.has(f));
  const proximas = faltam.slice(0, 4);
  const paragrafos = [];
  // Junta as frases em blocos de duas, para ler melhor.
  for (let i = 0; i < proximas.length; i += 2) paragrafos.push(proximas.slice(i, i + 2).join(' '));
  const acabou = faltam.length <= proximas.length;
  const curiosidadeJaDita = jaDitas.has(e.curiosidade);
  if (acabou && e.curiosidade && !curiosidadeJaDita) paragrafos.push(`💡 Curiosidade: ${e.curiosidade}`);
  const novasMostradas = [...mostradas, ...proximas, ...(acabou && e.curiosidade ? [e.curiosidade] : [])];
  if (!paragrafos.length) {
    return {
      resposta: {
        titulo: e.nome,
        paragrafos: [`Isso é tudo o que o site tem sobre ${e.nome} por enquanto. Na página você encontra também as fotos e as fontes.`],
        links: linksDaEntidade(e),
        sugestoes: ['O que visitar em um dia?', 'Quais são as igrejas?', 'Quando é o carnaval?'],
      },
      mostradas: novasMostradas,
    };
  }
  const aindaTem = frasesDaEntidade(e).some((f) => !novasMostradas.includes(f)) || (e.curiosidade && !novasMostradas.includes(e.curiosidade));
  return {
    resposta: {
      titulo: `${e.nome} (continuação)`,
      paragrafos,
      links: linksDaEntidade(e),
      fotos: e.fotos.slice(3, 5).length ? e.fotos.slice(3, 5) : [],
      sugestoes: aindaTem ? [QUERO_MAIS, ...sugestoesDaEntidade(e).slice(1)] : sugestoesDaEntidade(e).slice(1),
    },
    mostradas: novasMostradas,
  };
}

function buscaLivre(base, q) {
  const qt = [...new Set(termos(q))];
  if (!qt.length) return null;
  const pontuadas = base.docs
    .map((d) => {
      let pontos = 0;
      let achados = 0;
      for (const t of qt) if (d.termos.has(t)) { pontos += base.idf(t); achados++; }
      // Definição do próprio termo perguntado ("o que é barroco" -> "Barroco: ...") vem primeiro.
      if (d.termo.length && d.termo.every((t) => qt.includes(t))) pontos += 4;
      return { d, pontos, achados };
    })
    .filter((x) => x.achados > 0)
    .sort((a, b) => b.pontos - a.pontos);
  const melhor = pontuadas[0];
  // Exige pontuação mínima e que a frase cubra boa parte da pergunta
  // (evita responder "vida noturna" com uma frase qualquer sobre "vida").
  if (!melhor || melhor.pontos < 3.5 || melhor.achados / qt.length < 0.6) return null;
  const escolhidas = [melhor];
  const segunda = pontuadas.find((x) => x.d.link !== melhor.d.link && x.pontos >= melhor.pontos * 0.8);
  if (segunda) escolhidas.push(segunda);
  return {
    paragrafos: ['Encontrei isto no site:', ...escolhidas.map((x) => x.d.texto)],
    links: [...new Map(escolhidas.map((x) => [x.d.link, { texto: `Ver ${x.d.titulo}`, url: x.d.link }])).values()],
    fotos: escolhidas.map((x) => base.entidadePorLink.get(x.d.link)?.fotos?.[0]).filter(Boolean).slice(0, 2),
  };
}

function eCurtaComPergunta(q) {
  const palavras = q.split(' ');
  return palavras.length <= 5 && palavras.some((p) => PALAVRAS_PERGUNTA.has(p));
}

/**
 * Responde a uma pergunta.
 * contexto: { ultimaEntidade, mostradas, ultimaIntencao, maisDito } — para entender "onde fica?" ou
 * "quero saber mais" depois de falar de um assunto.
 * Devolve { resposta, contexto }, onde resposta = { titulo?, subtitulo?, paragrafos, lista?, links?, fotos?, sugestoes? }.
 */
export function responder(base, pergunta, contexto = {}) {
  const q = limpar(pergunta);
  if (!q) return { resposta: { paragrafos: ['Escreva a sua pergunta. 🙂'] }, contexto };

  const achado = acharEntidade(base, q);
  const intencao = acharIntencao(base, q);
  const fora = acharForaDoSite(base, q);
  const pedeMais = base.pedirMais.some((p) => posicao(q, p) >= 0);

  // Assunto que não tem nada a ver com o site (futebol, piadas, política...): recusa educadamente.
  const assuntoAlheio = base.foraDoAssunto.some((p) => posicao(q, p) >= 0);
  if (assuntoAlheio && !achado && !(intencao && intencao.grupos >= 2)) {
    return { resposta: base.chat.foraDoAssunto, contexto };
  }

  const sobreEntidade = (e, r) => ({ resposta: r.resposta, contexto: { ultimaEntidade: e.id, mostradas: r.mostradas } });
  const sobreIntencao = (i) => {
    const resposta = { ...i.resposta };
    if (i.mais?.length) resposta.sugestoes = [QUERO_MAIS, ...(i.resposta.sugestoes || [])].slice(0, 3);
    return { resposta, contexto: { ultimaIntencao: i.id, ultimaEntidade: contexto.ultimaEntidade } };
  };

  // "Quero saber mais", "explique melhor": continua o último assunto.
  const outraPergunta = intencao && intencao.intencao.id !== contexto.ultimaIntencao && !intencao.intencao.curta;
  if (pedeMais && (!achado || achado.entidade.id === contexto.ultimaEntidade) && !outraPergunta) {
    if (contexto.ultimaIntencao) {
      const i = base.intencoes.find((x) => x.id === contexto.ultimaIntencao);
      if (i?.mais?.length && !contexto.maisDito) {
        return {
          resposta: { paragrafos: i.mais, links: i.resposta.links, fotos: [], sugestoes: i.resposta.sugestoes },
          contexto: { ...contexto, maisDito: true },
        };
      }
      if (i) {
        return {
          resposta: {
            paragrafos: ['Isso é o que o site traz sobre esse assunto. Os links abaixo levam às páginas com mais detalhes e fotos.'],
            links: i.resposta.links, sugestoes: ['O que visitar em um dia?', 'Quais são as igrejas?', 'Quando é o carnaval?'],
          },
          contexto,
        };
      }
    }
    const e = base.entidades.find((x) => x.id === contexto.ultimaEntidade);
    if (e) return sobreEntidade(e, maisSobreEntidade(e, contexto.mostradas || []));
    if (!achado) {
      return {
        resposta: { paragrafos: ['Claro! Sobre o que você quer saber mais? Pode ser uma igreja, uma rua, o carnaval, os bonecos gigantes ou a história da cidade.'], sugestoes: base.chat.sugestoesIniciais.slice(0, 3) },
        contexto,
      };
    }
  }

  // Informação prática que o site não tem (horários, preços...).
  if (fora && !(intencao && intencao.grupos >= 2)) {
    const f = base.chat.foraDoSite;
    const e = achado?.entidade;
    const paragrafos = f.paragrafos.map((p) => p.replace('{tema}', fora));
    if (e) paragrafos.push(`Sobre ${e.nome}: ${e.resumo}`);
    return {
      resposta: {
        paragrafos, links: [...(e ? linksDaEntidade(e) : []), ...f.links],
        fotos: e ? e.fotos.slice(0, 1) : [], sugestoes: ['O que visitar em um dia?', 'Dicas para visitar'],
      },
      contexto: e ? { ultimaEntidade: e.id, mostradas: [] } : contexto,
    };
  }

  // Pergunta frequente bem específica (ex.: "quando é o carnaval") vence o nome do lugar.
  if (intencao && intencao.grupos >= 2) return sobreIntencao(intencao.intencao);

  if (achado) return sobreEntidade(achado.entidade, respostaEntidade(base, achado.entidade, q));

  // "Onde fica?" logo depois de falar de um lugar.
  if (contexto.ultimaEntidade && eCurtaComPergunta(q) && !intencao) {
    const e = base.entidades.find((x) => x.id === contexto.ultimaEntidade);
    if (e) {
      const r = respostaEntidade(base, e, q);
      return { resposta: r.resposta, contexto: { ultimaEntidade: e.id, mostradas: [...new Set([...(contexto.mostradas || []), ...r.mostradas])] } };
    }
  }

  if (intencao) return sobreIntencao(intencao.intencao);

  const livre = buscaLivre(base, q);
  if (livre) return { resposta: livre, contexto };

  // Nada encontrado: se a pergunta nem fala de Olinda, patrimônio ou visita, é fora do assunto.
  const sobreOSite = termos(q).some((t) => base.dominio.has(t));
  return { resposta: sobreOSite ? base.chat.naoSei : base.chat.foraDoAssunto, contexto };
}
