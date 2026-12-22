// Baixa os retratos (Wikimedia Commons, só licenças livres) e as capas dos livros (Open Library)
// para public/imagens/, e escreve src/conteudo/imagens.json com o crédito e a licença de cada uma.
// As imagens vão junto no app, para funcionar sem internet.
// Rode com: node scripts/baixar-imagens.mjs   (precisa de internet; pode rodar de novo, só baixa o que falta)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { RETRATOS, RETRATO_DA_FICHA } from './imagens-alvos.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = join(raiz, 'public/imagens');
const saida = join(raiz, 'src/conteudo/imagens.json');
mkdirSync(join(pasta, 'pessoas'), { recursive: true });
mkdirSync(join(pasta, 'livros'), { recursive: true });

const AGENTE = 'CentroDeEstudosBot/1.1 (+https://www.mediawiki.org/wiki/API:Etiquette; app pessoal de estudos)';
const anterior = existsSync(saida) ? JSON.parse(readFileSync(saida, 'utf8')) : { pessoas: {}, livros: {} };
const out = { retratoDaFicha: RETRATO_DA_FICHA, pessoas: anterior.pessoas ?? {}, livros: anterior.livros ?? {} };

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
// A Wikimedia limita pedidos por minuto: em 429, espera o tempo que ela pede.
async function pedir(url) {
  for (let i = 0; i < 6; i++) {
    let r;
    try { r = await fetch(url, { headers: { 'User-Agent': AGENTE } }); } catch { await espera(3000 * (i + 1)); continue; }
    if (r.ok) return r;
    const depois = Number(r.headers.get('retry-after')) || 5 * (i + 1);
    if (r.status === 429 || r.status >= 500) { await espera(Math.min(depois, 90) * 1000); continue; }
    throw new Error(`${r.status} ${url}`);
  }
  throw new Error(`falhou: ${url}`);
}
const json = async (url) => (await pedir(url)).json();
async function baixar(url, destino) {
  writeFileSync(destino, Buffer.from(await (await pedir(url)).arrayBuffer()));
}
const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const semTags = (s = '') =>
  s.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ENTIDADES[e]).replace(/\s+/g, ' ').trim();
const LIVRE = /public domain|no restrictions|domínio público|^pd|cc0|cc[- ]by|gfdl|attribution|free art/i;

// Retratos em lote: 50 artigos por pedido à Wikipedia e 50 arquivos por pedido ao Commons.
async function retratos(alvos) {
  const rel = {};
  const faltam = alvos.filter(([chave]) => !(out.pessoas[chave] && existsSync(join(pasta, 'pessoas', out.pessoas[chave].arquivo))));
  for (const [chave] of alvos) if (!faltam.some(([c]) => c === chave)) rel[chave] = 'já tinha';
  const imagemDoTitulo = {};
  for (let i = 0; i < faltam.length; i += 50) {
    const lote = faltam.slice(i, i + 50).map(([, t]) => t);
    const q = await json(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=name&pilimit=50&redirects=1&titles=${encodeURIComponent(lote.join('|'))}`);
    const ida = {};
    for (const n of q.query?.normalized ?? []) ida[n.from] = n.to;
    for (const n of q.query?.redirects ?? []) ida[n.from] = n.to;
    const porTitulo = {};
    for (const pg of Object.values(q.query?.pages ?? {})) porTitulo[pg.title] = pg;
    for (const t of lote) {
      let x = t; for (let k = 0; k < 3 && ida[x]; k++) x = ida[x];
      const pg = porTitulo[x];
      if (pg?.pageimage) imagemDoTitulo[t] = { arquivo: `File:${pg.pageimage}`, nome: pg.title };
    }
    await espera(1500);
  }
  const arquivos = [...new Set(Object.values(imagemDoTitulo).map((x) => x.arquivo))];
  const info = {};
  for (let i = 0; i < arquivos.length; i += 50) {
    const lote = arquivos.slice(i, i + 50);
    const c = await json(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=330&titles=${encodeURIComponent(lote.join('|'))}`);
    const ida = {};
    for (const n of c.query?.normalized ?? []) ida[n.from] = n.to;
    const porTitulo = {};
    for (const pg of Object.values(c.query?.pages ?? {})) porTitulo[pg.title] = pg.imageinfo?.[0];
    for (const a of lote) info[a] = porTitulo[ida[a] ?? a];
    await espera(1500);
  }
  for (const [chave, titulo] of faltam) {
    try {
      const im = imagemDoTitulo[titulo];
      if (!im) { rel[chave] = 'sem imagem no artigo'; continue; }
      const inf = info[im.arquivo];
      if (!inf?.thumburl) { rel[chave] = 'imagem fora do Commons (não livre)'; continue; }
      const md = inf.extmetadata ?? {};
      const licenca = semTags(md.LicenseShortName?.value) || semTags(md.License?.value);
      if (!LIVRE.test(licenca)) { rel[chave] = `licença não livre: ${licenca}`; continue; }
      const ext = (inf.thumburl.match(/\.(jpe?g|png)(?:$|\?)/i)?.[1] ?? 'jpg').toLowerCase().replace('jpeg', 'jpg');
      const nome = `${chave}.${ext}`;
      await baixar(inf.thumburl, join(pasta, 'pessoas', nome));
      out.pessoas[chave] = { arquivo: nome, nome: im.nome, autor: semTags(md.Artist?.value).slice(0, 160) || 'desconhecido', licenca, fonte: inf.descriptionurl };
      rel[chave] = 'ok';
      guardar();
    } catch (e) { rel[chave] = `erro: ${e.message}`; }
    await espera(1200);
  }
  return rel;
}

