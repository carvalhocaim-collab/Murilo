// Lê conteudo/paises/*.json e conteudo/marcos/*.json e gera src/conteudo/mundo.json.
// Os cartões de cada país recebem ids estáveis (g.<país>-<n>) para entrar nas revisões.
// Rode com: npm run conteudo
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (pasta) =>
  readdirSync(join(raiz, pasta)).filter((f) => f.endsWith('.json')).sort()
    .map((f) => ({ f, d: JSON.parse(readFileSync(join(raiz, pasta, f), 'utf8')) }));

const aulas = new Set(JSON.parse(readFileSync(join(raiz, 'src/conteudo/aulas.json'), 'utf8')).map((a) => a.id));
const areas = new Set(JSON.parse(readFileSync(join(raiz, 'src/conteudo/biblioteca.json'), 'utf8')).areas.map((a) => a.id));

const paises = ler('conteudo/paises').map(({ f, d }) => {
  for (const k of ['id', 'codigo', 'nome', 'continente', 'resumo', 'porque', 'linha', 'conexoes', 'aulas', 'cartoes'])
    if (d[k] === undefined) throw new Error(`${f}: falta "${k}"`);
  for (const a of d.aulas) if (!aulas.has(a)) throw new Error(`${f}: aula desconhecida ${a}`);
  for (const c of d.conexoes) if (!areas.has(c.area)) throw new Error(`${f}: área desconhecida ${c.area}`);
  d.cartoes = d.cartoes.map((c, i) => ({ id: `g.${d.id}-${i + 1}`, modulo: `pais:${d.id}`, nivel: c.nivel ?? 1, frente: c.frente, verso: c.verso }));
  return d;
});
const idsPaises = new Set(paises.map((p) => p.id));

// Detalhes de cada país (ficha, geografia, história em capítulos e livros), em arquivos separados.
for (const { f, d } of ler('conteudo/paises-detalhe')) {
  const p = paises.find((x) => x.id === d.id);
  if (!p) throw new Error(`${f}: país sem página ${d.id}`);
  for (const k of ['ficha', 'geografia', 'capitulos', 'livros']) if (d[k] === undefined) throw new Error(`${f}: falta "${k}"`);
  for (const l of d.livros) {
    if (!l.titulo || !l.autor || !l.sobre || ![1, 2, 3].includes(l.nivel)) throw new Error(`${f}: livro incompleto ${l.titulo}`);
  }
  for (const c of d.capitulos) if (!c.titulo || !c.periodo || !c.paragrafos?.length) throw new Error(`${f}: capítulo incompleto ${c.titulo}`);
  d.livros.sort((a, b) => a.nivel - b.nivel);
  Object.assign(p, { ficha: d.ficha, geografia: d.geografia, capitulos: d.capitulos, livros: d.livros });
}
const semDetalhe = paises.filter((p) => !p.capitulos).map((p) => p.id);
if (semDetalhe.length) console.warn(`Sem detalhes ainda: ${semDetalhe.join(', ')}`);

const marcos = ler('conteudo/marcos').flatMap(({ f, d }) =>
  d.map((m) => {
    for (const k of ['id', 'ano', 'data', 'titulo', 'texto', 'porque', 'areas', 'paises'])
      if (m[k] === undefined) throw new Error(`${f}/${m.id}: falta "${k}"`);
    for (const a of m.areas) if (!areas.has(a)) throw new Error(`${f}/${m.id}: área ${a}`);
    for (const a of m.aulas ?? []) if (!aulas.has(a)) throw new Error(`${f}/${m.id}: aula ${a}`);
    for (const p of m.paises) if (!idsPaises.has(p)) throw new Error(`${f}/${m.id}: país sem página ${p}`);
    return { aulas: [], ...m };
  }),
).sort((a, b) => a.ano - b.ano);
const ids = marcos.map((m) => m.id);
if (new Set(ids).size !== ids.length) throw new Error('Marco repetido');
const idsMarcos = new Set(ids);

// Pessoas que mudaram a história: as sub-histórias de cada momento.
const pessoas = ler('conteudo/pessoas').flatMap(({ f, d }) =>
  d.map((p) => {
    for (const k of ['id', 'nome', 'vida', 'paises', 'areas', 'papel', 'historia', 'mudou', 'marcos', 'aulas', 'cartoes'])
      if (p[k] === undefined) throw new Error(`${f}/${p.id}: falta "${k}"`);
    for (const x of p.paises) if (!idsPaises.has(x)) throw new Error(`${f}/${p.id}: país ${x}`);
    for (const x of p.areas) if (!areas.has(x)) throw new Error(`${f}/${p.id}: área ${x}`);
    for (const x of p.marcos) if (!idsMarcos.has(x)) throw new Error(`${f}/${p.id}: marco ${x}`);
    for (const x of p.aulas) if (!aulas.has(x)) throw new Error(`${f}/${p.id}: aula ${x}`);
    p.cartoes = p.cartoes.map((c, i) => ({ id: `h.${p.id}-${i + 1}`, modulo: `pessoa:${p.id}`, nivel: 1, frente: c.frente, verso: c.verso }));
    return p;
  }),
);
const idsPessoas = pessoas.map((p) => p.id);
if (new Set(idsPessoas).size !== idsPessoas.length) throw new Error('Pessoa repetida');

writeFileSync(join(raiz, 'src/conteudo/mundo.json'), JSON.stringify({ paises, marcos, pessoas }, null, 1) + '\n');
console.log(`${paises.length} países, ${marcos.length} marcos, ${pessoas.length} pessoas, ${paises.reduce((s, p) => s + p.cartoes.length, 0)} cartões de países`);
