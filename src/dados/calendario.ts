// Lembretes da rotina: arquivo de calendário (.ics) e link para o Google Agenda.
// O app não tem servidor, então o lembrete fica no calendário do aparelho.
import type { Rotina } from './db';

const DIAS_ICS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
export const NOMES_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

const dois = (n: number) => String(n).padStart(2, '0');
const local = (d: Date) =>
  `${d.getFullYear()}${dois(d.getMonth() + 1)}${dois(d.getDate())}T${dois(d.getHours())}${dois(d.getMinutes())}00`;
const utc = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const escapar = (t: string) => t.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');

/** Próxima data (a partir de hoje) num dos dias da rotina, no horário escolhido. */
export function proximaSessao(r: Rotina, agora = new Date()): Date {
  const [h, m] = r.hora.split(':').map(Number);
  for (let i = 0; i < 8; i++) {
    const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i, h, m);
    if (r.dias.includes(d.getDay()) && d > agora) return d;
  }
  return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1, h, m);
}

export function frasePlano(r: Rotina) {
  const dias = [...r.dias].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => NOMES_DIAS[d]);
  const lista = dias.length > 1 ? `${dias.slice(0, -1).join(', ')} e ${dias.at(-1)}` : dias[0];
  return `Quando eu ${r.gatilho.trim()}, às ${r.hora}, ${lista}, eu abro o app e estudo ${r.minutos} minutos.`;
}

const TITULO = 'Estudar no Centro de Estudos do Rascunho';

export function arquivoIcs(r: Rotina, agora = new Date()) {
  const inicio = proximaSessao(r, agora);
  const regra = `FREQ=WEEKLY;BYDAY=${r.dias.map((d) => DIAS_ICS[d]).join(',')}`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Centro de Estudos do Rascunho//PT-BR',
    'BEGIN:VEVENT',
    `UID:rotina-${r.criadaEm.getTime()}@centro-de-estudos-do-rascunho`,
    `DTSTAMP:${utc(agora)}`,
    `DTSTART:${local(inicio)}`,
    `DURATION:PT${r.minutos}M`,
    `RRULE:${regra}`,
    `SUMMARY:${escapar(TITULO)}`,
    `DESCRIPTION:${escapar(frasePlano(r))}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapar('Hora da sessão de estudo')}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function linkGoogleAgenda(r: Rotina, agora = new Date()) {
  const inicio = proximaSessao(r, agora);
  const fim = new Date(inicio.getTime() + r.minutos * 6e4);
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: TITULO,
    dates: `${local(inicio)}/${local(fim)}`,
    details: frasePlano(r),
    recur: `RRULE:FREQ=WEEKLY;BYDAY=${r.dias.map((d) => DIAS_ICS[d]).join(',')}`,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}
