// Carrega os arquivos de conteúdo da pasta dados/ (com cache).
const cache = new Map();

export function carregar(nome) {
  if (!cache.has(nome)) {
    // "no-cache": o navegador sempre confere com o servidor se há versão nova dos dados.
    const p = fetch(`dados/${nome}.json`, { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`Não foi possível carregar dados/${nome}.json (${r.status})`);
      return r.json();
    });
    p.catch(() => cache.delete(nome));
    cache.set(nome, p);
  }
  return cache.get(nome);
}

export async function carregarVarios(...nomes) {
  const valores = await Promise.all(nomes.map(carregar));
  return Object.fromEntries(nomes.map((n, i) => [n.replace(/-(\w)/g, (_, c) => c.toUpperCase()), valores[i]]));
}
