// Sons curtos e celebração. Os sons são gerados pelo próprio navegador (Web Audio): nada para baixar.
// Dá para desligar em Ajustes; quem pede menos movimento ganha uma celebração calma.

const CHAVE = 'rascunho.sons';

export function sonsLigados() {
  try { return localStorage.getItem(CHAVE) !== 'nao'; } catch { return true; }
}

export function ligarSons(ligar: boolean) {
  try { localStorage.setItem(CHAVE, ligar ? 'sim' : 'nao'); } catch { /* sem armazenamento */ }
}

let ctx: AudioContext | null = null;
function audio() {
  const C = (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
    ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!C) return null;
  ctx ??= new C();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Uma nota: frequência em Hz, início e duração em segundos. */
function nota(a: AudioContext, freq: number, inicio: number, dur: number, tipo: OscillatorType = 'sine', volume = 0.18) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = tipo;
  o.frequency.value = freq;
  const t = a.currentTime + inicio;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export type Som = 'acerto' | 'erro' | 'licao' | 'conquista' | 'toque' | 'pedra';

export function tocar(som: Som) {
  if (!sonsLigados()) return;
  const a = audio();
  if (!a) return;
  try {
    if (som === 'toque') nota(a, 660, 0, 0.06, 'triangle', 0.08);
    else if (som === 'acerto') { nota(a, 784, 0, 0.12, 'triangle'); nota(a, 1175, 0.09, 0.22, 'triangle'); }
    else if (som === 'erro') { nota(a, 330, 0, 0.14, 'sine', 0.14); nota(a, 262, 0.1, 0.22, 'sine', 0.12); }
    else if (som === 'pedra') { nota(a, 110, 0, 0.32, 'triangle', 0.2); nota(a, 165, 0.05, 0.28, 'sine', 0.12); nota(a, 880, 0.3, 0.3, 'triangle', 0.08); }
    else if (som === 'licao') [523, 659, 784, 1047].forEach((f, i) => nota(a, f, i * 0.09, 0.28, 'triangle'));
    else [392, 523, 659, 784, 1047, 1319].forEach((f, i) => nota(a, f, i * 0.07, 0.35, 'triangle', 0.15));
  } catch { /* sem áudio: segue em silêncio */ }
  vibrar(som);
}

/** Vibração curta no celular (Android). O iPhone não vibra pelo navegador: lá fica só o som. */
export function vibrar(som: Som) {
  const padrao: Partial<Record<Som, number | number[]>> = { acerto: 18, erro: [30, 60, 30], licao: [20, 40, 20, 40, 60], conquista: [20, 40, 20, 40, 80], pedra: 50 };
  const v = padrao[som];
  if (v === undefined) return;
  try { (navigator as Navigator & { vibrate?: (p: number | number[]) => boolean }).vibrate?.(v); } catch { /* sem vibração */ }
}

const poucoMovimento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Confete nas cores do app. Carregado só quando há o que comemorar. */
export async function celebrar(forte = false) {
  if (poucoMovimento()) return;
  try {
    const { default: confetti } = await import('canvas-confetti');
    const cores = ['#c8643b', '#c9a24a', '#f1e5ce', '#2b5fb4', '#6b3e8e'];
    confetti({ particleCount: forte ? 140 : 80, spread: forte ? 100 : 70, origin: { y: 0.7 }, colors: cores, disableForReducedMotion: true });
    if (forte) setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0, y: 0.75 }, colors: cores }), 180);
  } catch { /* sem confete: tudo bem */ }
}
