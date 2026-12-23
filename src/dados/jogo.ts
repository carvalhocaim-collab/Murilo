// Pontos de cuidado, meta da semana e conquistas de Relações.
// A meta é sua e semanal, não uma ofensiva por pessoa: cuidar não deve virar obrigação.

import type { Escrita } from './db';
import type { Pessoa } from './relacoes';
import { MODULO_ENSAIO } from './ensaio';
import { ITENS_RETRATO } from './retrato';
import { LICOES_REL, MODULO_TRILHA_REL, pontosLicao, type FeitoLicao } from './trilhaRelacoes';

export const META_SEMANA = 3;
export const PONTOS_NIVEL = 100;

export type Evento = { tipo: 'licao' | 'conversa' | 'gratidao' | 'previsao' | 'conferida' | 'missao' | 'ensaio'; em: Date; pontos: number };

/** Lições feitas, a partir do que ficou guardado (a primeira vez de cada uma). */
export function licoesFeitas(escritas: Escrita[]) {
  const m = new Map<string, FeitoLicao & { quando: Date }>();
  const ordem = [...escritas].filter((e) => e.modulo === MODULO_TRILHA_REL).sort((a, b) => a.em.getTime() - b.em.getTime());
  for (const e of ordem) {
    const l = LICOES_REL.at(e.indice);
    if (!l || m.has(l.id)) continue;
    try {
      const f = JSON.parse(e.texto) as FeitoLicao;
      m.set(l.id, { ...f, quando: new Date(e.em) });
    } catch { /* texto estranho: ignora */ }
  }
  return m;
}

export function eventos(pessoas: Pessoa[], escritas: Escrita[]): Evento[] {
  const out: Evento[] = [];
  for (const [, f] of licoesFeitas(escritas)) out.push({ tipo: 'licao', em: f.quando, pontos: pontosLicao(f) });
  for (const e of escritas) if (e.modulo === MODULO_ENSAIO) out.push({ tipo: 'ensaio', em: new Date(e.em), pontos: 8 });
  for (const p of pessoas) {
    for (const c of p.conversas) out.push({ tipo: 'conversa', em: new Date(c.em), pontos: 5 });
    for (const g of p.gratidao ?? []) out.push({ tipo: 'gratidao', em: new Date(g.em), pontos: 3 });
    for (const m of p.missoes ?? []) out.push({ tipo: 'missao', em: new Date(m.em), pontos: 5 });
    for (const v of p.previsoes ?? []) {
      out.push({ tipo: 'previsao', em: new Date(v.em), pontos: 2 });
      if (v.resultado && v.conferidaEm) out.push({ tipo: 'conferida', em: new Date(v.conferidaEm), pontos: v.resultado === 'acertei' ? 8 : 5 });
    }
    for (const r of p.mapa ?? []) {
      out.push({ tipo: 'previsao', em: new Date(r.em), pontos: 2 });
      if (r.resultado && r.conferidaEm) out.push({ tipo: 'conferida', em: new Date(r.conferidaEm), pontos: r.resultado === 'acertei' ? 8 : 5 });
    }
  }
  return out;
}

