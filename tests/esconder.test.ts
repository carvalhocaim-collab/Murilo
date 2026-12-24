import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { contadorDeToques, esconderRelacoes, relacoesEscondidas } from '../src/dados/esconder';

const mapa = new Map<string, string>();
beforeEach(() => {
  mapa.clear();
  vi.stubGlobal('localStorage', { getItem: (k: string) => mapa.get(k) ?? null, setItem: (k: string, v: string) => mapa.set(k, v) });
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

it('esconder e mostrar só mudam a opção, sem tocar nos dados', () => {
  expect(relacoesEscondidas()).toBe(false);
  esconderRelacoes(true);
  expect(relacoesEscondidas()).toBe(true);
  expect([...mapa.keys()]).toEqual(['relacoes-escondidas']);
  esconderRelacoes(false);
  expect(relacoesEscondidas()).toBe(false);
});

it('cinco toques seguidos abrem; toques espaçados recomeçam a contagem', () => {
  vi.useFakeTimers();
  const abrir = vi.fn();
  const tocar = contadorDeToques(5, abrir);
  for (let i = 0; i < 4; i++) { tocar(); vi.advanceTimersByTime(300); }
  vi.advanceTimersByTime(3000);
  tocar();
  expect(abrir).not.toHaveBeenCalled();
  for (let i = 0; i < 4; i++) { vi.advanceTimersByTime(300); tocar(); }
  expect(abrir).toHaveBeenCalledTimes(1);
});
