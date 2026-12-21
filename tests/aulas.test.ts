import { describe, expect, it } from 'vitest';
import { aulas, cartaoPorId, cartoes, cartoesDeAulas, ehCartaoDaTrilha, aulaDoCartao } from '../src/conteudo';
import { areas } from '../src/conteudo/biblioteca';
import { filaRevisoes, novoEstado } from '../src/dados/srs';

describe('aulas dos pensadores', () => {
  it('aulas de tema não têm ficha e têm pergunta e cartões', () => {
    for (const a of aulas.filter((x) => x.tema)) {
      expect(a.ficha).toBe('');
      expect(a.cartoes.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('tem as aulas de Filosofia em ordem cronológica', () => {
    const f = aulas.filter((a) => a.area === 'filosofia');
    expect(f.length).toBeGreaterThanOrEqual(10);
    expect(f.map((a) => a.ano)).toEqual([...f.map((a) => a.ano)].sort((x, y) => x - y));
  });

  it('tem aulas em todas as sete áreas', () => {
    expect(new Set(aulas.map((a) => a.area)).size).toBe(7);
    expect(aulas.length).toBeGreaterThanOrEqual(50);
  });

  it('cada aula aponta para uma ficha que existe na Biblioteca', () => {
    const fichas = new Set(areas.flatMap((a) => a.pensadores.map((p) => p.id)));
    for (const a of aulas) if (!a.tema) expect(fichas.has(a.ficha), a.id).toBe(true);
  });

  it('cartões das aulas têm ids únicos, entram no mapa geral e não contam no templo', () => {
    const ids = cartoesDeAulas.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of cartoesDeAulas) {
      expect(cartaoPorId.get(c.id)).toBe(c);
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
      expect(aulaDoCartao(c)?.cartoes).toContain(c);
    }
    for (const c of cartoes) expect(ehCartaoDaTrilha(c.id)).toBe(true);
  });

  it('as revisões misturam cartões de aulas e da trilha', () => {
    const agora = new Date('2026-12-19T12:00:00');
    const estados = new Map(
      ['m1-v1', 'm1-v2', 'p.kant-1', 'p.kant-2', 'p.hume-1'].map((id) => [id, novoEstado(id, new Date('2026-12-01'))]),
    );
    const fila = filaRevisoes(estados, agora).map((e) => e.id);
    expect(fila).toHaveLength(5);
    for (let i = 1; i < fila.length; i++) expect(fila[i].split('-')[0]).not.toBe(fila[i - 1].split('-')[0]);
  });
});
