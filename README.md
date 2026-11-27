# Patrimônio Digital de Olinda — site

Criado em 27/11/2026.

Site do projeto de extensão **Patrimônio Digital de Olinda**, que mostra à população como é o Sítio Histórico de Olinda (PE), Patrimônio Mundial da UNESCO desde 1982. Público principal: turistas e escolas.

Visual "casario colorido", com modo escuro automático e layout para computador e celular. Tudo em português.

## O que tem

- **Início:** capa com foto da Sé, números, destaques e atalhos.
- **Visite:** planejar a visita: quanto tempo reservar, como chegar, o que levar, acessibilidade, crianças e idosos, guias, carnaval na prática, onde comer, vida cultural e serviços.
- **A cidade:** Olinda em números, onde fica, origem do nome, história, o sítio histórico, arquitetura, Semana Santa e os Passos, calendário, sabores, Olinda hoje e dicas de visita.
- **Patrimônio:** 27 lugares (igrejas e conventos, monumentos e espaços, casarios, ladeiras e ruas), com busca sem acento e filtro por tipo. Cada lugar tem página com fotos, fatos, texto, curiosidade, mapa e fontes.
- **Mapa interativo:** todos os lugares no OpenStreetMap, com filtro por tipo e lista lateral.
- **Roteiros:** 3 roteiros a pé com paradas numeradas no mapa, distância aproximada e dicas.
- **Cultura:** carnaval, frevo, maracatu, bonecos gigantes, artesanato e arte de rua.
- **Linha do tempo:** 34 datas, de 1535 a 2012.
- **Galeria:** todas as fotos, com filtro por tema, opção "só fotos do projeto" e visualizador com crédito.
- **Acervo:** documentos oficiais (UNESCO, IPHAN), acervos abertos e leituras.
- **Para escolas:** 5 atividades para professores.
- **Sobre:** o projeto, de onde vem o conteúdo e os créditos de todas as fotos.
- **Linda, a guia virtual:** botão "Pergunte à Linda" em todas as páginas. Responde em português a partir do conteúdo do site (lugares, cultura, história, roteiros, dicas), com fotos que abrem em tamanho grande com o crédito. Não usa IA nem servidor: funciona no GitHub Pages, sem custo. Quando a pergunta é sobre algo que o site não tem (horários, preços, hotéis, segurança), indica a Prefeitura. As respostas explicam o assunto (texto, fatos principais, onde fica e roteiro), e o botão "Quero saber mais" (ou "explique melhor", "não entendi") continua a explicação até a curiosidade final. Ela só fala do conteúdo do site: perguntas fora do assunto (futebol, piadas, política, contas...) recebem uma recusa educada.

## Usar no computador

Não precisa instalar nem compilar nada. Só é preciso abrir a pasta por um servidor local (abrir o `index.html` com dois cliques não funciona, porque o site lê os arquivos da pasta `dados/`):

```bash
python3 -m http.server 8080
```

Depois abra <http://localhost:8080>. O mapa, as fontes e as fotos do Wikimedia Commons precisam de internet.

## Como editar o conteúdo

Todo o conteúdo fica em arquivos JSON na pasta `dados/`, separado do código:

| Arquivo | O que tem |
| --- | --- |
| `dados/cidade.json` | Página "A cidade": números, seções, fotos e fontes |
| `dados/patrimonio.json` | Tipos e lugares (texto, fatos, coordenadas, fotos, fontes) |
| `dados/cultura.json` | Carnaval, frevo, maracatu, bonecos, artesanato, arte de rua |
| `dados/roteiros.json` | Roteiros e as suas paradas (pelo `id` do lugar) |
| `dados/linha-do-tempo.json` | Datas da linha do tempo |
| `dados/acervo.json` | Links de documentos e acervos |
| `dados/escolas.json` | Atividades para escolas |
| `dados/galeria.json` | Fotos extras da galeria (paisagens etc.) |
| `dados/visite.json` | Página "Visite": informações práticas para turistas |
| `dados/chat.json` | Linda: boas-vindas, perguntas frequentes, respostas, apelidos dos lugares e a lista de assuntos fora do site |

### Fotos

Cada foto é de um destes dois jeitos:

- **Foto do projeto:** `{ "arquivo": "img/fotos/nome", "legenda": "...", "autor": "Acervo do projeto" }`. Coloque duas versões na pasta `img/fotos/`: `nome.jpg` (até 1600 px) e `nome-p.jpg` (até 640 px).
- **Foto do Wikimedia Commons:** `{ "commons": "Nome do arquivo.jpg", "legenda": "..." }`. Depois rode `npm run creditos` para preencher autor e licença automaticamente.

### A Linda (chat)

A Linda responde primeiro com as perguntas frequentes de `dados/chat.json` (cada uma tem grupos de palavras que precisam aparecer na pergunta), depois pelo nome dos lugares (e pelos apelidos, como "São Bento" ou "Fortim do Queijo") e, por último, procurando frases do próprio site. Para ensinar uma resposta nova, acrescente uma intenção em `dados/chat.json` e rode `npm test`.

Um lugar com o campo `"confirmar"` mostra um aviso amarelo na página. Apague o campo depois de conferir.

### Conferir antes de publicar

```bash
npm test
```

Os testes conferem os dados (ids, coordenadas dentro de Olinda, paradas dos roteiros, fotos que existem, créditos) e as funções do site.

## Publicar na internet (GitHub Pages)

1. Envie o repositório para o GitHub.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, ramo `main`, pasta `/ (root)`.
3. O site fica em `https://<usuário>.github.io/PatrimonioDigitalOlinda/`.

## Tecnologia

HTML, CSS e JavaScript puros (módulos ES), sem compilação. Mapa com [Leaflet](https://leafletjs.com) e [OpenStreetMap](https://www.openstreetmap.org). Fontes Fraunces e Nunito (Google Fonts).

## Créditos

- Fotos do acervo do projeto e do [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Olinda) (autor e licença em cada foto e na página Sobre).
- Mapas © colaboradores do OpenStreetMap (ODbL).
- Textos da equipe do projeto, com base em fontes públicas citadas em cada página. **Os textos ainda estão em revisão.**

## A definir

- Instituição, curso e equipe do projeto de extensão (página Sobre).
- Localização da Casa dos Bonecos Gigantes no mapa.
- Área de administração para editar o conteúdo (talvez no futuro).
