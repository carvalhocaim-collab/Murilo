import { describe, expect, it } from 'vitest';
import { aulas, cartoes } from '../src/conteudo';
import { Rating, State, novoEstado } from '../src/dados/srs';
import {
  MATERIAS, atividadeDeLicoes, atividadePorMateria, aulaFeitaHoje, aulasDaMateria, proximaAula, diasNaSemana, esquecidas, materiaDaEscrita, materiaDoCartao, materiaDoDia, type Atividade,
} from '../src/dados/materias';

const vazia = (): Atividade => new Map(MATERIAS.map((m) => [m.id, [] as Date[]]));
const dia = (n: number) => new Date(2027, 0, 10 + n, 20);

describe('matérias', () => {
  it('reconhece a matéria de cartões e textos', () => {
    const a = aulas.find((x) => x.area === 'historia')!;
    expect(materiaDoCartao(a.cartoes[0].id)).toBe('historia');
    expect(materiaDoCartao(cartoes[0].id)).toBe('rascunho');
    expect(materiaDaEscrita({ modulo: `aula:${a.id}`, tipo: 'fechamento', indice: 0, texto: 'x', em: dia(0) })).toBe('historia');
    expect(materiaDaEscrita({ modulo: 'capacidades', tipo: 'questionario', indice: 1, texto: '{}', em: dia(0) })).toBe('portugues');
  });

  it('o rodízio começa pela primeira matéria e passa pelas que estão há mais tempo sem estudo', () => {
    const atv = vazia();
    expect(materiaDoDia(atv, dia(0)).id).toBe('psicologia');
    atv.get('psicologia')!.push(dia(0));
    expect(materiaDoDia(atv, dia(0)).id).toBe('psicologia'); // não muda no mesmo dia
    expect(materiaDoDia(atv, dia(1)).id).toBe('historia');
  });

  it('o Rascunho só volta depois de alguns dias de pausa', () => {
    const atv = vazia();
    for (const m of MATERIAS) atv.get(m.id)!.push(dia(0));
    atv.get('rascunho')!.splice(0, 1, dia(1));
    // dia 2: todos com 2 dias, o Rascunho com 1: não entra
    expect(materiaDoDia(atv, dia(2)).id).not.toBe('rascunho');
    atv.set('rascunho', [dia(-10)]);
    expect(materiaDoDia(atv, dia(2)).id).toBe('rascunho');
  });

  it('conta a semana e avisa o que ficou para trás', () => {
    const atv = atividadePorMateria([], []);
    atv.get('economia')!.push(dia(0), dia(0), dia(3));
    atv.get('ciencias')!.push(dia(-20));
    expect(diasNaSemana(atv.get('economia'), dia(4))).toBe(2);
    expect(esquecidas(atv, dia(4)).map((x) => x.m.id)).toEqual(['ciencias']);
  });
});

describe('lição do dia', () => {
  const agora = dia(0);
  const [a1, a2] = aulasDaMateria('ciencias');
  const visto = (a: typeof a1, em: Date) => a.cartoes.map((c) => [c.id, novoEstado(c.id, em)] as const);

  it('mostra a aula terminada hoje, e não a próxima, como feita', () => {
    const estados = new Map(visto(a1, agora));
    expect(aulaFeitaHoje('ciencias', estados, agora)?.id).toBe(a1.id);
    expect(proximaAula('ciencias', estados)?.id).toBe(a2.id);
    expect(aulaFeitaHoje('ciencias', new Map(visto(a1, dia(-1))), agora)).toBeUndefined();
    expect(aulaFeitaHoje('ciencias', new Map(visto(a1, agora).slice(1)), agora)).toBeUndefined();
  });

  it('uma revisão não muda a matéria do dia; um cartão novo muda', () => {
    const r = (estadoAntes: State) => atividadeDeLicoes([{ cartao: a1.cartoes[0].id, nota: Rating.Good, estadoAntes, resposta: '', em: agora }], []);
    expect(r(State.Review).get('ciencias')).toEqual([]);
    expect(r(State.New).get('ciencias')).toEqual([agora]);
  });
});
