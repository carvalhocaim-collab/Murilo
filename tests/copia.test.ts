import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const guardar = vi.fn();
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'android' }, registerPlugin: () => ({ guardar }) }));
const mapa = new Map<string, string>();
beforeEach(() => {
  mapa.clear();
  guardar.mockReset();
  vi.stubGlobal('localStorage', { getItem: (k: string) => mapa.get(k) ?? null, setItem: (k: string, v: string) => mapa.set(k, v) });
});
afterEach(() => vi.unstubAllGlobals());

it('no Android, só diz que há cópia quando o arquivo foi mesmo gravado', async () => {
  const { guardarCopia, ultimaCopia } = await import('../src/dados/backup');
  guardar.mockResolvedValue({ guardado: false });
  expect(await guardarCopia()).toBe('cancelada');
  guardar.mockRejectedValue(new Error('sem espaço'));
  await expect(guardarCopia()).rejects.toThrow();
  expect(ultimaCopia()).toBeNull();
  guardar.mockResolvedValue({ guardado: true });
  expect(await guardarCopia()).toBe('baixada');
  expect(ultimaCopia()).not.toBeNull();
  const { lerCopia } = await import('../src/dados/db');
  expect(lerCopia(guardar.mock.lastCall![0].texto).cartoes).toEqual([]);
});
