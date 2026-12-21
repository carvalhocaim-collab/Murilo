// Lê conteudo/trilha-de-estudos.md e conteudo/perguntas-criticas-e-tensoes.json
// e gera src/conteudo/trilha.json, que o aplicativo usa.
// Rode com: npm run conteudo
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const md = readFileSync(join(raiz, 'conteudo/trilha-de-estudos.md'), 'utf8');
const perguntas = JSON.parse(readFileSync(join(raiz, 'conteudo/perguntas-criticas-e-tensoes.json'), 'utf8'));
const linhas = md.split('\n').map((l) => l.trim()).filter(Boolean);

const SECOES = {
  'Conceitos-chave': 'conceitos',
  'Autores e leituras': 'autores',
  'Evidências': 'evidencias',
  'Críticas': 'criticas',
  'Tensões com o Rascunho': 'tensoes',
  'Exercícios': 'exercicios',
};

// Separa "Rótulo: texto" quando o rótulo é curto.
function rotulo(texto) {
  const m = texto.match(/^([^:]{1,60}):\s+(.*)$/s);
  return m ? { rotulo: m[1].trim(), texto: capitalizar(m[2].trim()) } : { rotulo: '', texto };
}

// ---- Introdução e bibliografia (blocos de texto com subtítulos) ----
function blocos(inicio, fim) {
  const i = linhas.findIndex((l) => l === inicio);
  const j = fim ? linhas.findIndex((l, k) => k > i && l.startsWith(fim)) : linhas.length;
  const out = [];
  let atual = { titulo: '', paragrafos: [], itens: [] };
  for (const l of linhas.slice(i + 1, j)) {
    if (l.startsWith('- ')) atual.itens.push(l.slice(2));
    else if (l.length < 60 && !l.endsWith('.')) {
      if (atual.titulo || atual.paragrafos.length || atual.itens.length) out.push(atual);
      atual = { titulo: l, paragrafos: [], itens: [] };
    } else atual.paragrafos.push(l);
  }
  out.push(atual);
  return out;
}

const introducao = blocos('## Como usar esta trilha', '## Mapa da trilha');
const bibliografia = blocos('## Bibliografia e fontes confiáveis');

// ---- Mapa (tabela achatada: 5 colunas) ----
const iMapa = linhas.indexOf('## Mapa da trilha');
const mapaIntro = linhas[iMapa + 1];
const iCab = linhas.indexOf('Pergunta central', iMapa);
const mapa = {};
for (let k = iCab + 1; /^\d+$/.test(linhas[k]); k += 5) {
  const [n, livro, etapa, disciplinas, pergunta] = linhas.slice(k, k + 5);
  mapa[n] = { livro, etapa, disciplinas, perguntaCurta: pergunta };
}

// ---- Etapas e módulos ----
const etapas = [];
const modulos = [];
let modulo = null;
let secao = null;
const iFim = linhas.indexOf('## Bibliografia e fontes confiáveis');
for (const l of linhas.slice(linhas.findIndex((x) => x.startsWith('## Etapa 1')), iFim)) {
  let m;
  if ((m = l.match(/^## Etapa (\d+) — ([^:]+): (.*)$/))) {
    etapas.push({ numero: +m[1], nome: m[2].trim(), subtitulo: m[3].trim() });
    continue;
  }
  if ((m = l.match(/^### Módulo (\d+) — (.*) \(Livro ([IVXLC]+)\)$/))) {
    const n = +m[1];
    modulo = {
      id: `m${n}`,
      numero: n,
      titulo: m[2].trim(),
      livro: m[3],
      etapa: etapas.at(-1).numero,
      disciplinas: mapa[n]?.disciplinas ?? '',
      perguntaCurta: mapa[n]?.perguntaCurta ?? '',
      pergunta: '',
      sentencas: '',
      conceitos: [], autores: [], evidencias: [], criticas: [], tensoes: [], exercicios: [],
    };
    modulos.push(modulo);
    secao = null;
    continue;
  }
  if (!modulo) continue;
  if (l.startsWith('Pergunta central:')) { modulo.pergunta = capitalizar(l.slice(17).trim()); continue; }
  if (l.startsWith('Sentenças-âncora:')) { modulo.sentencas = l.slice(17).trim(); continue; }
  if (SECOES[l]) { secao = SECOES[l]; continue; }
  if (l.startsWith('- ') && secao) {
    const t = l.slice(2);
    if (secao === 'conceitos') {
      const r = rotulo(t);
      const p = r.rotulo.match(/^(.*?)\s*\(([^)]*)\)$/);
      modulo.conceitos.push({ nome: p ? p[1] : r.rotulo || t, disciplina: p ? p[2] : '', definicao: r.texto });
    } else if (secao === 'autores' || secao === 'exercicios') {
      modulo[secao].push(rotulo(t));
    } else modulo[secao].push(t);
    continue;
  }
  throw new Error(`Linha não reconhecida no módulo ${modulo.numero}: ${l}`);
}

function capitalizar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ---- Cartões de revisão ----
// nível 1 Vocabulário: um cartão por conceito-chave
// nível 2 Mapa: um cartão por módulo, sobre os autores e a pergunta central
// nível 3 Argumento: um cartão por crítica
// nível 4 Crítica: um cartão por tensão com o Rascunho
// nível 5 Autoria: exercícios escritos, sem cartão
const cartoes = [];
const faltando = [];
for (const mod of modulos) {
  mod.conceitos.forEach((c, i) => cartoes.push({
    id: `${mod.id}-v${i + 1}`, modulo: mod.id, nivel: 1,
    frente: `Explique com suas palavras: ${c.nome}${c.disciplina ? ` (${c.disciplina})` : ''}.`,
    verso: c.definicao,
  }));
  cartoes.push({
    id: `${mod.id}-a1`, modulo: mod.id, nivel: 2,
    frente: `Sobre a pergunta “${mod.pergunta}”, quais autores o módulo reúne e o que cada um traz?`,
    verso: mod.autores.map((a) => `${a.rotulo}: ${a.texto}`).join('\n'),
  });
  for (const [tipo, lista, nivel] of [['C', mod.criticas, 3], ['T', mod.tensoes, 4]]) {
    lista.forEach((texto, i) => {
      const chave = `M${mod.numero}${tipo}${i + 1}`;
      if (!perguntas[chave]) faltando.push(chave);
      cartoes.push({
        id: `${mod.id}-${tipo.toLowerCase()}${i + 1}`, modulo: mod.id, nivel,
        frente: perguntas[chave] ?? texto, verso: texto,
      });
    });
  }
}
if (faltando.length) throw new Error(`Faltam perguntas para: ${faltando.join(', ')}`);
if (modulos.length !== 13) throw new Error(`Esperava 13 módulos, achei ${modulos.length}`);

const saida = { geradoDe: 'conteudo/trilha-de-estudos.md', introducao, mapaIntro, etapas, modulos, cartoes, bibliografia };
writeFileSync(join(raiz, 'src/conteudo/trilha.json'), JSON.stringify(saida, null, 1) + '\n');
console.log(`${modulos.length} módulos, ${cartoes.length} cartões.`);
