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

// Aulas de história recente: todo fato e toda leitura apontam para uma fonte com link.
function validarFontes(a) {
  const comFontes = [...(a.linha ?? []), ...(a.comparacao ?? []), ...(a.leituras ?? []).flatMap((l) => l.itens)];
  if (!comFontes.length) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.conferido ?? '')) throw new Error(`${a.id}: falta o dia da conferência`);
  const fontes = new Map((a.fontes ?? []).map((f) => [f.id, f]));
  for (const f of fontes.values()) if (!f.nome || !f.url?.startsWith('https://')) throw new Error(`${a.id}: fonte incompleta ${f.id}`);
  const usadas = new Set();
  for (const x of comFontes) {
    const onde = `${a.id}/${x.titulo ?? x.tema ?? x.nome}`;
    if (!x.fontes?.length) throw new Error(`${onde}: falta a fonte`);
    for (const id of x.fontes) {
      if (!fontes.has(id)) throw new Error(`${onde}: fonte desconhecida ${id}`);
      usadas.add(id);
    }
  }
  for (const id of fontes.keys()) if (!usadas.has(id)) throw new Error(`${a.id}: fonte sem uso ${id}`);
  for (const l of a.leituras ?? []) {
    if (l.itens.length < 2) throw new Error(`${a.id}: "${l.pergunta}" precisa de duas leituras ou mais`);
    for (const x of l.itens) if (!x.quem || !x.texto || !x.limite) throw new Error(`${a.id}/${x.nome}: leitura incompleta`);
  }
}

// Aulas conferidas: data, fontes com link e correções que apontam para uma dessas fontes.
function validarRevisao(a) {
  if (!a.revisao) return;
  const { em, fontes, correcoes } = a.revisao;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(em ?? '')) throw new Error(`${a.id}: falta o dia da revisão`);
  if (!fontes?.length) throw new Error(`${a.id}: revisão sem fontes`);
  for (const f of fontes) if (!f.nome || !f.url?.startsWith('https://')) throw new Error(`${a.id}: fonte incompleta ${f.nome}`);
  const urls = new Set(fontes.map((f) => f.url));
  for (const c of correcoes) {
    if (!c.antes || !c.depois) throw new Error(`${a.id}: correção incompleta`);
    if (c.fonte && !urls.has(c.fonte)) throw new Error(`${a.id}: correção com fonte fora da lista`);
  }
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
    validarFontes(a);
    validarRevisao(a);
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
