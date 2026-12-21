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

const AGENTE = 'CentroDeEstudos/1.0 (app pessoal de estudos; imagens com crédito)';
const anterior = existsSync(saida) ? JSON.parse(readFileSync(saida, 'utf8')) : { pessoas: {}, livros: {} };
const out = { retratoDaFicha: RETRATO_DA_FICHA, pessoas: anterior.pessoas ?? {}, livros: anterior.livros ?? {} };

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(url) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': AGENTE } });
    if (r.ok) return r.json();
    await espera(1500 * (i + 1));
  }
  throw new Error(`falhou: ${url}`);
}
async function baixar(url, destino) {
  const r = await fetch(url, { headers: { 'User-Agent': AGENTE } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
}
const semTags = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const LIVRE = /public domain|domínio público|^pd|cc0|cc[- ]by|gfdl|attribution|free art/i;

async function retrato(chave, titulo) {
  if (out.pessoas[chave] && existsSync(join(pasta, 'pessoas', out.pessoas[chave].arquivo))) return 'já tinha';
  const q = await json(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=name&redirects=1&titles=${encodeURIComponent(titulo)}`);
  const pg = Object.values(q.query?.pages ?? {})[0];
  if (!pg?.pageimage) return 'sem imagem no artigo';
  const arq = `File:${pg.pageimage}`;
  const c = await json(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=320&titles=${encodeURIComponent(arq)}`);
  const info = Object.values(c.query?.pages ?? {})[0]?.imageinfo?.[0];
  if (!info) return 'imagem fora do Commons (não livre)';
  const md = info.extmetadata ?? {};
  const licenca = semTags(md.LicenseShortName?.value) || semTags(md.License?.value);
  if (!LIVRE.test(licenca)) return `licença não livre: ${licenca}`;
  const ext = (info.thumburl.match(/\.(jpe?g|png)(?:$|\?)/i)?.[1] ?? 'jpg').toLowerCase().replace('jpeg', 'jpg');
  const nome = `${chave}.${ext}`;
  await baixar(info.thumburl, join(pasta, 'pessoas', nome));
  out.pessoas[chave] = {
    arquivo: nome,
    nome: pg.title,
    autor: semTags(md.Artist?.value).slice(0, 160) || 'desconhecido',
    licenca,
    fonte: info.descriptionurl,
  };
  return 'ok';
}

const normal = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
async function capa(livro) {
  if (out.livros[livro.id] && existsSync(join(pasta, 'livros', out.livros[livro.id].arquivo))) return 'já tinha';
  const autor = livro.autor.split(/ e |,/)[0].trim();
  const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(livro.titulo)}&author=${encodeURIComponent(autor)}&fields=key,title,cover_i,language&limit=10`;
  const r = await json(url);
  const alvo = normal(livro.titulo);
  const docs = (r.docs ?? []).filter((d) => d.cover_i && normal(d.title).includes(alvo.split(' ').slice(0, 3).join(' ')));
  const d = docs.find((x) => x.language?.includes('por')) ?? docs[0];
  if (!d) return 'sem capa';
  const nome = `${livro.id}.jpg`;
  await baixar(`https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`, join(pasta, 'livros', nome));
  out.livros[livro.id] = {
    arquivo: nome,
    edicao: d.language?.includes('por') ? 'edição em português' : 'capa de outra edição',
    fonte: `https://openlibrary.org${d.key}`,
  };
  return 'ok';
}

const relatorio = { pessoas: {}, livros: {} };
for (const [chave, titulo] of Object.entries(RETRATOS)) {
  try { relatorio.pessoas[chave] = await retrato(chave, titulo); } catch (e) { relatorio.pessoas[chave] = `erro: ${e.message}`; }
  await espera(150);
}
const biblioteca = JSON.parse(readFileSync(join(raiz, 'src/conteudo/biblioteca.json'), 'utf8'));
for (const l of biblioteca.areas.flatMap((a) => a.leituras)) {
  try { relatorio.livros[l.id] = await capa(l); } catch (e) { relatorio.livros[l.id] = `erro: ${e.message}`; }
  await espera(300);
}
writeFileSync(saida, JSON.stringify(out, null, 1) + '\n');
const conta = (o) => Object.values(o).filter((v) => v === 'ok' || v === 'já tinha').length;
console.log(`Retratos: ${conta(relatorio.pessoas)} de ${Object.keys(RETRATOS).length}. Capas: ${conta(relatorio.livros)} de ${Object.keys(relatorio.livros).length}.`);
for (const [k, v] of Object.entries({ ...relatorio.pessoas, ...relatorio.livros })) if (v !== 'ok' && v !== 'já tinha') console.log(`  ${k}: ${v}`);
