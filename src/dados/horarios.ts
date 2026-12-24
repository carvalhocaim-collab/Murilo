// Melhor horário para falar com cada pessoa: uma tendência calculada no aparelho a partir da conversa importada,
// ou a rotina que você marca. Não mede se a pessoa está livre: mostra quando ela costumou responder mais rápido.

import type { MensagemWhats } from './conversaWhats';
import type { Pessoa } from './relacoes';

export type Faixa = 'madrugada' | 'manha' | 'tarde' | 'noite' | 'fimNoite';
export const FAIXAS: { id: Faixa; rotulo: string; de: number; ate: number }[] = [
  { id: 'manha', rotulo: 'Manhã (6h–12h)', de: 6, ate: 12 },
  { id: 'tarde', rotulo: 'Tarde (12h–18h)', de: 12, ate: 18 },
  { id: 'noite', rotulo: 'Começo da noite (18h–21h)', de: 18, ate: 21 },
  { id: 'fimNoite', rotulo: 'Fim da noite (21h–0h)', de: 21, ate: 24 },
  { id: 'madrugada', rotulo: 'Madrugada (0h–6h)', de: 0, ate: 6 },
];
export const rotuloFaixa = (f: Faixa) => FAIXAS.find((x) => x.id === f)!.rotulo;
export const faixaDe = (d: Date): Faixa => FAIXAS.find((x) => d.getHours() >= x.de && d.getHours() < x.ate)!.id;
export type Periodo = 'semana' | 'fds';
export const periodoDe = (d: Date): Periodo => (d.getDay() === 0 || d.getDay() === 6 ? 'fds' : 'semana');

/** Por faixa: quantas vezes você começou a falar, quantas ela respondeu em até 30 min, e a mediana em minutos. */
export type Celula = { n: number; rapidas: number; mediana: number | null };
export type HorariosConversa = Record<Periodo, Record<Faixa, Celula>>;

const RAPIDA_MIN = 30;
const vazio = (): Record<Faixa, Celula> => ({ madrugada: { n: 0, rapidas: 0, mediana: null }, manha: { n: 0, rapidas: 0, mediana: null }, tarde: { n: 0, rapidas: 0, mediana: null }, noite: { n: 0, rapidas: 0, mediana: null }, fimNoite: { n: 0, rapidas: 0, mediana: null } });

/**
 * Para cada vez que você começou um turno (sua mensagem depois de uma dela, ou depois de 2 h de silêncio),
 * mede quanto tempo ela levou para a primeira resposta. Sem resposta em 24 h conta como lenta.
 */
export function lerHorarios(msgs: MensagemWhats[], eu: string, ela: string): HorariosConversa | null {
  const conv = msgs.filter((m) => m.em && !isNaN(+m.em) && (m.quem === eu || m.quem === ela));
  const tempos: Record<Periodo, Record<Faixa, number[]>> = { semana: { madrugada: [], manha: [], tarde: [], noite: [], fimNoite: [] }, fds: { madrugada: [], manha: [], tarde: [], noite: [], fimNoite: [] } };
  for (let i = 0; i < conv.length; i++) {
    const m = conv[i];
    if (m.quem !== eu) continue;
    const antes = conv[i - 1];
    const comecoDeTurno = !antes || antes.quem === ela || +m.em! - +antes.em! > 2 * 36e5;
    if (!comecoDeTurno) continue;
    const resp = conv.slice(i + 1).find((x) => x.quem === ela);
    const min = resp ? (+resp.em! - +m.em!) / 6e4 : Infinity;
    tempos[periodoDe(m.em!)][faixaDe(m.em!)].push(min > 24 * 60 ? Infinity : min);
  }
  const out: HorariosConversa = { semana: vazio(), fds: vazio() };
  let total = 0;
  for (const per of ['semana', 'fds'] as Periodo[]) for (const f of FAIXAS) {
    const xs = tempos[per][f.id].sort((a, b) => a - b);
    total += xs.length;
    const med = xs.length ? xs[Math.floor(xs.length / 2)] : null;
    out[per][f.id] = { n: xs.length, rapidas: xs.filter((x) => x <= RAPIDA_MIN).length, mediana: med === null || !isFinite(med) ? null : Math.round(med) };
  }
  return total >= 10 ? out : null;
}

export type Rotina = Record<Periodo, Faixa[]>;
export type Recomendacao = { periodo: Periodo; faixa: Faixa; pct: number | null; n: number; forca: 'boa' | 'fraca' | 'rotina' };

/** Mínimo de casos para uma faixa contar. */
const MIN_CASOS = 8;

/** A melhor faixa de cada período: pela conversa (se houver casos suficientes), senão pela rotina que você marcou. */
export function melhoresHorarios(p: Pessoa): Recomendacao[] {
  const h = p.jeito?.conversa?.horarios;
  const out: Recomendacao[] = [];
  for (const per of ['semana', 'fds'] as Periodo[]) {
    const candidatas = h ? FAIXAS.map((f) => ({ f: f.id, c: h[per][f.id] })).filter((x) => x.c.n >= MIN_CASOS) : [];
    if (candidatas.length) {
      const melhor = candidatas.sort((a, b) => b.c.rapidas / b.c.n - a.c.rapidas / a.c.n || b.c.n - a.c.n)[0];
      out.push({ periodo: per, faixa: melhor.f, pct: Math.round((melhor.c.rapidas / melhor.c.n) * 100), n: melhor.c.n, forca: melhor.c.n >= 20 ? 'boa' : 'fraca' });
    } else if (p.rotina?.[per]?.length) {
      out.push({ periodo: per, faixa: p.rotina[per][0], pct: null, n: 0, forca: 'rotina' });
    }
  }
  return out;
}

/** Uma frase para hoje, ou null sem dados. */
/** A recomendação de horário para o dia (semana ou fim de semana), se houver. */
export function melhorHoraHoje(p: Pessoa, hoje = new Date()): Recomendacao | null {
  return melhoresHorarios(p).find((x) => x.periodo === periodoDe(hoje)) ?? null;
}

/** Nome curto da faixa, para caber numa linha: "tarde (12h–18h)". */
export const faixaCurta = (f: Faixa) => rotuloFaixa(f).replace(/^Começo da /, '').replace(/^Fim da noite/, 'fim da noite').toLowerCase();

export function horarioDeHoje(p: Pessoa, hoje = new Date()): string | null {
  const r = melhoresHorarios(p).find((x) => x.periodo === periodoDe(hoje));
  if (!r) return null;
  const nome = p.nome.split(/\s+/)[0];
  const quando = rotuloFaixa(r.faixa).toLowerCase();
  if (r.forca === 'rotina') return `Pela rotina que você marcou, ${quando} costuma ser um bom horário para falar com ${nome}.`;
  return `Na conversa de vocês, ${nome} costumou responder mais rápido ${quando}: ${r.pct}% das vezes em até 30 min (${r.n} casos${r.forca === 'fraca' ? ', poucos ainda' : ''}).`;
}
