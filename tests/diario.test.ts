import { describe, expect, it } from 'vitest';
import { AREAS_CAP, diasSeguidos, mapaDaArea, montarDiario, sorteio, treinouHoje } from '../src/dados/capacidades';

describe('Treino do dia', () => {
  it('mistura as duas áreas, 4 questões de cada', () => {
    const areas = AREAS_CAP.map((area) => ({ area, mapa: mapaDaArea(area, []) }));
    const qs = montarDiario(areas, sorteio(42));
    expect(qs).toHaveLength(8);
    const mat = AREAS_CAP[0].habilidades.map((h) => h.id);
    expect(mat.includes(qs[0].habilidade)).not.toBe(mat.includes(qs[1].habilidade));
  });

  it('conta dias seguidos', () => {
    const hoje = new Date(2026, 11, 21, 10);
    const d = (n: number) => new Date(2026, 11, 21 - n, 9);
    expect(diasSeguidos([d(0), d(1), d(2), d(4)], hoje)).toBe(3);
    expect(diasSeguidos([d(1), d(2)], hoje)).toBe(2);
    expect(diasSeguidos([d(3)], hoje)).toBe(0);
    expect(treinouHoje([d(0)], hoje)).toBe(true);
  });
});
