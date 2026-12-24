// Lê conteudo/partidos/ (partidos, votações, dinheiro, polarização) e gera src/conteudo/partidos.json.
// Confere se tudo tem fonte e se as contas fecham: 513 deputados, 81 senadores e a soma de cada votação.
// Rode com: npm run conteudo
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const json = (f) => JSON.parse(readFileSync(join(raiz, 'conteudo/partidos', f), 'utf8'));
const erro = (m) => { throw new Error(`partidos: ${m}`); };

const { partidos, semDeputado, semPartido, fundoSemDeputado, conferido } = json('partidos.json');
const votacoes = json('votacoes.json');
const senado = json('votacoes-senado.json');
const doacoes = json('doacoes.json');
const guia = json('guia.json');
const fontes = json('fontes.json');

const STATUS = ['condenacao', 'denuncia', 'investigacao', 'absolvicao', 'anulada', 'arquivada', 'prescrita', 'punicao', 'acordo', 'recurso'];
const usadas = new Set();
const usar = (ids, onde) => {
  if (!ids?.length) erro(`${onde}: sem fonte`);
  for (const id of ids) { if (!fontes[id]) erro(`${onde}: fonte desconhecida ${id}`); usadas.add(id); }
};
const soma = (lista, f) => lista.reduce((n, x) => n + f(x), 0);

for (const d of [conferido, votacoes.conferido, senado.conferido, doacoes.conferido, guia.conferido]) if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) erro(`data "conferido" inválida: ${d}`);

for (const p of partidos) {
  for (const k of ['origem', 'diz', 'cobrar']) usar(p[k].fontes, `${p.id}: ${k}`);
  if (p.agora) usar(p.agora.fontes, `${p.id}: agora`);
  for (const c of p.casos) {
    if (!STATUS.includes(c.status)) erro(`${p.id}: situação desconhecida ${c.status}`);
    usar(c.fontes, `${p.id}: ${c.titulo}`);
  }
}
for (const p of semDeputado) usar(p.fontes, p.id);
const ids = new Set([...partidos, ...semDeputado].map((p) => p.id));
if (ids.size !== partidos.length + semDeputado.length) erro('id repetido');
if (ids.size !== 30) erro(`são 30 partidos registrados, e a lista tem ${ids.size}`);
if (soma(partidos, (p) => p.deputados) + semPartido.deputados !== 513) erro('os deputados não somam 513');
if (soma(partidos, (p) => p.senadores) + semPartido.senadores !== 81) erro('os senadores não somam 81');

// As do Senado sobre a mesma proposta aproveitam o texto da Câmara ("igual").
const votacoesSenado = senado.lista.map(({ igual, ...v }) => {
  if (!igual) return v;
  const camara = votacoes.lista.find((x) => x.id === igual) ?? erro(`${v.id}: votação desconhecida ${igual}`);
  const { oque, sim, nao, depois } = camara;
  return { nome: camara.nome, oque, sim, nao, ...(depois && !depois.startsWith('O Senado') && { depois }), ...v };
});
for (const v of [...votacoes.lista, ...votacoesSenado]) {
  for (const k of ['nome', 'data', 'oque', 'sim', 'nao']) if (!v[k]) erro(`${v.id}: falta ${k}`);
  usar(v.fontes, v.id);
  for (const id of Object.keys(v.votos)) if (!ids.has(id)) erro(`${v.id}: partido desconhecido ${id}`);
  [0, 1].forEach((i) => {
    const total = soma([...Object.values(v.votos), ...v.outros.map((o) => o.votos)], (x) => x[i]);
    if (total !== v.total[i]) erro(`${v.id}: ${i ? 'não' : 'sim'} soma ${total}, e o total é ${v.total[i]}`);
  });
}
usar(doacoes.fontes, 'doações');
for (const id of ids) if (!doacoes.porPartido[id]) erro(`${id}: sem doações`);
for (const id of Object.keys(doacoes.porPartido)) if (!ids.has(id)) erro(`doações: partido desconhecido ${id}`);
for (const j of votacoes.juntos) usar(j.fontes, j.titulo);

const { polarizacao: pol } = guia;
for (const x of [...guia.comoFunciona, ...guia.dinheiro, ...pol.numeros, ...pol.leituras, ...pol.historia, pol.imagina, pol.ideia, pol.melhora]) usar(x.fontes, x.nome ?? x.titulo ?? 'polarização');
for (const k of ['ideologia', 'bancadas', 'eleitos', 'senadores', 'fundao', 't1', 't2']) usadas.add(k);
for (const id of Object.keys(fontes)) if (!usadas.has(id)) erro(`fonte sem uso ${id}`);

const cartoes = guia.cartoes.map((c, i) => ({ id: `d.partidos-${i + 1}`, modulo: 'direito:partidos', ...c }));
const saida = {
  conferido,
  partidos: [...partidos].sort((a, b) => b.deputados - a.deputados || a.sigla.localeCompare(b.sigla, 'pt')),
  semDeputado: semDeputado.map((p) => ({ ...p, fundo: fundoSemDeputado[p.id] })).sort((a, b) => a.sigla.localeCompare(b.sigla, 'pt')),
  votacoes: votacoes.lista,
  votacoesSenado,
  doacoes,
  juntos: votacoes.juntos,
  ...guia,
  cartoes,
  fontes: Object.entries(fontes).map(([id, f]) => ({ id, ...f })),
};
writeFileSync(join(raiz, 'src/conteudo/partidos.json'), JSON.stringify(saida, null, 1) + '\n');
console.log(`Partidos: ${partidos.length} com deputados, ${semDeputado.length} sem, ${votacoes.lista.length} votações na Câmara, ${votacoesSenado.length} no Senado`);
