import { describe, expect, it } from 'vitest';
import { createEmptyCard, State } from 'ts-fsrs';
import { AULAS_PSI, CARTOES_PSI, EXERCICIOS_PSI, situacaoPsi } from '../src/dados/psicologiaRelacoes';
import { faixaECR, faixaIPIP, ITENS_ECR, ITENS_IPIP, pontuarECR, pontuarIPIP } from '../src/dados/meConhecer';
import { seloDe, titulosComSelo } from '../src/dados/evidencia';
import { GUIAS } from '../src/dados/vinculos';
import { LIVROS, PRINCIPIOS } from '../src/dados/relacoes';
import { aulas, cartaoPorId, ehCartaoDaTrilha } from '../src/conteudo';
import type { EstadoCartao, Estados } from '../src/dados/srs';

describe('selos de evidência', () => {
  it('toda dica e livro das Relações tem selo', () => {
    const titulos = [
      ...GUIAS.flatMap((g) => [...g.abordagem.map((a) => a.titulo), ...g.livros.map((l) => l.titulo)]),
      ...PRINCIPIOS.map((p) => p.titulo),
      ...LIVROS.map((l) => l.titulo),
    ];
    expect(titulos.filter((t) => !seloDe(t))).toEqual([]);
    // e nenhum selo sobrando, de título que mudou
    expect(titulosComSelo().filter((t) => !titulos.includes(t))).toEqual([]);
  });

  it('todo conceito das aulas de Psicologia tem selo e nota', () => {
    const psi = aulas.filter((a) => a.area === 'psicologia');
    expect(psi.length).toBeGreaterThan(0);
    for (const a of psi) for (const c of a.conceitos) {
      expect(c.selo, `${a.id}: ${c.nome}`).toBeTruthy();
      expect(c.seloNota).toBeTruthy();
    }
  });
});

describe('trilha da psicologia das relações', () => {
  const firmeEm = (id: string): EstadoCartao => ({
    id, introduzidoEm: new Date(), card: { ...createEmptyCard(new Date()), state: State.Review, stability: 30 },
  });

  it('tem aulas nos níveis 1 a 4, com cartões de ids únicos que não contam no templo da trilha', () => {
    expect(new Set(AULAS_PSI.map((a) => a.nivel))).toEqual(new Set([1, 2, 3, 4]));
    const ids = CARTOES_PSI.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(cartaoPorId.get(id)).toBeTruthy();
      expect(ehCartaoDaTrilha(id)).toBe(false);
    }
  });

  it('abre os níveis como o Templo', () => {
    const vazio: Estados = new Map();
    let s = situacaoPsi(vazio, 0);
    expect(s.map((x) => x.liberado)).toEqual([true, false, false, false, false]);

    const nivel1: Estados = new Map(CARTOES_PSI.filter((c) => c.nivel === 1).map((c) => [c.id, firmeEm(c.id)]));
    s = situacaoPsi(nivel1, 0);
    expect(s[0].erguido).toBe(true);
    expect(s[1].liberado).toBe(true);
    expect(s[2].liberado).toBe(false);

    const todos: Estados = new Map(CARTOES_PSI.map((c) => [c.id, firmeEm(c.id)]));
    s = situacaoPsi(todos, 0);
    expect(s[4].liberado).toBe(true);
    expect(s[4].erguido).toBe(false);
    s = situacaoPsi(todos, EXERCICIOS_PSI.length);
    expect(s.every((x) => x.erguido)).toBe(true);
  });
});

describe('me conhecer', () => {
  it('tem 50 itens, 10 por traço, como o IPIP', () => {
    expect(ITENS_IPIP).toHaveLength(50);
    for (const t of ['E', 'A', 'C', 'S', 'O']) expect(ITENS_IPIP.filter((i) => i.traco === t)).toHaveLength(10);
    expect(ITENS_ECR).toHaveLength(9);
  });

  it('inverte os itens negativos do IPIP', () => {
    // Responder 5 em tudo: os itens + somam 5 e os − viram 1.
    const m = pontuarIPIP(Array(50).fill(5));
    expect(m.E).toBeCloseTo(3); // 5 positivos e 5 negativos
    expect(m.S).toBeCloseTo((2 * 5 + 8 * 1) / 10);
    expect(m.O).toBeCloseTo((7 * 5 + 3 * 1) / 10);
    // Sempre concordar com o lado "alto" de cada traço dá 5 em tudo
    const alto = ITENS_IPIP.map((i) => (i.sinal === 1 ? 5 : 1));
    expect(Object.values(pontuarIPIP(alto))).toEqual([5, 5, 5, 5, 5]);
    expect(() => pontuarIPIP(Array(49).fill(3))).toThrow();
  });

  it('pontua o ECR-RS: evitação com 1 a 4 invertidos, ansiedade de 7 a 9', () => {
    const seguro = [7, 7, 7, 7, 1, 1, 1, 1, 1];
    expect(pontuarECR(seguro)).toEqual({ ansiedade: 1, evitacao: 1 });
    const distante = [1, 1, 1, 1, 7, 7, 4, 4, 4];
    expect(pontuarECR(distante)).toEqual({ ansiedade: 4, evitacao: 7 });
  });

  it('dá faixas pelo meio da escala', () => {
    expect(faixaIPIP(3)).toBe('meio');
    expect(faixaIPIP(4.2)).toBe('alta');
    expect(faixaIPIP(1.8)).toBe('baixa');
    expect(faixaECR(4)).toBe('meio');
    expect(faixaECR(6)).toBe('alta');
  });
});
