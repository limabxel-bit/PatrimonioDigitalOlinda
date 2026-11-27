import { carregarVarios } from '../dados.js';
import { esc, fotosDaGaleria } from '../util.js';
import { creditoHtml, definirTitulo } from '../ui.js';

export async function render(main) {
  definirTitulo('Sobre o projeto');
  const dados = await carregarVarios('patrimonio', 'cultura', 'galeria');
  const fotos = fotosDaGaleria(dados);
  const doProjeto = fotos.filter((f) => f.arquivo).length;

  main.innerHTML = `
    <section class="pagina estreita">
      <h1>Sobre o projeto</h1>
      <p class="introducao">O Patrimônio Digital de Olinda é um projeto de extensão que mostra à população como é o Sítio Histórico de Olinda: os seus monumentos, ruas, casas e tradições.</p>

      <h2>Para quem é</h2>
      <p>Para turistas que querem planejar a visita e para escolas, com textos curtos, mapa, roteiros e sugestões de atividades.</p>

      <h2>Equipe</h2>
      <p class="aviso">Instituição, curso, coordenação e equipe ainda serão informados.</p>

      <h2>De onde vem o conteúdo</h2>
      <ul>
        <li>Textos escritos pela equipe com base em fontes públicas (UNESCO, IPHAN, Prefeitura de Olinda e Wikipédia), citadas em cada página. Os textos estão em revisão.</li>
        <li>${doProjeto} fotos do acervo do projeto e ${fotos.length - doProjeto} fotos do Wikimedia Commons, sempre com autor e licença.</li>
        <li>Mapas do OpenStreetMap, feitos por voluntários e com licença aberta (ODbL).</li>
      </ul>

      <h2>Como colaborar</h2>
      <p>Encontrou um erro, tem uma foto ou conhece uma história? Fale com a equipe do projeto. Fotos e textos novos entram nos arquivos da pasta <code>dados/</code> do site.</p>

      <h2>Créditos das fotos</h2>
      <ul class="creditos">
        ${fotos.map((f) => `<li><strong>${esc(f.legenda || f.titulo || '')}</strong>: ${creditoHtml(f)}</li>`).join('')}
      </ul>
    </section>`;
}
