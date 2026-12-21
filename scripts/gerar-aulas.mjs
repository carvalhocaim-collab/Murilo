// Lê conteudo/aulas/<área>/*.json e gera src/conteudo/aulas.json.
// Cada cartão de aula recebe um id estável (p.<aula>-<n>) para entrar nas revisões.
// Rode com: npm run conteudo
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = join(raiz, 'conteudo/aulas');
const obrigatorios = ['id', 'nome', 'datas', 'ano', 'ficha', 'contexto', 'pergunta', 'conceitos', 'argumento', 'criticas', 'ligacao', 'leia', 'cartoes'];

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
    aulas.push(a);
  }
}
writeFileSync(join(raiz, 'src/conteudo/aulas.json'), JSON.stringify(aulas, null, 1) + '\n');
console.log(`${aulas.length} aulas, ${aulas.reduce((s, a) => s + a.cartoes.length, 0)} cartões`);
