import { describe, expect, it } from 'vitest';
import { cartaoPorId, cartoesDoBrasil, ehCartaoDaTrilha, temaBrasilDoCartao, temasBrasil } from '../src/conteudo';
import { numerosVelhos, pedidoCritica, SISTEMA_CRITICA } from '../src/dados/brasil';
import { descreverContexto } from '../src/dados/coruja';
import { materiaDaEscrita, materiaDoCartao } from '../src/dados/materias';
import { buscarNoApp } from '../src/dados/superCoruja';

describe('Brasil hoje', () => {
  it('cada número e cada solução leva a uma fonte com link', () => {
    for (const t of temasBrasil) {
      const urls = new Map(t.fontes.map((f) => [f.id, f.url]));
      for (const id of [...t.numeros.map((n) => n.fonte), ...t.solucoes.flatMap((s) => s.fontes)]) expect(urls.get(id)).toMatch(/^https:\/\//);
    }
  });

  it('cada tema traz fatos, debates e críticas a todas as soluções', () => {
    for (const t of temasBrasil) {
      expect(new Set(t.causas.map((c) => c.tipo))).toEqual(new Set(['fato', 'debate']));
      expect(t.solucoes.length).toBeGreaterThanOrEqual(4);
      for (const s of t.solucoes) expect(s.critica.length).toBeGreaterThan(40);
    }
  });

  it('os cartões entram nas revisões, contam na matéria e não erguem o templo', () => {
    expect(new Set(cartoesDoBrasil.map((c) => c.id)).size).toBe(cartoesDoBrasil.length);
    for (const c of cartoesDoBrasil) {
      expect(cartaoPorId.get(c.id)).toBe(c);
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
      expect(materiaDoCartao(c.id)).toBe(temaBrasilDoCartao(c)?.area);
    }
    expect(materiaDaEscrita({ modulo: 'brasil:educacao', tipo: 'exercicio', indice: 0, texto: 'x', em: new Date() })).toBe('sociologia');
  });

  it('avisa quando os números ficam velhos', () => {
    expect(numerosVelhos('2026-12-22', new Date(2027, 5, 1))).toBe(false);
    expect(numerosVelhos('2026-12-22', new Date(2027, 9, 1))).toBe(true);
  });

  it('a Coruja recebe o tema e a proposta, com a regra de não tomar partido', () => {
    expect(descreverContexto('brasil', 'pobreza')?.texto).toContain('24,8%');
    expect(descreverContexto('brasil', 'nao-existe')).toBeNull();
    expect(pedidoCritica(temasBrasil[0], ' minha ideia ')).toContain('minha ideia');
    expect(SISTEMA_CRITICA).toContain('Não tome partido');
  });

  it('a busca da Super Coruja acha os temas', () => {
    expect(buscarNoApp('violência').some((x) => x.rota === '#/brasil/violencia')).toBe(true);
  });
});
