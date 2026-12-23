// Lê conteudo/direitos/ (temas, poderes, como a lei funciona, Judiciário) e gera src/conteudo/direitos.json.
// Confere se cada lei tem fonte oficial, motivo, exemplo e limite, e se as ligações existem no app.
// Rode com: npm run conteudo
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = join(raiz, 'conteudo/direitos');
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));

const existe = {
  aulas: new Set(json(join(raiz, 'src/conteudo/aulas.json')).map((a) => a.id)),
  temas: new Set(json(join(raiz, 'src/conteudo/enem.json')).temas.map((t) => t.id)),
};
const fontes = json(join(pasta, 'fontes.json'));
const usadas = new Set();
// Site de governo, Congresso, Justiça ou Ministério Público, ou agência pública de notícias.
const oficial = (id) => /(^|\.)((gov|leg|jus|mp)\.br|agenciabrasil\.ebc\.com\.br|agenciagov\.ebc\.com\.br)$/.test(new URL(fontes[id].url).hostname);
const erro = (m) => { throw new Error(`direitos: ${m}`); };
const exigir = (o, campos, onde) => campos.forEach((k) => { if (!o[k]?.length) erro(`${onde}: falta "${k}"`); });
const usar = (ids, onde) => ids.forEach((id) => { if (!fontes[id]) erro(`${onde}: fonte desconhecida ${id}`); usadas.add(id); });
const data = (o, onde) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(o.conferido)) erro(`${onde}: data "conferido" inválida`); };
const cartoes = (lista, id) => lista.map((c, i) => ({ id: `d.${id}-${i + 1}`, modulo: `direito:${id}`, ...c }));

const temas = readdirSync(join(pasta, 'temas')).filter((f) => f.endsWith('.json')).sort().map((f) => {
  const t = json(join(pasta, 'temas', f));
  exigir(t, ['id', 'titulo', 'pergunta', 'resumo', 'leis', 'cartoes'], f);
  data(t, f);
  t.tipo ??= 'direito';
  if (!['direito', 'dever'].includes(t.tipo)) erro(`${f}: tipo desconhecido ${t.tipo}`);
  if (['poderes', 'leis', 'judiciario', 'partidos'].includes(t.id)) erro(`${f}: id reservado`);
  for (const l of t.leis) {
    exigir(l, ['id', 'nome', 'norma', 'diz', 'porque', 'exemplos', 'limites', 'usar', 'fontes'], `${t.id}/${l.id}`);
    usar(l.fontes, `${t.id}/${l.id}`);
    if (!l.fontes.some(oficial)) erro(`${t.id}/${l.id}: falta uma fonte oficial`);
  }
  if (t.debate.lados.length < 2) erro(`${t.id}: debate com um lado só`);
  usar(t.debate.fontes, `${t.id}: debate`);
  for (const [tipo, ids] of Object.entries(t.ligacoes))
    for (const id of ids) if (!existe[tipo]?.has(id)) erro(`${t.id}: ${tipo} desconhecido ${id}`);
  return { ...t, cartoes: cartoes(t.cartoes, t.id) };
});

const poderes = json(join(pasta, 'poderes.json'));
data(poderes, 'poderes');
const cargos = new Set(poderes.cargos.map((c) => c.id));
for (const c of poderes.cargos) {
  exigir(c, ['id', 'nome', 'nivel', 'poder', 'chega', 'tempo', 'faz', 'naoFaz', 'fontes'], c.id);
  usar(c.fontes, c.id);
}
for (const q of poderes.quem) {
  if (!q.opcoes.includes(q.certa)) erro(`quem: resposta fora das opções em "${q.situacao}"`);
  for (const o of q.opcoes) if (!cargos.has(o)) erro(`quem: cargo desconhecido ${o}`);
}
poderes.cartoes = cartoes(poderes.cartoes, 'poderes');

const comoFunciona = json(join(pasta, 'como-funciona.json'));
data(comoFunciona, 'como-funciona');
usar([...comoFunciona.fontes, ...comoFunciona.escola.fontes], 'como-funciona');
comoFunciona.cartoes = cartoes(comoFunciona.cartoes, 'leis');

const judiciario = json(join(pasta, 'judiciario.json'));
data(judiciario, 'judiciario');
exigir(judiciario, ['tipos', 'ramos', 'degraus', 'quem', 'caminho', 'palavras', 'fontes'], 'judiciario');
usar(judiciario.fontes, 'judiciario');
judiciario.cartoes = cartoes(judiciario.cartoes, 'judiciario');

const situacoes = json(join(pasta, 'situacoes.json'));
const rotas = new Set(temas.flatMap((t) => t.leis.map((l) => `${t.id}/${l.id}`)));
for (const s of situacoes) if (!rotas.has(s.ir)) erro(`situação sem lei: ${s.ir}`);
for (const id of Object.keys(fontes)) if (!usadas.has(id)) erro(`fonte sem uso ${id}`);

writeFileSync(join(raiz, 'src/conteudo/direitos.json'), JSON.stringify({ temas, poderes, comoFunciona, judiciario, situacoes, fontes }, null, 1) + '\n');
console.log(`Direitos: ${temas.length} temas, ${rotas.size} leis explicadas, ${cargos.size} cargos`);
