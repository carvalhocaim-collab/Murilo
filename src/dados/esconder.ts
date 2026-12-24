// Esconder Relações: some do menu, do Início, da Coruja e dos avisos. Os dados continuam no aparelho.
// Para abrir: segure o nome do app no topo por 1 segundo, ou toque 5 vezes na versão, em Ajustes › Sobre o app.
import { useEffect, useState } from 'react';

const CHAVE = 'relacoes-escondidas';
const ouvintes = new Set<() => void>();

export function relacoesEscondidas(): boolean {
  try { return localStorage.getItem(CHAVE) === '1'; } catch { return false; }
}

export function esconderRelacoes(v: boolean) {
  try { localStorage.setItem(CHAVE, v ? '1' : '0'); } catch { /* sem armazenamento */ }
  ouvintes.forEach((f) => f());
}

export function useEscondidas(): boolean {
  const [e, setE] = useState(relacoesEscondidas);
  useEffect(() => {
    const f = () => setE(relacoesEscondidas());
    ouvintes.add(f);
    return () => { ouvintes.delete(f); };
  }, []);
  return e;
}

export const abrirRelacoes = () => { location.hash = '#/relacoes'; };

/** Toques seguidos (dentro de 2 s entre um e outro) até chegar em `vezes`. */
export function contadorDeToques(vezes: number, aoChegar: () => void) {
  let n = 0;
  let ultimo = 0;
  return () => {
    const agora = Date.now();
    n = agora - ultimo < 2000 ? n + 1 : 1;
    ultimo = agora;
    if (n >= vezes) { n = 0; aoChegar(); }
  };
}
