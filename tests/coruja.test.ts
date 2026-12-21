import { describe, expect, it } from 'vitest';
import { CORRECOES, FONTES } from '../src/conteudo/revisao';
import { descreverContexto, SISTEMA } from '../src/dados/coruja';

describe('Coruja', () => {
  it('monta o contexto do que o estudante está vendo', () => {
    expect(descreverContexto('pais', 'brasil')?.titulo).toBe('Brasil');
    expect(descreverContexto('pessoa', 'zumbi')?.texto).toContain('Palmares');
    expect(descreverContexto('pais', 'nao-existe')).toBeNull();
    expect(descreverContexto()).toBeNull();
  });

  it('pede para separar fato de hipótese, corrigir e discordar', () => {
    for (const marca of ['Fato:', 'Hipótese:', 'Em debate:', 'Correção:', 'Discordo:']) expect(SISTEMA).toContain(marca);
  });
});

describe('Revisão de fatos', () => {
  it('cada correção tem fonte', () => {
    expect(CORRECOES.length).toBeGreaterThan(0);
    for (const c of CORRECOES) expect(c.fonte.length).toBeGreaterThan(10);
    expect(FONTES.length).toBeGreaterThan(5);
  });
});
