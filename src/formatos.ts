const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

export function quando(d: Date, agora = new Date()) {
  const min = Math.round((d.getTime() - agora.getTime()) / 6e4);
  if (Math.abs(min) < 60) return rtf.format(min, 'minute');
  const h = Math.round(min / 60);
  if (Math.abs(h) < 24) return rtf.format(h, 'hour');
  const dias = Math.round(h / 24);
  if (Math.abs(dias) < 30) return rtf.format(dias, 'day');
  const meses = Math.round(dias / 30);
  if (Math.abs(meses) < 12) return rtf.format(meses, 'month');
  return rtf.format(Math.round(dias / 365), 'year');
}

/** Intervalo curto para os botões de nota: "10 min", "3 dias", "2 meses". */
export function intervalo(ate: Date, agora = new Date()) {
  const min = Math.max(1, Math.round((ate.getTime() - agora.getTime()) / 6e4));
  if (min < 60) return `${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h`;
  const d = Math.round(h / 24);
  if (d < 31) return d === 1 ? '1 dia' : `${d} dias`;
  const m = Math.round(d / 30);
  if (m < 12) return m === 1 ? '1 mês' : `${m} meses`;
  const a = Math.round(d / 365);
  return a === 1 ? '1 ano' : `${a} anos`;
}

export const dataHora = (d: Date) =>
  d.toLocaleString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const pct = (x: number) => `${Math.round(x * 100)}%`;
