// Lê conteudo/aulas/<área>/*.json e gera src/conteudo/aulas.json.
// Cada cartão de aula recebe um id estável (p.<aula>-<n>) para entrar nas revisões.
// Rode com: npm run conteudo
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = join(raiz, 'conteudo/aulas');
const obrigatorios = ['id', 'nome', 'datas', 'ano', 'ficha', 'contexto', 'pergunta', 'conceitos', 'argumento', 'criticas', 'ligacao', 'leia', 'cartoes'];

// Roteiros da aula guiada pela Coruja: conteudo/guiadas/<área>.json, por id de aula.
const pastaGuiadas = join(raiz, 'conteudo/guiadas');
const guiadas = {};
for (const arq of readdirSync(pastaGuiadas).filter((f) => f.endsWith('.json'))) Object.assign(guiadas, JSON.parse(readFileSync(join(pastaGuiadas, arq), 'utf8')));

function validarGuiada(a, g) {
  if (!Array.isArray(g.passos) || g.passos.length < 3 || g.passos.length > 6) throw new Error(`${a.id}: a aula guiada precisa de 3 a 6 passos`);
  const nomes = new Set(a.conceitos.map((c) => c.nome));
  for (const p of g.passos) {
    if (!nomes.has(p.conceito)) throw new Error(`${a.id}: passo "${p.conceito}" não é um conceito da aula`);
    for (const k of ['pergunta', 'palavra']) if (typeof p[k] !== 'string' || !p[k].trim()) throw new Error(`${a.id}/${p.conceito}: falta "${k}"`);
    if (!p.esperadas?.length) throw new Error(`${a.id}/${p.conceito}: faltam ideias esperadas`);
    if (p.pergunta.toLowerCase().includes(p.palavra.toLowerCase())) throw new Error(`${a.id}/${p.conceito}: a palavra-chave "${p.palavra}" já aparece na pergunta`);
    if (!p.erros?.length) throw new Error(`${a.id}/${p.conceito}: faltam erros comuns`);
  }
  if (!g.pratica?.pergunta || !g.pratica.esperadas?.length) throw new Error(`${a.id}: falta a prática da aula guiada`);
}

const aulas = [];
const ids = new Set();
for (const area of readdirSync(pasta).sort()) {
  for (const arq of readdirSync(join(pasta, area)).filter((f) => f.endsWith('.json')).sort()) {
    const a = JSON.parse(readFileSync(join(pasta, area, arq), 'utf8'));
    for (const k of obrigatorios) if (a[k] === undefined) throw new Error(`${area}/${arq}: falta "${k}"`);
    if (ids.has(a.id)) throw new Error(`Aula repetida: ${a.id}`);
    ids.add(a.id);
    a.area = area;
    a.cartoes = a.cartoes.map((c, i) => {
      if (![1, 2, 3, 4].includes(c.nivel)) throw new Error(`${a.id}: nível inválido`);
      return { id: `p.${a.id}-${i + 1}`, modulo: `aula:${a.id}`, nivel: c.nivel, frente: c.frente, verso: c.verso };
    });
    if (guiadas[a.id]) {
      validarGuiada(a, guiadas[a.id]);
      a.guiada = guiadas[a.id];
    }
    aulas.push(a);
  }
}
for (const id of Object.keys(guiadas)) if (!ids.has(id)) throw new Error(`Aula guiada sem aula: ${id}`);
writeFileSync(join(raiz, 'src/conteudo/aulas.json'), JSON.stringify(aulas, null, 1) + '\n');
console.log(`${aulas.length} aulas, ${aulas.reduce((s, a) => s + a.cartoes.length, 0)} cartões, ${aulas.filter((a) => a.guiada).length} com aula guiada`);
