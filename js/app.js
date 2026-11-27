// Ponto de entrada: monta o cabeçalho e o rodapé e troca de tela conforme o endereço (#/...).
import { lerRota, esc } from './util.js';
import { faixaCasario, fecharVisualizador } from './ui.js';
import { montarChat } from './chat-ui.js';
import * as inicio from './telas/inicio.js';
import * as cidade from './telas/cidade.js';
import * as visite from './telas/visite.js';
import * as patrimonio from './telas/patrimonio.js';
import * as mapa from './telas/mapa.js';
import * as roteiros from './telas/roteiros.js';
import * as cultura from './telas/cultura.js';
import * as linhaDoTempo from './telas/linha-do-tempo.js';
import * as galeria from './telas/galeria.js';
import * as acervo from './telas/acervo.js';
import * as escolas from './telas/escolas.js';
import * as sobre from './telas/sobre.js';

const MENU = [
  { rota: 'cidade', nome: 'A cidade', tela: cidade },
  { rota: 'visite', nome: 'Visite', tela: visite },
  { rota: 'patrimonio', nome: 'Patrimônio', tela: patrimonio },
  { rota: 'mapa', nome: 'Mapa', tela: mapa },
  { rota: 'roteiros', nome: 'Roteiros', tela: roteiros },
  { rota: 'cultura', nome: 'Cultura', tela: cultura },
  { rota: 'linha-do-tempo', nome: 'Linha do tempo', tela: linhaDoTempo },
  { rota: 'galeria', nome: 'Galeria', tela: galeria },
  { rota: 'acervo', nome: 'Acervo', tela: acervo },
  { rota: 'escolas', nome: 'Para escolas', tela: escolas },
  { rota: 'sobre', nome: 'Sobre', tela: sobre },
];
const TELAS = Object.fromEntries(MENU.map((m) => [m.rota, m.tela]));

const raiz = document.getElementById('raiz');
let limpar = null;

function montarEstrutura() {
  raiz.innerHTML = `
    <a class="pular" href="#conteudo">Pular para o conteúdo</a>
    <header class="topo">
      <div class="topo-linha">
        <a class="marca" href="#/">
          <img src="img/icone.svg" alt="" width="40" height="40">
          <span><strong>Patrimônio Digital</strong><small>de Olinda</small></span>
        </a>
        <button type="button" class="menu-botao" aria-expanded="false" aria-controls="menu">
          <span aria-hidden="true">☰</span> Menu
        </button>
        <nav id="menu" class="menu" aria-label="Seções do site">
          ${MENU.map((m) => `<a href="#/${m.rota}" data-rota="${m.rota}">${esc(m.nome)}</a>`).join('')}
        </nav>
      </div>
      ${faixaCasario(40)}
    </header>
    <main id="conteudo" tabindex="-1"></main>
    <footer class="rodape">
      ${faixaCasario(40, 11)}
      <div class="rodape-conteudo">
        <div>
          <strong>Patrimônio Digital de Olinda</strong>
          <p>Projeto de extensão sobre o Sítio Histórico de Olinda, Patrimônio Mundial da UNESCO desde 1982.</p>
        </div>
        <nav aria-label="Links do rodapé">
          ${MENU.map((m) => `<a href="#/${m.rota}">${esc(m.nome)}</a>`).join('')}
        </nav>
        <p class="rodape-creditos">Textos em revisão pela equipe do projeto. Fotos do acervo do projeto e do Wikimedia Commons, com autor e licença em cada imagem. Mapas © colaboradores do OpenStreetMap.</p>
      </div>
    </footer>`;

  const botao = raiz.querySelector('.menu-botao');
  const menu = raiz.querySelector('.menu');
  botao.addEventListener('click', () => {
    const aberto = menu.classList.toggle('aberto');
    botao.setAttribute('aria-expanded', String(aberto));
  });
  menu.addEventListener('click', (ev) => {
    if (ev.target.closest('a')) {
      menu.classList.remove('aberto');
      botao.setAttribute('aria-expanded', 'false');
    }
  });
}

async function navegar() {
  const { partes, query } = lerRota(location.hash);
  const [secao = '', ...resto] = partes;
  const tela = secao ? TELAS[secao] : inicio;
  const main = raiz.querySelector('main');

  fecharVisualizador();
  if (typeof limpar === 'function') limpar();
  limpar = null;

  raiz.querySelectorAll('.menu a').forEach((a) => {
    if (a.dataset.rota === secao) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  if (!tela) {
    main.innerHTML = `<section class="pagina estreita"><h1>Página não encontrada</h1><p><a href="#/">Voltar para o início</a></p></section>`;
    return;
  }
  main.innerHTML = '<p class="carregando">Carregando…</p>';
  try {
    limpar = await tela.render(main, resto, query);
  } catch (erro) {
    console.error(erro);
    main.innerHTML = `<section class="pagina estreita"><h1>Algo deu errado</h1>
      <p>${esc(erro.message)}</p>
      <p>Se você abriu o arquivo direto do computador, use um servidor local (veja o README).</p></section>`;
  }
  // Telas com seções (ex.: #/cultura/frevo) rolam até a seção pedida.
  const idAlvo = query.ir || (tela.ancoraPorId ? resto[0] : '');
  const alvo = idAlvo && main.querySelector(`#${CSS.escape(idAlvo)}`);
  if (alvo) {
    alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Fotos que terminam de carregar acima empurram a página: confere de novo depois.
    setTimeout(() => {
      if (Math.abs(alvo.getBoundingClientRect().top) > 120) alvo.scrollIntoView({ block: 'start' });
    }, 900);
  } else window.scrollTo({ top: 0 });
}

// O próprio site decide a rolagem (topo da página ou seção do link); o navegador não restaura a antiga.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
montarEstrutura();
montarChat();
window.addEventListener('hashchange', navegar);
navegar();
