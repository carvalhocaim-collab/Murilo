import { describe, expect, it } from 'vitest';
import { agendaEnem, cartoesEscapando, enemVencidas } from '../src/dados/esquecendo';
import { novoEstado, Rating, responder } from '../src/dados/srs';

describe('O que está escapando', () => {
  it('agenda as questões erradas do ENEM em intervalos crescentes', () => {
    const d = (dia: number) => new Date(2026, 11, dia, 10);
    const rs = [
      { questao: 'q1', escolha: 0, certa: false, segundos: 60, em: d(1) },
      { questao: 'q1', escolha: 1, certa: true, segundos: 60, em: d(2) },
      { questao: 'q2', escolha: 1, certa: true, segundos: 60, em: d(2) },
    ];
    const a = agendaEnem(rs);
    expect(a).toHaveLength(1);
    expect(a[0].acertosSeguidos).toBe(1);
    expect(a[0].vence.getDate()).toBe(5);
    expect(enemVencidas(rs, d(4))).toHaveLength(0);
    expect(enemVencidas(rs, d(6))).toHaveLength(1);
  });

  it('acha cartões esquecidos várias vezes', () => {
    let e = novoEstado('m1-1', new Date(2026, 0, 1));
    let t = new Date(2026, 0, 1);
    for (const nota of [Rating.Good, Rating.Good, Rating.Again, Rating.Good, Rating.Again, Rating.Good]) {
      e = responder(e, nota, t, 0.9);
      t = new Date(e.card.due.getTime() + 1000);
    }
    const lista = cartoesEscapando(new Map([[e.id, e]]), new Date(e.card.due.getTime() - 1000));
    expect(lista[0]?.lapsos).toBeGreaterThanOrEqual(2);
  });
});