/** Segunda-feira, 0h, da semana de `d`. */
export function inicioSemana(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

export function placar(pessoas: Pessoa[], escritas: Escrita[], hoje = new Date()) {
  const ev = eventos(pessoas, escritas);
  const pontos = ev.reduce((s, e) => s + e.pontos, 0);
  const ini = inicioSemana(hoje);
  // Uma previsão feita e conferida conta como um cuidado só.
  const semana = ev.filter((e) => e.em >= ini && e.em <= hoje && e.tipo !== 'previsao').length;
  return {
    pontos,
    nivel: Math.floor(pontos / PONTOS_NIVEL) + 1,
    noNivel: pontos % PONTOS_NIVEL,
    semana,
    metaFeita: semana >= META_SEMANA,
  };
}

export type Conquista = { id: string; nome: string; grego: string; descricao: string };

export const CONQUISTAS: Conquista[] = [
  { id: 'arche', nome: 'O começo', grego: 'Archḗ', descricao: 'Fez a primeira lição da trilha.' },
  { id: 'leitor', nome: 'Leitor de pessoas', grego: 'Anagnṓstēs', descricao: 'Terminou o trecho Ler.' },
  { id: 'orador', nome: 'Boa conversa', grego: 'Rhḗtōr', descricao: 'Terminou o trecho Falar.' },
  { id: 'cuidador', nome: 'Quem cuida', grego: 'Epiméleia', descricao: 'Terminou o trecho Cuidar.' },
  { id: 'pacificador', nome: 'Fazer as pazes', grego: 'Eirḗnē', descricao: 'Terminou o trecho Consertar.' },
  { id: 'retratista', nome: 'Retratista', grego: 'Eikṓn', descricao: 'Completou o retrato de duas pessoas.' },
  { id: 'oraculo', nome: 'Oráculo', grego: 'Manteîon', descricao: 'Acertou cinco previsões.' },
  { id: 'charis', nome: 'Gratidão', grego: 'Cháris', descricao: 'Anotou sete gratidões.' },
  { id: 'filia', nome: 'Amizade', grego: 'Philía', descricao: 'Registrou dez conversas.' },
  { id: 'ator', nome: 'Ensaio geral', grego: 'Hypokritḗs', descricao: 'Ensaiou três conversas com a IA.' },
  { id: 'semana', nome: 'Semana cheia', grego: 'Hebdomás', descricao: `Cumpriu a meta de ${META_SEMANA} cuidados numa semana.` },
];

export function conquistas(pessoas: Pessoa[], escritas: Escrita[], hoje = new Date()): Set<string> {
  const feitas = licoesFeitas(escritas);
  const todas = (trecho: string) => LICOES_REL.filter((l) => l.trecho === trecho).every((l) => feitas.has(l.id));
  const ev = eventos(pessoas, escritas);
  const porSemana = new Map<number, number>();
  for (const e of ev) if (e.tipo !== 'previsao') {
    const k = inicioSemana(e.em).getTime();
    porSemana.set(k, (porSemana.get(k) ?? 0) + 1);
  }
  const ganhou = new Set<string>();
  if (feitas.size >= 1) ganhou.add('arche');
  if (todas('ler')) ganhou.add('leitor');
  if (todas('falar')) ganhou.add('orador');
  if (todas('cuidar')) ganhou.add('cuidador');
  if (todas('consertar')) ganhou.add('pacificador');
  if (pessoas.filter((p) => p.retrato && p.retrato.respostas.filter((v) => v > 0).length === ITENS_RETRATO.length).length >= 2) ganhou.add('retratista');
  if (pessoas.flatMap((p) => p.previsoes ?? []).filter((v) => v.resultado === 'acertei').length >= 5) ganhou.add('oraculo');
  if (escritas.filter((e) => e.modulo === MODULO_ENSAIO).length >= 3) ganhou.add('ator');
  if (pessoas.flatMap((p) => p.gratidao ?? []).length >= 7) ganhou.add('charis');
  if (pessoas.flatMap((p) => p.conversas).length >= 10) ganhou.add('filia');
  if ([...porSemana.values()].some((n) => n >= META_SEMANA) || placar(pessoas, escritas, hoje).metaFeita) ganhou.add('semana');
  return ganhou;
}

/** Previsões: quantas foram conferidas e a taxa de acerto (quase vale meio). */
export function precisao(p: Pessoa) {
  const conf = (p.previsoes ?? []).filter((v) => v.resultado);
  if (!conf.length) return { conferidas: 0, taxa: null as number | null };
  const pts = conf.reduce((s, v) => s + (v.resultado === 'acertei' ? 1 : v.resultado === 'quase' ? 0.5 : 0), 0);
  return { conferidas: conf.length, taxa: Math.round((pts / conf.length) * 100) };
}

export const PERGUNTAS_PREVER = [
  'Qual foi a melhor parte da semana dela(e)?',
  'O que ela(e) vai querer fazer no fim de semana?',
  'Como ela(e) está se sentindo com a escola ou o trabalho?',
  'O que ela(e) vai achar de um programa novo que você vai sugerir?',
  'Qual música, série ou jogo ela(e) anda curtindo agora?',
  'Tem algo preocupando ela(e) nesses dias?',
];
