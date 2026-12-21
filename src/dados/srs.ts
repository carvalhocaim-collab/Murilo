// Lógica pura de revisão e níveis. Não acessa o banco, para poder ser testada.
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs';
import { cartoes, modulos, type CartaoConteudo, type Modulo, type Nivel } from '../conteudo';

export { Rating, State };
export type { Card, Grade };

/** Estado salvo de um cartão já apresentado ao estudante. */
export type EstadoCartao = { id: string; card: Card; introduzidoEm: Date };

/** Uma revisão feita, com a resposta escrita. */
export type Confianca = 1 | 2 | 3; // 1 = chute, 2 = acho que sei, 3 = tenho certeza

export type RegistroRevisao = {
  id?: number;
  cartao: string;
  nota: Grade;
  estadoAntes: State;
  resposta: string;
  em: Date;
  /** marcada antes de ver a referência; ausente em registros antigos */
  confianca?: Confianca;
};

/** Um cartão conta como firme quando a memória dele dura pelo menos duas semanas. */
export const LIMIAR_FIRME_DIAS = 14;

export function agendador(retencao: number) {
  return fsrs({ request_retention: retencao, enable_fuzz: true });
}

export function novoEstado(id: string, agora: Date): EstadoCartao {
  return { id, card: createEmptyCard(agora), introduzidoEm: agora };
}

export function responder(estado: EstadoCartao, nota: Grade, agora: Date, retencao: number): EstadoCartao {
  const { card } = agendador(retencao).next(estado.card, agora, nota);
  return { ...estado, card };
}

export function previsaoIntervalos(estado: EstadoCartao, agora: Date, retencao: number): Record<Grade, Date> {
  const p = agendador(retencao).repeat(estado.card, agora);
  return {
    [Rating.Again]: p[Rating.Again].card.due,
    [Rating.Hard]: p[Rating.Hard].card.due,
    [Rating.Good]: p[Rating.Good].card.due,
    [Rating.Easy]: p[Rating.Easy].card.due,
  } as Record<Grade, Date>;
}

export const firme = (e?: EstadoCartao) =>
  !!e && e.card.state === State.Review && e.card.stability >= LIMIAR_FIRME_DIAS;

export const vencido = (e: EstadoCartao, agora: Date) => e.card.due.getTime() <= agora.getTime();

export type Estados = Map<string, EstadoCartao>;

export function cartoesDoNivel(modulo: string, nivel: Nivel): CartaoConteudo[] {
  return cartoes.filter((c) => c.modulo === modulo && c.nivel === nivel);
}

export type SituacaoNivel = {
  nivel: Nivel;
  liberado: boolean;
  total: number;
  introduzidos: number;
  firmes: number;
  /** de 0 a 1 */
  progresso: number;
  erguido: boolean;
};

/**
 * Regras dos níveis de um módulo:
 * - o nível 1 está sempre liberado;
 * - o nível n+1 é liberado quando todos os cartões do nível n já foram estudados uma vez;
 * - um nível está erguido quando todos os seus cartões estão firmes (lembrados em revisões ao longo de semanas);
 * - o nível 5 (Autoria) não tem cartões: fica erguido quando cada exercício tem um texto salvo
 *   e os níveis 1 a 4 estão erguidos.
 */
export function situacaoModulo(m: Modulo, estados: Estados, exerciciosFeitos: number): SituacaoNivel[] {
  const out: SituacaoNivel[] = [];
  let liberado = true;
  for (const nivel of [1, 2, 3, 4] as Nivel[]) {
    const cs = cartoesDoNivel(m.id, nivel);
    const introduzidos = cs.filter((c) => estados.has(c.id)).length;
    const firmes = cs.filter((c) => firme(estados.get(c.id))).length;
    out.push({
      nivel, liberado, total: cs.length, introduzidos, firmes,
      progresso: cs.length ? firmes / cs.length : 1,
      erguido: cs.length > 0 && firmes === cs.length,
    });
    liberado = liberado && introduzidos === cs.length;
  }
  const total = m.exercicios.length;
  const feitos = Math.min(exerciciosFeitos, total);
  out.push({
    nivel: 5, liberado, total, introduzidos: feitos, firmes: feitos,
    progresso: total ? feitos / total : 1,
    erguido: out.every((s) => s.erguido) && feitos === total,
  });
  return out;
}

/** O nível do módulo é o mais alto erguido sem lacunas abaixo dele (0 = nenhum). */
export function nivelAtual(s: SituacaoNivel[]): number {
  let n = 0;
  for (const x of s) {
    if (!x.erguido) break;
    n = x.nivel;
  }
  return n;
}

/** Próximos cartões novos do módulo: do nível liberado mais baixo que ainda tem cartões não estudados. */
export function proximosNovos(m: Modulo, estados: Estados, exerciciosFeitos: number): CartaoConteudo[] {
  const s = situacaoModulo(m, estados, exerciciosFeitos);
  for (const x of s.slice(0, 4)) {
    if (!x.liberado) break;
    const novos = cartoesDoNivel(m.id, x.nivel).filter((c) => !estados.has(c.id));
    if (novos.length) return novos;
  }
  return [];
}

/**
 * Fila de revisões: os cartões vencidos, com módulos intercalados
 * (nunca dois cartões seguidos do mesmo módulo quando dá para evitar).
 */
