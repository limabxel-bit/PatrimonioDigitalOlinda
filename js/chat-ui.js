// Janela de chat da Linda: botão flutuante em todas as páginas e painel de conversa.
import { carregarVarios } from './dados.js';
import { esc, urlFoto } from './util.js';
import { abrirVisualizador } from './ui.js';
import { construirBase, responder } from './chat.js';

let base = null;
let contexto = {};
let painel;
let mensagens;
let campo;
let botao;

async function obterBase() {
  if (!base) {
    const dados = await carregarVarios('patrimonio', 'cultura', 'roteiros', 'cidade', 'linha-do-tempo', 'visite', 'chat');
    base = construirBase(dados);
  }
  return base;
}

function htmlResposta(r) {
  const partes = [];
  if (r.titulo) partes.push(`<strong class="chat-titulo">${esc(r.titulo)}</strong>`);
  if (r.subtitulo) partes.push(`<small class="chat-subtitulo">${esc(r.subtitulo)}</small>`);
  if (r.fotos?.length) {
    partes.push(`<div class="chat-fotos fotos-${Math.min(r.fotos.length, 3)}">${r.fotos.slice(0, 3).map((f, i) => `
      <button type="button" class="chat-foto" data-indice="${i}" aria-label="Ampliar foto: ${esc(f.legenda || '')}">
        <img src="${esc(urlFoto(f, 'pequena'))}" alt="${esc(f.legenda || '')}" loading="lazy" decoding="async">
      </button>`).join('')}</div>`);
  }
  for (const p of r.paragrafos || []) partes.push(`<p>${esc(p)}</p>`);
  if (r.lista?.length) partes.push(`<ul>${r.lista.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`);
  if (r.links?.length) {
    partes.push(`<div class="chat-links">${r.links.map((l) => {
      const externo = !l.url.startsWith('#');
      return `<a href="${esc(l.url)}"${externo ? ' target="_blank" rel="noopener"' : ''}>${esc(l.texto)}${externo ? ' ↗' : ' →'}</a>`;
    }).join('')}</div>`);
  }
  return partes.join('');
}

function adicionar(quem, html) {
  const div = document.createElement('div');
  div.className = `chat-msg ${quem}`;
  div.innerHTML = html;
  mensagens.append(div);
  mensagens.scrollTop = mensagens.scrollHeight;
  return div;
}

function mostrarSugestoes(lista, { ultimaPergunta = '', rolar = true } = {}) {
  mensagens.querySelector('.chat-sugestoes')?.remove();
  const igual = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
  // Não repete a pergunta que acabou de ser feita, exceto "Quero saber mais", que continua a explicação.
  const opcoes = (lista || []).filter((s) => igual(s, 'Quero saber mais') || !igual(s, ultimaPergunta));
  if (!opcoes.length) return;
  const div = document.createElement('div');
  div.className = 'chat-sugestoes';
  div.innerHTML = opcoes.map((s) => `<button type="button">${esc(s)}</button>`).join('');
  mensagens.append(div);
  if (rolar) mensagens.scrollTop = mensagens.scrollHeight;
}

async function perguntar(texto) {
  const pergunta = texto.trim();
  if (!pergunta) return;
  mensagens.querySelector('.chat-sugestoes')?.remove();
  adicionar('usuario', `<p>${esc(pergunta)}</p>`);
  const digitando = adicionar('linda digitando', '<span></span><span></span><span></span>');
  try {
    const b = await obterBase();
    const { resposta, contexto: novo } = responder(b, pergunta, contexto);
    contexto = novo;
    await new Promise((ok) => setTimeout(ok, 350));
    digitando.remove();
    const msg = adicionar('linda', htmlResposta(resposta));
    msg.fotos = resposta.fotos || [];
    mostrarSugestoes(resposta.sugestoes, { ultimaPergunta: pergunta, rolar: false });
    // Mostra o começo da resposta (respostas longas não ficam cortadas no topo).
    mensagens.scrollTop = msg.offsetTop - mensagens.offsetTop - 8;
  } catch (erro) {
    console.error(erro);
    digitando.remove();
    adicionar('linda', '<p>Ops, não consegui carregar as informações agora. Verifique a internet e tente de novo.</p>');
  }
}

async function abrir() {
  painel.hidden = false;
  botao.setAttribute('aria-expanded', 'true');
  document.body.classList.add('chat-aberto');
  if (!mensagens.childElementCount) {
    try {
      const b = await obterBase();
      adicionar('linda', b.chat.boasVindas.map((p) => `<p>${esc(p)}</p>`).join(''));
      mostrarSugestoes(b.chat.sugestoesIniciais);
    } catch {
      adicionar('linda', '<p>Olá! Eu sou a Linda. Não consegui carregar as informações agora; verifique a internet.</p>');
    }
  }
  campo.focus();
}

function fechar() {
  painel.hidden = true;
  botao.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('chat-aberto');
  botao.focus();
}

export function montarChat() {
  const raiz = document.createElement('div');
  raiz.className = 'chat';
  raiz.innerHTML = `
    <button type="button" class="chat-botao" aria-expanded="false" aria-controls="chat-painel">
      <span class="chat-avatar" aria-hidden="true">Ó</span>
      <span class="chat-botao-texto">Pergunte à <strong>Linda</strong></span>
    </button>
    <section id="chat-painel" class="chat-painel" role="dialog" aria-label="Chat com a Linda, guia de Olinda" hidden>
      <header class="chat-topo">
        <span class="chat-avatar" aria-hidden="true">Ó</span>
        <div><strong>Linda</strong><small>Guia do Patrimônio Digital de Olinda</small></div>
        <button type="button" class="chat-fechar" aria-label="Fechar o chat">×</button>
      </header>
      <div class="chat-mensagens" aria-live="polite"></div>
      <form class="chat-form">
        <label class="visualmente-oculto" for="chat-campo">Sua pergunta</label>
        <input id="chat-campo" type="text" autocomplete="off" maxlength="200" placeholder="Escreva sua pergunta…">
        <button type="submit" aria-label="Enviar">➤</button>
      </form>
      <p class="chat-aviso">Respostas a partir do conteúdo do site.</p>
    </section>`;
  document.body.append(raiz);

  botao = raiz.querySelector('.chat-botao');
  painel = raiz.querySelector('.chat-painel');
  mensagens = raiz.querySelector('.chat-mensagens');
  campo = raiz.querySelector('#chat-campo');

  botao.addEventListener('click', () => (painel.hidden ? abrir() : fechar()));
  raiz.querySelector('.chat-fechar').addEventListener('click', fechar);
  painel.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fechar(); });
  raiz.querySelector('.chat-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const texto = campo.value;
    campo.value = '';
    perguntar(texto);
  });
  mensagens.addEventListener('click', (ev) => {
    const sugestao = ev.target.closest('.chat-sugestoes button');
    if (sugestao) { perguntar(sugestao.textContent); return; }
    const foto = ev.target.closest('.chat-foto');
    if (foto) {
      const msg = foto.closest('.chat-msg');
      if (msg?.fotos?.length) abrirVisualizador(msg.fotos, Number(foto.dataset.indice) || 0);
      return;
    }
    // No celular o painel cobre a tela: fecha ao seguir um link interno.
    const link = ev.target.closest('a[href^="#"]');
    if (link && window.matchMedia('(max-width: 600px)').matches) fechar();
  });
}
