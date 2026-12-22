// Lê conteudo/brasil/*.json (os temas de Brasil hoje) e gera src/conteudo/brasil.json.
// Confere se cada número, causa e solução tem fonte e se as ligações existem no app.
// Rode com: npm run conteudo
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = join(raiz, 'conteudo/brasil');
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));

const existe = {
  aulas: new Set(json(join(raiz, 'src/conteudo/aulas.json')).map((a) => a.id)),
  temas: new Set(json(join(raiz, 'src/conteudo/enem.json')).temas.map((t) => t.id)),
};
const SELOS = ['forte', 'media', 'fraca'];

const temas = readdirSync(pasta).filter((f) => f.endsWith('.json')).sort().map((f) => {
  const t = json(join(pasta, f));
  const erro = (m) => { throw new Error(`${f}: ${m}`); };
  for (const k of ['id', 'titulo', 'pergunta', 'area', 'conferido', 'resumo', 'numeros', 'cuidado', 'causas', 'solucoes', 'intervencao', 'ligacoes', 'cartoes', 'fontes'])
    if (t[k] === undefined) erro(`falta "${k}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t.conferido)) erro('data "conferido" inválida');

  const fontes = new Set(t.fontes.map((x) => x.id));
  const usadas = new Set();
  const usar = (id, onde) => {
    if (!fontes.has(id)) erro(`${onde}: fonte desconhecida ${id}`);
    usadas.add(id);
  };
  t.numeros.forEach((n) => usar(n.fonte, n.valor));
  (t.cuidadoFontes ?? []).forEach((x) => usar(x, 'cuidado'));
  for (const c of t.causas) {
    if (!['fato', 'debate'].includes(c.tipo)) erro(`${c.titulo}: tipo ${c.tipo}`);
    if (c.tipo === 'fato' && !c.fonte) erro(`${c.titulo}: fato sem fonte`);
    if (c.fonte) usar(c.fonte, c.titulo);
  }
  for (const s of t.solucoes) {
    for (const k of ['nome', 'quem', 'ideia', 'selo', 'evidencia', 'custo', 'critica']) if (!s[k]) erro(`${s.nome}: falta ${k}`);
    if (!SELOS.includes(s.selo)) erro(`${s.nome}: selo ${s.selo}`);
    if (!s.fontes?.length) erro(`${s.nome}: sem fonte`);
    s.fontes.forEach((x) => usar(x, s.nome));
  }
  if (t.recente) usar(t.recente.fonte, 'recente');
  for (const x of fontes) if (!usadas.has(x)) erro(`fonte sem uso ${x}`);
  for (const [tipo, ids] of Object.entries(t.ligacoes))
    for (const id of ids) if (!existe[tipo]?.has(id)) erro(`${tipo} desconhecido ${id}`);

  t.cartoes = t.cartoes.map((c, i) => ({ id: `b.${t.id}-${i + 1}`, modulo: `brasil:${t.id}`, nivel: c.nivel, frente: c.frente, verso: c.verso }));
  return t;
});

writeFileSync(join(raiz, 'src/conteudo/brasil.json'), JSON.stringify(temas, null, 1) + '\n');
console.log(`Brasil hoje: ${temas.length} temas, ${temas.reduce((n, t) => n + t.cartoes.length, 0)} cartões`);
