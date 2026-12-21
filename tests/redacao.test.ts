import { describe, expect, it } from 'vitest';
import { aulaPorId } from '../src/conteudo';
import { contarTexto, PROPOSTAS } from '../src/conteudo/redacao';
import { lerCorrecao } from '../src/dados/redacao';

describe('Redação', () => {
  it('lê a correção e arredonda notas inválidas', () => {
    const json = JSON.stringify({
      zero: null,
      competencias: [1, 2, 3, 4, 5].map((n) => ({ n, nota: n === 3 ? 130 : 160, porque: 'x', melhorar: 'y' })),
      total: 999, pontosFortes: ['a'], prioridade: 'p', reescrita: { antes: 'a', depois: 'b' },
    });
    const c = lerCorrecao('Aqui está:\n' + json + '\nfim');
    expect(c?.competencias[2].nota).toBe(120);
    expect(c?.total).toBe(760);
    expect(lerCorrecao('sem json')).toBeNull();
  });

  it('as propostas apontam para aulas que existem', () => {
    for (const p of PROPOSTAS) for (const a of p.aulas) expect(aulaPorId.has(a), `${p.id} → ${a}`).toBe(true);
  });

  it('conta linhas e palavras', () => {
    expect(contarTexto('').linhas).toBe(0);
    expect(contarTexto('a b c\n\nd e').palavras).toBe(5);
  });
});
