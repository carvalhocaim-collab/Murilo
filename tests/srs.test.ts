import { describe, expect, it } from 'vitest';
import { cartoes, modulos } from '../src/conteudo';
import {
  cartoesDoNivel, filaRevisoes, firme, moduloAtual, nivelAtual, novoEstado, placar, proximosNovos,
  Rating, responder, situacaoModulo, State, type Estados, type RegistroRevisao,
} from '../src/dados/srs';

const m1 = modulos[0];
const dia = (n: number) => new Date(2027, 0, 1 + n, 10);

function estudar(estados: Estados, ids: string[], quando: Date) {
  for (const id of ids) estados.set(id, responder(novoEstado(id, quando), Rating.Good, quando, 0.9));
}

describe('conteúdo', () => {
  it('tem 13 módulos e cartões em todos os níveis de 1 a 4', () => {
    expect(modulos).toHaveLength(13);
    for (const m of modulos) for (const n of [1, 2, 3, 4] as const) expect(cartoesDoNivel(m.id, n).length).toBeGreaterThan(0);
    expect(new Set(cartoes.map((c) => c.id)).size).toBe(cartoes.length);
  });
});

describe('níveis', () => {
  it('começa só com o nível 1 liberado', () => {
    const s = situacaoModulo(m1, new Map(), 0);
    expect(s.map((x) => x.liberado)).toEqual([true, false, false, false, false]);
    expect(proximosNovos(m1, new Map(), 0).every((c) => c.nivel === 1)).toBe(true);
  });

  it('libera o nível 2 quando todos os cartões do nível 1 foram estudados', () => {
    const e: Estados = new Map();
    estudar(e, cartoesDoNivel(m1.id, 1).map((c) => c.id), dia(0));
    const s = situacaoModulo(m1, e, 0);
    expect(s[1].liberado).toBe(true);
    expect(s[2].liberado).toBe(false);
    expect(s[0].erguido).toBe(false); // estudado uma vez não é firme
    expect(proximosNovos(m1, e, 0).every((c) => c.nivel === 2)).toBe(true);
  });

  it('só ergue um nível depois de revisões espaçadas que deixam a memória firme', () => {
    const e: Estados = new Map();
    const ids = cartoesDoNivel(m1.id, 1).map((c) => c.id);
    estudar(e, ids, dia(0));
    let agora = dia(0);
    for (let i = 0; i < 8 && !situacaoModulo(m1, e, 0)[0].erguido; i++) {
      agora = new Date(Math.max(...ids.map((id) => e.get(id)!.card.due.getTime())));
      for (const id of ids) e.set(id, responder(e.get(id)!, Rating.Good, agora, 0.9));
    }
    expect(ids.every((id) => firme(e.get(id)))).toBe(true);
    expect(nivelAtual(situacaoModulo(m1, e, 0))).toBe(1);
    // foram precisos dias, não minutos
    expect(agora.getTime() - dia(0).getTime()).toBeGreaterThan(7 * 864e5);
  });

  it('o nível 5 pede os exercícios escritos', () => {
    const s = situacaoModulo(m1, new Map(), m1.exercicios.length);
    expect(s[4].progresso).toBe(1);
    expect(s[4].erguido).toBe(false); // os níveis 1 a 4 ainda não estão erguidos
  });
});

describe('revisões', () => {
  it('intercala módulos na fila', () => {
    const e: Estados = new Map();
    estudar(e, cartoesDoNivel('m1', 1).map((c) => c.id), dia(0));
    estudar(e, cartoesDoNivel('m2', 1).map((c) => c.id), dia(0));
    const fila = filaRevisoes(e, dia(30)).map((x) => x.id.split('-')[0]);
    expect(fila.length).toBe(e.size);
    const seguidos = fila.filter((m, i) => i > 0 && fila[i - 1] === m).length;
    expect(seguidos).toBeLessThanOrEqual(Math.abs(cartoesDoNivel('m1', 1).length - cartoesDoNivel('m2', 1).length));
  });

  it('o placar conta só revisões de cartões que já estavam em revisão', () => {
    const r = (nota: Rating.Again | Rating.Good, estadoAntes: State): RegistroRevisao => ({
      cartao: 'm1-v1', nota, estadoAntes, resposta: '', em: dia(1),
    });
    const p = placar([r(Rating.Good, State.New), r(Rating.Good, State.Review), r(Rating.Again, State.Review)], dia(2));
    expect(p).toEqual({ total: 2, lembrou: 1, taxa: 0.5 });
  });

  it('o módulo atual avança quando o anterior não tem mais o que estudar agora', () => {
    const e: Estados = new Map();
    expect(moduloAtual(e, new Map()).id).toBe('m1');
    estudar(e, cartoes.filter((c) => c.modulo === 'm1').map((c) => c.id), dia(0));
    expect(moduloAtual(e, new Map([['m1', m1.exercicios.length]])).id).toBe('m2');
  });
});
