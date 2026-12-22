import { describe, expect, it } from 'vitest';
import { corrigir, lerCorrecao, nadaEmComum } from '../src/dados/correcao';
import type { Sample } from '../src/dados/ia';
import { Rating } from '../src/dados/srs';

describe('correção da Coruja', () => {
  it('lê a nota com ou sem acento e recusa o que não conhece', () => {
    expect(lerCorrecao('```json\n{"nota":"Difícil","certo":"a","faltou":"b"}\n```')).toEqual({ nota: Rating.Hard, certo: 'a', faltou: 'b', errado: '' });
    for (const n of ['facil', 'constructor', '', 3]) expect(lerCorrecao({ nota: n })).toBeNull();
    expect(lerCorrecao('sem json')).toBeNull();
  });
  it('manda pergunta, referência e resposta, e falha em voz alta se a IA fugir do formato', async () => {
    let pedido = '';
    const ia = (async (p: string) => { pedido = p; return { text: '{"nota":"errei","errado":"não é isso"}' }; }) as unknown as Sample;
    expect((await corrigir(ia, { frente: 'O que é um gene?', verso: 'Um trecho de DNA.' }, 'batata')).nota).toBe(Rating.Again);
    for (const t of ['O que é um gene?', 'Um trecho de DNA.', 'batata']) expect(pedido).toContain(t);
    await expect(corrigir((async () => ({ text: 'oi' })) as unknown as Sample, { frente: 'a', verso: 'b' }, 'c')).rejects.toThrow();
  });
  it('sem IA, avisa só quando não há nada em comum', () => {
    const ref = 'Um trecho de DNA com a receita de uma proteína.';
    expect(nadaEmComum('batata', ref)).toBe(true);
    expect(nadaEmComum('é um pedaço do dna', ref)).toBe(false);
    expect(nadaEmComum('receitas para proteinas', ref)).toBe(false);
    expect(nadaEmComum('1822', 'Em 1822.')).toBe(false);
  });
});
