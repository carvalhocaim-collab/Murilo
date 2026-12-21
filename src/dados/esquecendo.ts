// O que está escapando da memória: cartões frágeis e questões do ENEM que você errou.
// Lógica pura, sem banco, para poder testar.
import type { RespostaEnem } from './db';
import { agendador, State, type Estados, type EstadoCartao } from './srs';

/** Chance de lembrar abaixo disso, mesmo antes de vencer, conta como "escapando". */
export const LIMIAR_ESCAPANDO = 0.85;

export type Escapando = { estado: EstadoCartao; chance: number; lapsos: number };

/**
 * Cartões que você está esquecendo: os que já foram esquecidos duas vezes ou mais,
 * e os que ainda não venceram mas cuja chance de lembrar caiu abaixo de 85%.
 * Os vencidos ficam de fora, porque já estão nas Revisões.
 */
export function cartoesEscapando(estados: Estados, agora: Date, retencao = 0.9): Escapando[] {
  const f = agendador(retencao);
  const lista: Escapando[] = [];
  for (const e of estados.values()) {
    if (e.card.state === State.New || e.card.due.getTime() <= agora.getTime()) continue;
    const chance = f.get_retrievability(e.card, agora, false);
    const lapsos = e.card.lapses;
    if (lapsos >= 2 || (e.card.state === State.Review && chance < LIMIAR_ESCAPANDO)) lista.push({ estado: e, chance, lapsos });
  }
  return lista.sort((a, b) => b.lapsos - a.lapsos || a.chance - b.chance);
}

/** Intervalos (em dias) para refazer uma questão errada, a cada acerto seguido depois do erro. */
export const INTERVALOS_ENEM = [1, 3, 7, 21, 60];

export type QuestaoARefazer = { questao: string; vence: Date; acertosSeguidos: number };

/**
 * Agenda das questões do ENEM que você já errou: voltam 1 dia depois do erro e,
 * a cada acerto seguido, em 3, 7, 21 e 60 dias. Depois de 5 acertos seguidos, saem da agenda.
 */
export function agendaEnem(respostas: RespostaEnem[]): QuestaoARefazer[] {
  const porQuestao = new Map<string, RespostaEnem[]>();
  for (const r of respostas) porQuestao.set(r.questao, [...(porQuestao.get(r.questao) ?? []), r]);
  const agenda: QuestaoARefazer[] = [];
  for (const [questao, rs] of porQuestao) {
    rs.sort((a, b) => a.em.getTime() - b.em.getTime());
    const ultimoErro = rs.map((r) => r.certa).lastIndexOf(false);
    if (ultimoErro < 0) continue;
    const acertosSeguidos = rs.length - 1 - ultimoErro;
    if (acertosSeguidos >= INTERVALOS_ENEM.length) continue;
    const ultima = rs[rs.length - 1].em;
    agenda.push({ questao, acertosSeguidos, vence: new Date(ultima.getTime() + INTERVALOS_ENEM[acertosSeguidos] * 86400000) });
  }
  return agenda.sort((a, b) => a.vence.getTime() - b.vence.getTime());
}

export const enemVencidas = (respostas: RespostaEnem[], agora: Date) =>
  agendaEnem(respostas).filter((q) => q.vence.getTime() <= agora.getTime());
