import { describe, expect, it } from 'vitest';
import { estilosPara } from '../src/personagem/estilos';
import { baixo, corpo, medidas, sobre, topo } from '../src/personagem/corpo';
import { elipsoide, malhar } from '../src/personagem/malha';
import { BAIXOS, PERSONAGEM_NEUTRO, SOBRES, TOPOS, TRACOS_NEUTROS, VISUAL_NEUTRO, escreverPersonagem, lerPersonagem, normalizar } from '../src/personagem/tipos';

describe('personagem', () => {
  it('guarda e abre o mesmo personagem', () => {
    const p = normalizar({ tracos: { textura: 'crespo', altura: 181 }, visual: { piercings: ['septo', 'lobulo'] } });
    expect(lerPersonagem(escreverPersonagem(p))).toEqual(p);
    expect(p.visual.piercings).toEqual(['lobulo', 'septo']);
  });

  it('troca valores estranhos pelo neutro', () => {
    expect(normalizar({ tracos: { pele: 'url(x)', nariz: 'NaN', penteado: 'toString', altura: 900 }, visual: null }))
      .toEqual({ ...PERSONAGEM_NEUTRO, tracos: { ...TRACOS_NEUTROS, altura: 215 } });
  });

  it('recusa arquivos que não são personagem', () => {
    expect(() => lerPersonagem('oi')).toThrow('ler este arquivo');
    expect(() => lerPersonagem('{"nome":"x"}')).toThrow('não é um personagem');
  });

  it('todos os estilos são visuais válidos e dizem a base de cada motivo', () => {
    for (const pele of ['#f0cfb4', '#a0704e'])
      for (const e of estilosPara({ ...TRACOS_NEUTROS, pele })) {
        const visual = { ...VISUAL_NEUTRO, ...e.visual };
        expect(normalizar({ visual }).visual).toEqual(visual);
        expect(e.motivos.length).toBeGreaterThan(1);
      }
  });
});

describe('malha', () => {
  /** Numa superfície fechada, cada aresta pertence a dois triângulos, um em cada sentido. */
  const abertas = (idx: ArrayLike<number>) => {
    const s = new Map<string, number>();
    for (let i = 0; i < idx.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const a = idx[i + k], b = idx[i + ((k + 1) % 3)];
        s.set(a < b ? `${a}-${b}` : `${b}-${a}`, (s.get(a < b ? `${a}-${b}` : `${b}-${a}`) ?? 0) + (a < b ? 1 : -1));
      }
    return [...s.values()].filter((v) => v !== 0).length;
  };

  it('fecha a superfície, com as faces para fora', () => {
    const g = malhar((x, y, z) => elipsoide(x, y, z, 10, 10, 10), { min: [-12, -12, -12], max: [12, 12, 12] }, 1);
    const p = g.getAttribute('position'), i = g.getIndex()!.array;
    expect(abertas(i)).toBe(0);
    for (let v = 0; v < p.count; v++) expect(Math.hypot(p.getX(v), p.getY(v), p.getZ(v))).toBeCloseTo(10, 0);
    let volume = 0;
    for (let f = 0; f < i.length; f += 3) {
      const [a, b, c] = [i[f], i[f + 1], i[f + 2]].map((v) => [p.getX(v), p.getY(v), p.getZ(v)]);
      volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    }
    expect(volume).toBeGreaterThan(4000);
  });

  it('não deixa buracos no corpo ao pular as partes vazias', () => {
    for (const [porte, musculo] of [[0, 0], [1, 1]]) {
      const g = malhar(corpo(medidas({ porte, musculo })), { min: [-36, 5, -22], max: [36, 156, 22] }, 1);
      expect(abertas(g.getIndex()!.array)).toBe(0);
    }
  });

  it('as roupas também saem fechadas', () => {
    const k = medidas({ porte: 0.8, musculo: 0.8 });
    const pecas = [
      ...Object.keys(TOPOS).map((x) => topo(k, { ...VISUAL_NEUTRO, topo: x as keyof typeof TOPOS })),
      ...Object.keys(SOBRES).map((x) => sobre(k, { ...VISUAL_NEUTRO, sobre: x as keyof typeof SOBRES })),
      ...Object.keys(BAIXOS).map((x) => baixo(k, { ...VISUAL_NEUTRO, baixo: x as keyof typeof BAIXOS })),
    ];
    for (const p of pecas) if (p) expect(abertas(malhar(p.forma, p.caixa, 1.1).getIndex()!.array)).toBe(0);
  }, 30000);
});
