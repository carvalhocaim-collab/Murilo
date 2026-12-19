import { describe, expect, it } from 'vitest';
import topo from 'world-atlas/countries-110m.json';
import { cartaoPorId, cartoesDePaises, ehCartaoDaTrilha, marcos, paises, paisDoCartao } from '../src/conteudo';

describe('mundo', () => {
  it('cada país com página existe no mapa', () => {
    const codigos = new Set((topo as any).objects.countries.geometries.map((g: any) => g.id));
    for (const p of paises) expect(codigos.has(p.codigo), p.id).toBe(true);
  });

  it('cartões dos países entram nas revisões, fora do templo', () => {
    const ids = cartoesDePaises.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of cartoesDePaises) {
      expect(cartaoPorId.get(c.id)).toBe(c);
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
      expect(paisDoCartao(c)?.cartoes).toContain(c);
    }
  });

  it('marcos estão em ordem e cobrem as sete áreas', () => {
    expect(marcos.map((m) => m.ano)).toEqual([...marcos.map((m) => m.ano)].sort((a, b) => a - b));
    expect(new Set(marcos.map((m) => m.areas[0])).size).toBe(7);
  });
});

describe('países em detalhes', () => {
  it('todo país tem ficha, geografia, capítulos e livros do fácil ao difícil', async () => {
    const { paises } = await import('../src/conteudo');
    for (const p of paises) {
      expect(p.ficha?.length, p.id).toBeGreaterThanOrEqual(4);
      expect(p.geografia?.length, p.id).toBeGreaterThanOrEqual(2);
      expect(p.capitulos?.length, p.id).toBeGreaterThanOrEqual(4);
      expect(p.livros?.length, p.id).toBeGreaterThanOrEqual(3);
      const niveis = p.livros!.map((l) => l.nivel);
      expect([...niveis].sort()).toEqual(niveis);
    }
  });
});
