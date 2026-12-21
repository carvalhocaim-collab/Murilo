import { describe, expect, it } from 'vitest';
import { AREAS_CAP, areasDoDia, diasSeguidos, mapaDaArea, montarDiario, sorteio, treinouHoje } from '../src/dados/capacidades';

describe('Treino do dia', () => {
  it('mistura as duas áreas, 4 questões de cada', () => {
    const areas = areasDoDia(AREAS_CAP.map((area) => ({ area, mapa: mapaDaArea(area, []) })));
    expect(areas.map((a) => a.area.id)).toEqual(['matematica', 'portugues']);
    const qs = montarDiario(areas, sorteio(42));
    expect(qs).toHaveLength(8);
    const mat = AREAS_CAP[0].habilidades.map((h) => h.id);
    expect(mat.includes(qs[0].habilidade)).not.toBe(mat.includes(qs[1].habilidade));
  });

  it('com o básico firme, o treino passa para a área do ENEM', () => {
    const todas = AREAS_CAP.map((area) => ({
      area,
      mapa: mapaDaArea(area, area.id === 'matematica'
        ? [{ modo: 'treino' as const, em: new Date(), respostas: area.habilidades.flatMap((h) => Array.from({ length: 5 }, () => ({ h: h.id, q: 'x', ok: true }))) }]
        : []),
    }));
    expect(areasDoDia(todas).map((a) => a.area.id)).toEqual(['matematica-enem', 'portugues']);
  });

  it('as matérias novas geram questões válidas', () => {
    const r = sorteio(7);
    for (const area of AREAS_CAP) {
      for (const h of area.habilidades) {
        const qs = h.gerar ? Array.from({ length: 30 }, () => h.gerar!(r)) : h.banco!;
        expect(qs.length).toBeGreaterThan(0);
        for (const q of qs) {
          expect(Number.isFinite(q.resposta), q.enunciado).toBe(true);
          if (q.tipo === 'escolha') expect(q.resposta).toBeLessThan(q.opcoes!.length);
        }
      }
    }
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
