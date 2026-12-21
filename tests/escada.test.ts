import { describe, expect, it } from 'vitest';
import { createEmptyCard } from 'ts-fsrs';
import { aulas } from '../src/conteudo';
import { cartoesDaArea, degrauAtual, escadaDaArea, moduloDaArea } from '../src/dados/escada';
import type { EstadoCartao, Estados } from '../src/dados/srs';

const areas = ['filosofia', 'psicologia', 'historia', 'sociologia', 'politica', 'economia', 'ciencias'];
const nada = { estados: new Map() as Estados, temTexto: () => false };

describe('escada de 5 níveis por área', () => {
  it('todas as sete áreas têm aulas e cinco degraus', () => {
    for (const a of areas) {
      const s = escadaDaArea(a, nada);
      expect(s.map((x) => x.nivel)).toEqual([1, 2, 3, 4, 5]);
      expect(s[0].total).toBeGreaterThan(0);
      expect(s[0].liberado).toBe(true);
      expect(s[1].liberado).toBe(false);
      expect(degrauAtual(s)).toBe(0);
    }
  });

  it('cartões firmes erguem o degrau 1 e abrem o 2', () => {
    const estados: Estados = new Map();
    for (const c of cartoesDaArea('historia', [1])) {
      const card = { ...createEmptyCard(new Date()), state: 2, stability: 30 };
      estados.set(c.id, { card } as unknown as EstadoCartao);
    }
    const s = escadaDaArea('historia', { estados, temTexto: () => false });
    expect(s[0].erguido).toBe(true);
    expect(s[1].liberado).toBe(true);
    expect(degrauAtual(s)).toBe(1);
  });

  it('fechamentos de aula e textos da área contam nos degraus 2, 4 e 5', () => {
    const ids = new Set(aulas.filter((a) => a.area === 'economia').map((a) => `aula:${a.id}`));
    const s = escadaDaArea('economia', {
      estados: new Map(),
      temTexto: (m, t) => (t === 'fechamento' && ids.has(m)) || m === moduloDaArea('economia'),
    });
    expect(s[1].erguido).toBe(true);
    expect(s[3].erguido).toBe(true);
    expect(s[4].erguido).toBe(true);
    expect(degrauAtual(s)).toBe(0);
  });
});
