import { carregarVarios } from '../dados.js';
import { esc, urlFoto, distanciaPercurso, formatarDistancia } from '../util.js';
import { definirTitulo } from '../ui.js';
import { criarMapa } from '../mapa.js';

function paradasCompletas(roteiro, patrimonio) {
  return roteiro.paradas
    .map((p, i) => ({ ...patrimonio.itens.find((x) => x.id === p.id), nota: p.nota, numero: i + 1 }))
    .filter((p) => p.nome);
}

export async function render(main, [id]) {
  const { patrimonio, roteiros } = await carregarVarios('patrimonio', 'roteiros');
  if (!id) return lista(main, patrimonio, roteiros);
  const roteiro = roteiros.itens.find((r) => r.id === id);
  if (!roteiro) {
    main.innerHTML = `<section class="pagina estreita"><h1>Roteiro não encontrado</h1><p><a href="#/roteiros">Ver os roteiros</a></p></section>`;
    return;
  }
  return detalhe(main, patrimonio, roteiro);
}

function lista(main, patrimonio, roteiros) {
  definirTitulo('Roteiros');
  main.innerHTML = `
    <section class="pagina">
      <h1>Roteiros a pé</h1>
      <p class="introducao">Caminhos prontos para conhecer o sítio histórico. As distâncias são aproximadas, em linha reta entre as paradas; nas ladeiras o caminho real é um pouco maior.</p>
      <div class="grade roteiros">
        ${roteiros.itens.map((r) => {
          const paradas = paradasCompletas(r, patrimonio);
          const foto = paradas.find((p) => p.fotos?.length)?.fotos[0];
          return `<a class="cartao roteiro" href="#/roteiros/${esc(r.id)}" style="--cor:${esc(r.cor)}">
            <div class="cartao-foto">${foto ? `<img src="${esc(urlFoto(foto, 'pequena'))}" alt="" loading="lazy">` : ''}</div>
            <div class="cartao-corpo">
              <h3>${esc(r.nome)}</h3>
              <p>${esc(r.resumo)}</p>
              <ul class="info-roteiro">
                <li>⏱ ${esc(r.duracao)}</li>
                <li>📍 ${paradas.length} paradas</li>
                <li>↔ ≈ ${formatarDistancia(distanciaPercurso(paradas))}</li>
              </ul>
            </div>
          </a>`;
        }).join('')}
      </div>
    </section>`;
}

function detalhe(main, patrimonio, roteiro) {
  definirTitulo(roteiro.nome);
  const paradas = paradasCompletas(roteiro, patrimonio);
  main.innerHTML = `
    <article class="pagina larga" style="--cor:${esc(roteiro.cor)}">
      <nav class="trilha" aria-label="Você está em"><a href="#/roteiros">Roteiros</a> ›</nav>
      <h1>${esc(roteiro.nome)}</h1>
      <p class="introducao">${esc(roteiro.resumo)}</p>
      <ul class="info-roteiro grande">
        <li>⏱ ${esc(roteiro.duracao)}</li>
        <li>📍 ${paradas.length} paradas</li>
        <li>↔ ≈ ${formatarDistancia(distanciaPercurso(paradas))} em linha reta</li>
        <li>⛰ ${esc(roteiro.nivel)}</li>
      </ul>
      <div class="mapa-layout roteiro-layout">
        <div class="mapa grande" role="region" aria-label="Mapa do roteiro"></div>
        <ol class="paradas">
          ${paradas.map((p) => `
            <li>
              <span class="numero">${p.numero}</span>
              ${p.fotos?.[0] ? `<img src="${esc(urlFoto(p.fotos[0], 'pequena'))}" alt="" loading="lazy">` : ''}
              <div>
                <a href="#/patrimonio/${esc(p.id)}"><strong>${esc(p.nome)}</strong></a>
                <p>${esc(p.nota || p.resumo || '')}</p>
              </div>
            </li>`).join('')}
        </ol>
      </div>
      ${roteiro.dicas?.length ? `<aside class="curiosidade"><strong>Dicas</strong><ul>${roteiro.dicas.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></aside>` : ''}
    </article>`;

  const ctrl = criarMapa(main.querySelector('.mapa'), {
    pontos: paradas.map((p) => ({ ...p, cor: roteiro.cor, foto: p.fotos?.[0] })),
    rota: true,
    corRota: roteiro.cor,
  });
  return () => ctrl?.mapa.remove();
}
