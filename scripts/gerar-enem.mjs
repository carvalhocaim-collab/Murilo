// Lê conteudo/enem/temas-*.json e questoes.json e gera src/conteudo/enem.json.
// Confere se cada ligação (momento, pessoa, país, aula) existe no app.
// Rode com: npm run conteudo
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = join(raiz, 'conteudo/enem');
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));

const mundo = json(join(raiz, 'src/conteudo/mundo.json'));
const existe = {
  marcos: new Set(mundo.marcos.map((m) => m.id)),
  pessoas: new Set(mundo.pessoas.map((p) => p.id)),
  paises: new Set(mundo.paises.map((p) => p.id)),
  aulas: new Set(json(join(raiz, 'src/conteudo/aulas.json')).map((a) => a.id)),
};
const DISCIPLINAS = [
  'historia', 'geografia', 'filosofia', 'sociologia', 'portugues', 'literatura', 'ingles', 'biologia', 'fisica', 'quimica', 'matematica',
];
// Os degraus de matemática moram no código; a ligação é conferida pelos testes.

const temas = readdirSync(pasta).filter((f) => f.startsWith('temas-')).sort().flatMap((f) =>
  json(join(pasta, f)).map((t) => {
    for (const k of ['id', 'disciplina', 'titulo', 'peso', 'comoCai', 'saber', 'armadilhas', 'ligacoes'])
      if (t[k] === undefined) throw new Error(`${f}/${t.id}: falta "${k}"`);
    if (t.exemplo && !(t.exemplo.problema && t.exemplo.resposta && t.exemplo.passos?.length >= 3 && t.exemplo.passos.every((p) => p.faz && p.porque)))
      throw new Error(`${f}/${t.id}: exemplo resolvido incompleto`);
    if (!DISCIPLINAS.includes(t.disciplina)) throw new Error(`${f}/${t.id}: disciplina ${t.disciplina}`);
    for (const [tipo, ids] of Object.entries(t.ligacoes))
      if (tipo !== 'capacidades')
        for (const id of ids) if (!existe[tipo]?.has(id)) throw new Error(`${f}/${t.id}: ${tipo} desconhecido ${id}`);
    return t;
  }),
).sort((a, b) => DISCIPLINAS.indexOf(a.disciplina) - DISCIPLINAS.indexOf(b.disciplina));
const idsTemas = new Set(temas.map((t) => t.id));
if (idsTemas.size !== temas.length) throw new Error('Tema repetido');

// questoes.json: escritas para treino. oficiais-*.json: tiradas das provas do Inep.
const questoes = [
  ...json(join(pasta, 'questoes.json')),
  ...readdirSync(pasta).filter((f) => f.startsWith('oficiais-')).sort().flatMap((f) => json(join(pasta, f))),
];
const idsQ = new Set();
for (const q of questoes) {
  if (idsQ.has(q.id)) throw new Error(`Questão repetida ${q.id}`);
  idsQ.add(q.id);
  if (!idsTemas.has(q.tema)) throw new Error(`${q.id}: tema ${q.tema}`);
  if (q.alternativas.length !== 5 || !(q.correta >= 0 && q.correta < 5)) throw new Error(`${q.id}: alternativas`);
  if (q.imagem && !existsSync(join(raiz, 'public', q.imagem.arquivo))) throw new Error(`${q.id}: falta a figura ${q.imagem.arquivo}`);
  if (q.imagem && !q.imagem.descricao) throw new Error(`${q.id}: figura sem descrição`);
  for (const k of q.oficial ? ['enunciado', 'explicacao'] : ['texto', 'fonte', 'enunciado', 'explicacao']) if (!q[k]) throw new Error(`${q.id}: falta ${k}`);
}

writeFileSync(join(raiz, 'src/conteudo/enem.json'), JSON.stringify({ temas, questoes }, null, 1) + '\n');
console.log(`ENEM: ${temas.length} temas, ${questoes.length} questões`);