const normal = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const VAZIAS = new Set('a o as os um uma de da do das dos e em no na nos nas para por com sobre the of and an to in on la le les el des du'.split(' '));
const palavras = (s) => normal(s).split(' ').filter((w) => w.length > 2 && !VAZIAS.has(w));
async function capa(livro) {
  if (out.livros[livro.id] && existsSync(join(pasta, 'livros', out.livros[livro.id].arquivo))) return 'já tinha';
  const autor = livro.autor.split(/ e |,/)[0].trim();
  const sobrenome = palavras(autor).at(-1) ?? '';
  const titulo = livro.titulo.replace(/\(.*?\)/g, '').split(/[:—]/)[0].trim();
  const r = await json(`https://openlibrary.org/search.json?q=${encodeURIComponent(`${titulo} ${autor}`)}&fields=key,title,cover_i,language,author_name&limit=10`);
  const doAutor = (r.docs ?? []).filter((d) => d.cover_i && (d.author_name ?? []).some((n) => normal(n).includes(sobrenome)));
  const alvo = palavras(titulo);
  const parecido = (d) => { const w = palavras(d.title); return alvo.filter((x) => w.includes(x)).length >= Math.min(2, alvo.length); };
  const d = doAutor.find(parecido) ?? doAutor.find((x) => x.language?.includes('por'));
  if (!d) return 'sem capa';
  const nome = `${livro.id}.jpg`;
  await baixar(`https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`, join(pasta, 'livros', nome));
  out.livros[livro.id] = {
    arquivo: nome,
    edicao: parecido(d) && d.language?.includes('por') ? 'capa de uma edição desta obra' : `capa de outra edição (${d.title})`,
    fonte: `https://openlibrary.org${d.key}`,
  };
  return 'ok';
}

const guardar = () => writeFileSync(saida, JSON.stringify(out, null, 1) + '\n');
const relatorio = { pessoas: {}, livros: {} };
// --so-capas ou --so-retratos para rodar só uma parte.
const so = process.argv.find((x) => x.startsWith('--so-'));
if (so !== '--so-capas') relatorio.pessoas = await retratos(Object.entries(RETRATOS));
const biblioteca = JSON.parse(readFileSync(join(raiz, 'src/conteudo/biblioteca.json'), 'utf8'));
for (const l of so === '--so-retratos' ? [] : biblioteca.areas.flatMap((a) => a.leituras)) {
  try { relatorio.livros[l.id] = await capa(l); if (relatorio.livros[l.id] === 'ok') guardar(); } catch (e) { relatorio.livros[l.id] = `erro: ${e.message}`; }
  await espera(1000);
}
writeFileSync(saida, JSON.stringify(out, null, 1) + '\n');
const conta = (o) => Object.values(o).filter((v) => v === 'ok' || v === 'já tinha').length;
console.log(`Retratos: ${conta(relatorio.pessoas)} de ${Object.keys(relatorio.pessoas).length}. Capas: ${conta(relatorio.livros)} de ${Object.keys(relatorio.livros).length}.`);
for (const [k, v] of Object.entries({ ...relatorio.pessoas, ...relatorio.livros })) if (v !== 'ok' && v !== 'já tinha') console.log(`  ${k}: ${v}`);