export function filaRevisoes(estados: Estados, agora: Date, grupo: (id: string) => string = (id) => id.split('-')[0]): EstadoCartao[] {
  const vencidos = [...estados.values()].filter((e) => vencido(e, agora));
  vencidos.sort((a, b) => a.card.due.getTime() - b.card.due.getTime());
  const porModulo = new Map<string, EstadoCartao[]>();
  for (const e of vencidos) {
    const mod = grupo(e.id);
    porModulo.set(mod, [...(porModulo.get(mod) ?? []), e]);
  }
  const fila: EstadoCartao[] = [];
  let ultimo = '';
  while (fila.length < vencidos.length) {
    const candidatos = [...porModulo.entries()].filter(([, l]) => l.length);
    candidatos.sort((a, b) => b[1].length - a[1].length);
    const escolhido = candidatos.find(([k]) => k !== ultimo) ?? candidatos[0];
    fila.push(escolhido[1].shift()!);
    ultimo = escolhido[0];
  }
  return fila;
}

/** Placar honesto: quanto você lembrou em revisões de cartões que já estavam em revisão. */
export function placar(registros: RegistroRevisao[], agora: Date, dias = 30) {
  const desde = agora.getTime() - dias * 864e5;
  const validos = registros.filter(
    (r) => r.em.getTime() >= desde && (r.estadoAntes === State.Review || r.estadoAntes === State.Relearning),
  );
  const lembrou = validos.filter((r) => r.nota !== Rating.Again).length;
  return { total: validos.length, lembrou, taxa: validos.length ? lembrou / validos.length : null };
}

/**
 * Módulo em que o estudante está: o primeiro, na ordem da trilha, que ainda tem cartões novos
 * liberados ou exercícios sem texto. Os níveis só ficam erguidos com o tempo, nas revisões.
 */
export function moduloAtual(estados: Estados, exerciciosPorModulo: Map<string, number>): Modulo {
  return (
    modulos.find((m) => {
      const feitos = exerciciosPorModulo.get(m.id) ?? 0;
      return proximosNovos(m, estados, feitos).length > 0 || feitos < m.exercicios.length;
    }) ?? modulos[modulos.length - 1]
  );
}

export const inicioDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function introduzidosHoje(estados: Estados, agora: Date) {
  const ini = inicioDoDia(agora).getTime();
  return [...estados.values()].filter((e) => e.introduzidoEm.getTime() >= ini).length;
}

/** Segunda-feira 0h da semana de uma data. */
export function inicioDaSemana(d: Date) {
  const ini = inicioDoDia(d);
  const dia = (ini.getDay() + 6) % 7; // segunda = 0
  ini.setDate(ini.getDate() - dia);
  return ini;
}

/**
 * Placar semanal: em quantos dias diferentes você estudou em cada semana (segunda a domingo),
 * da mais antiga para a atual. Conta revisões, cartões novos e textos salvos.
 */
export function diasPorSemana(datas: Date[], agora: Date, semanas = 4): { inicio: Date; dias: number }[] {
  const atual = inicioDaSemana(agora);
  const out = [];
  for (let i = semanas - 1; i >= 0; i--) {
    const inicio = new Date(atual);
    inicio.setDate(inicio.getDate() - 7 * i);
    const fim = new Date(inicio);
    fim.setDate(fim.getDate() + 7);
    const dias = new Set(
      datas.filter((d) => d >= inicio && d < fim).map((d) => inicioDoDia(d).getTime()),
    ).size;
    out.push({ inicio, dias });
  }
  return out;
}

/**
 * Calibração: para cada nível de certeza marcado antes de conferir, quantas vezes você lembrou.
 * Bem calibrado: "chute" acerta pouco, "tenho certeza" acerta quase sempre.
 */
export function calibracao(registros: RegistroRevisao[], agora: Date, dias = 60) {
  const desde = agora.getTime() - dias * 864e5;
  return ([1, 2, 3] as Confianca[]).map((nivel) => {
    const rs = registros.filter((r) => r.confianca === nivel && r.em.getTime() >= desde);
    const lembrou = rs.filter((r) => r.nota !== Rating.Again).length;
    return { nivel, total: rs.length, lembrou, taxa: rs.length ? lembrou / rs.length : null };
  });
}

/** Uma frase sobre a calibração, só quando há respostas suficientes para dizer algo. */
export function leituraCalibracao(c: ReturnType<typeof calibracao>): string | null {
  const [chute, acho, certeza] = c;
  if (c.reduce((s, x) => s + x.total, 0) < 20) return null;
  if (certeza.total >= 8 && certeza.taxa !== null && certeza.taxa < 0.8)
    return `Quando marca “tenho certeza”, você erra ${Math.round((1 - certeza.taxa) * 100)}% das vezes. É excesso de confiança: antes de marcar certeza, tente explicar a resposta em voz alta.`;
  if (chute.total >= 8 && chute.taxa !== null && chute.taxa > 0.6)
    return `Quando marca “chute”, você acerta ${Math.round(chute.taxa * 100)}%. Você sabe mais do que pensa: pode confiar um pouco mais em você.`;
  if (acho.taxa !== null && certeza.taxa !== null && certeza.taxa >= acho.taxa)
    return 'Sua certeza acompanha o seu acerto. Isso é estar bem calibrado, e ajuda a saber o que revisar.';
  return null;
}

/** Erros cometidos com certeza: onde mais vale revisar. */
export function errosComCerteza(registros: RegistroRevisao[]) {
  return registros.filter((r) => r.confianca === 3 && r.nota === Rating.Again);
}
