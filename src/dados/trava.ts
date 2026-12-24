// Trava das Relações: pede a digital ou o bloqueio do próprio celular antes de mostrar as fichas.
// O app não guarda senha: quem confere é o Android. Esquecer não apaga nada, porque a senha é a do celular.
import { registerPlugin } from '@capacitor/core';
import { useEffect, useState } from 'react';
import { noAndroid } from './nativo';

type Trava = {
  disponivel(): Promise<{ disponivel: boolean; semBloqueio: boolean }>;
  destravar(o?: { titulo?: string }): Promise<{ ok: boolean; erro?: string }>;
};
const trava = registerPlugin<Trava>('Trava');

const CHAVE = 'trava-relacoes';
/** Depois de sair do app por mais que isso, trava de novo. */
export const MINUTOS_PARA_TRAVAR = 1;

let destravado = false;
let saiuEm = 0;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

export const travaDisponivelAqui = () => noAndroid();

export function travaLigada(): boolean {
  if (!travaDisponivelAqui()) return false;
  try { return localStorage.getItem(CHAVE) === '1'; } catch { return false; }
}

export async function podeTravar(): Promise<{ disponivel: boolean; semBloqueio: boolean }> {
  if (!travaDisponivelAqui()) return { disponivel: false, semBloqueio: false };
  try { return await trava.disponivel(); } catch { return { disponivel: false, semBloqueio: false }; }
}

/** Pede a digital ou o bloqueio do celular. */
export async function destravar(titulo?: string): Promise<boolean> {
  try {
    const r = await trava.destravar({ titulo });
    if (r.ok) { destravado = true; avisar(); }
    return r.ok;
  } catch {
    return false;
  }
}

/** Ligar e desligar também pedem a digital: quem pegou o celular não consegue tirar a trava. */
export async function mudarTrava(ligar: boolean): Promise<boolean> {
  if (!(await destravar(ligar ? 'Ligar a trava das Relações' : 'Desligar a trava das Relações'))) return false;
  try { localStorage.setItem(CHAVE, ligar ? '1' : '0'); } catch { return false; }
  avisar();
  return true;
}

export const estaTravado = () => travaLigada() && !destravado;

export function travarAgora() { destravado = false; avisar(); }

let iniciada = false;
function iniciar() {
  if (iniciada) return;
  iniciada = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saiuEm = Date.now();
    else if (saiuEm && Date.now() - saiuEm > MINUTOS_PARA_TRAVAR * 60_000) travarAgora();
  });
}

/** true enquanto as Relações estiverem travadas. A tela muda sozinha ao destravar ou travar. */
export function useTravado(): boolean {
  const [t, setT] = useState(estaTravado);
  useEffect(() => {
    iniciar();
    const f = () => setT(estaTravado());
    ouvintes.add(f);
    f();
    return () => { ouvintes.delete(f); };
  }, []);
  return t;
}
