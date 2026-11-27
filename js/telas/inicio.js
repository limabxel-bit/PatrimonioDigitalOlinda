import { carregarVarios } from '../dados.js';
import { esc, urlFoto } from '../util.js';
import { cartaoLugar, definirTitulo, faixaCasario } from '../ui.js';

const ATALHOS = [
  { rota: 'cidade', titulo: 'A cidade', texto: 'Onde fica, o nome, a história, o sítio histórico e dicas de visita.', cor: '#2e9e6b', icone: '🏘️' },
  { rota: 'visite', titulo: 'Planeje a visita', texto: 'Quanto tempo, como chegar, acessibilidade e carnaval.', cor: '#c8553d', icone: '🧭' },
  { rota: 'mapa', titulo: 'Mapa interativo', texto: 'Todos os lugares no mapa, com filtro por tipo.', cor: '#2b6cb0', icone: '🗺️' },
  { rota: 'roteiros', titulo: 'Roteiros a pé', texto: 'Três caminhos prontos pelas ladeiras.', cor: '#2e9e6b', icone: '🚶' },
  { rota: 'cultura', titulo: 'Cultura', texto: 'Carnaval, frevo, maracatu, bonecos e artesanato.', cor: '#e0607e', icone: '🎭' },
  { rota: 'linha-do-tempo', titulo: 'Linha do tempo', texto: 'De 1535 aos dias de hoje.', cor: '#d99a00', icone: '⏳' },
  { rota: 'galeria', titulo: 'Galeria de fotos', texto: 'Fotos do projeto e de acervos abertos.', cor: '#c8553d', icone: '📷' },
  { rota: 'escolas', titulo: 'Para escolas', texto: 'Atividades para professores e alunos.', cor: '#8a6bbf', icone: '🎒' },
];

export async function render(main) {
  definirTitulo('');
  const { patrimonio, roteiros } = await carregarVarios('patrimonio', 'roteiros');
  const capa = patrimonio.itens.find((i) => i.id === 'se-de-olinda')?.fotos?.[0];
  const destaques = patrimonio.itens.filter((i) => i.destaque);

  main.innerHTML = `
    <section class="capa" style="--capa:url('${esc(new URL(urlFoto(capa, 'grande'), location.href).href)}')">
      <div class="capa-texto">
        <p class="sobretitulo">Sítio Histórico · Patrimônio Mundial da UNESCO</p>
        <h1>Olinda: quase 500 anos de história nas ladeiras</h1>
        <p>Igrejas, conventos, casarios coloridos, frevo, maracatu e bonecos gigantes. Um passeio digital pelo patrimônio de Olinda, para visitantes, estudantes e professores.</p>
        <div class="botoes">
          <a class="botao" href="#/patrimonio">Explorar o patrimônio</a>
          <a class="botao claro" href="#/cidade">Conhecer a cidade</a>
          <a class="botao claro" href="#/mapa">Abrir o mapa</a>
        </div>
      </div>
    </section>

    <section class="numeros" aria-label="Olinda em números">
      <div><strong>1535</strong><span>fundação por Duarte Coelho</span></div>
      <div><strong>1982</strong><span>Patrimônio Mundial da UNESCO</span></div>
      <div><strong>${patrimonio.itens.length}</strong><span>lugares neste site</span></div>
      <div><strong>${roteiros.itens.length}</strong><span>roteiros a pé</span></div>
    </section>

    <section class="pagina">
      <div class="titulo-secao">
        <h2>Destaques</h2>
        <a href="#/patrimonio">Ver todos os lugares →</a>
      </div>
      <div class="grade">${destaques.map((i) => cartaoLugar(i, patrimonio.tipos)).join('')}</div>
    </section>

    <section class="pagina">
      <h2>Por onde começar</h2>
      <div class="atalhos">
        ${ATALHOS.map((a) => `
          <a class="atalho" href="#/${a.rota}" style="--cor:${a.cor}">
            <span class="atalho-icone" aria-hidden="true">${a.icone}</span>
            <strong>${esc(a.titulo)}</strong>
            <span>${esc(a.texto)}</span>
          </a>`).join('')}
      </div>
    </section>

    <section class="pagina faixa-projeto">
      ${faixaCasario(18, 5)}
      <div>
        <h2>Um projeto de extensão</h2>
        <p>O Patrimônio Digital de Olinda reúne informações, fotos e roteiros sobre o Sítio Histórico para que mais pessoas conheçam, visitem e ajudem a preservar a cidade.</p>
        <a href="#/sobre">Saiba mais sobre o projeto →</a>
      </div>
    </section>`;
}
