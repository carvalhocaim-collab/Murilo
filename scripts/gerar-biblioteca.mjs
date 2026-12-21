// Lê conteudo/guia-de-pensadores.md e gera src/conteudo/biblioteca.json.
// Rode com: npm run conteudo
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const linhas = readFileSync(join(raiz, 'conteudo/guia-de-pensadores.md'), 'utf8')
  .split('\n').map((l) => l.trim()).filter((l) => l && l !== '·');

const celulas = (l) => l.replace(/^\|\s*\|\s*/, '').split(' | ').map((c) => c.trim());
const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Separa "Nome (datas) e Outro (datas) Biografia..." em nome e biografia.
function pensador(l) {
  const m = l.match(/^(.*?\([^)]*\d[^)]*\))\s*(?!e\s)(\S.*)$/s);
  if (!m) throw new Error(`Pensador sem datas: ${l.slice(0, 80)}`);
  return { id: slug(m[1].replace(/\(.*?\)/g, '')), nome: m[1], biografia: m[2], ideia: '', ligacao: '', cuidados: [] };
}

const areas = [];
let area = null, secao = null, ultimo = null;
const intro = [];
let fimAreas = linhas.findIndex((l) => l.startsWith('## Plano de 12 meses'));

for (const l of linhas.slice(0, fimAreas)) {
  let m;
  if ((m = l.match(/^## (\d+)\. (.*)$/))) {
    area = { id: slug(m[2]), numero: +m[1], nome: m[2], intro: '', pensadores: [], leituras: [], criticas: [], fontes: '' };
    areas.push(area); secao = 'intro'; continue;
  }
  if (!area) { if (!l.startsWith('#')) intro.push(l); continue; }
  if (l === '### Pensadores de referência') { secao = 'pensadores'; continue; }
  if (l === '### Escada de leituras') { secao = 'leituras'; continue; }
  if (l === '### Críticas para conhecer junto') { secao = 'criticas'; continue; }
  if (/^(Fonte|Fontes|Para aprofundar)/.test(l)) { area.fontes = l; continue; }
  if (secao === 'intro') { area.intro += (area.intro ? ' ' : '') + l; continue; }
  if (secao === 'pensadores') {
    if (l.startsWith('- ')) {
      const t = l.slice(2);
      if (t.startsWith('Ideia central:')) ultimo.ideia = t.slice(14).trim();
      else if (t.startsWith('Ligação com o')) ultimo.ligacao = t.replace(/^Ligação com o (Rascunho|aplicativo):\s*/, '');
      else ultimo.cuidados.push(t.replace(/^Cuidado:\s*/, ''));
    } else { ultimo = pensador(l); area.pensadores.push(ultimo); }
    continue;
  }
  if (secao === 'leituras') {
    const c = celulas(l);
    if (c[0] === 'Nível') continue;
    if (c.length !== 5) throw new Error(`Linha de leitura inesperada: ${l}`);
    const [nivel, titulo, autor, edicao, porque] = c;
    area.leituras.push({ id: `${area.id}-${slug(titulo)}`, nivel: +nivel, titulo, autor, edicao, porque });
    continue;
  }
  if (secao === 'criticas' && l.startsWith('- ')) { area.criticas.push(l.slice(2)); continue; }
  throw new Error(`Linha não reconhecida (${area.nome}/${secao}): ${l.slice(0, 80)}`);
}

// Plano de 12 meses e conceitos do Rascunho
const resto = linhas.slice(fimAreas);
const tabela = (inicio) => {
  const i = resto.findIndex((l) => l.startsWith(inicio));
  const out = [];
  for (const l of resto.slice(i + 1)) {
    if (l.startsWith('#')) break;
    if (l.startsWith('| |')) out.push(celulas(l));
  }
  return out.slice(1);
};
const plano = tabela('## Plano de 12 meses').map(([mes, foco, leituras, nivel]) => ({ mes: +mes, foco, leituras, nivel: +nivel }));
const dialogos = tabela('### Onde cada conceito').map(([conceito, pensadores, porque]) => ({ conceito, pensadores, porque }));
const comecar = resto.slice(resto.indexOf('### Para começar esta semana') + 1).filter((l) => l.startsWith('- ')).map((l) => l.slice(2));

const total = areas.reduce((n, a) => n + a.pensadores.length, 0);
if (areas.length !== 7) throw new Error(`Esperava 7 áreas, achei ${areas.length}`);
writeFileSync(join(raiz, 'src/conteudo/biblioteca.json'),
  JSON.stringify({ geradoDe: 'conteudo/guia-de-pensadores.md', intro, areas, plano, dialogos, comecar }, null, 1) + '\n');
console.log(`${areas.length} áreas, ${total} fichas de pensadores, ${areas.reduce((n, a) => n + a.leituras.length, 0)} livros, ${plano.length} meses.`);
