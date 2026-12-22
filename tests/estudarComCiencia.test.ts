import { describe, expect, it } from 'vitest';
import { aulas } from '../src/conteudo';
import { calibracao, filaRevisoes, leituraCalibracao, novoEstado, Rating, responder, State, type Estados, type RegistroRevisao, type Confianca } from '../src/dados/srs';
import { materiaDoCartao } from '../src/dados/materias';
import { cartoesDoPreTeste } from '../src/componentes/Aprender';
import { MODOS, SISTEMA } from '../src/dados/coruja';

const dia = (n: number) => new Date(2027, 0, 1 + n, 10);

describe('pré-teste', () => {
  it('toda aula tem 3 perguntas distintas para chutar antes de ler', () => {
    for (const a of aulas) {
      const p = cartoesDoPreTeste(a);
      expect(p.length, a.id).toBe(Math.min(3, a.cartoes.length));
      expect(new Set(p.map((c) => c.id)).size).toBe(p.length);
    }
  });
});

describe('revisão misturada', () => {
  it('alterna matérias em vez de aulas', () => {
    const fil = aulas.filter((a) => a.area === 'filosofia').slice(0, 2).flatMap((a) => a.cartoes.slice(0, 3));
    const his = aulas.filter((a) => a.area === 'historia').slice(0, 2).flatMap((a) => a.cartoes.slice(0, 3));
    const e: Estados = new Map();
    for (const c of [...fil, ...his]) e.set(c.id, responder(novoEstado(c.id, dia(0)), Rating.Good, dia(0), 0.9));
    const grupo = (id: string) => materiaDoCartao(id) ?? id;
    const fila = filaRevisoes(e, dia(60), grupo).map((x) => grupo(x.id));
    expect(fila.length).toBe(12);
    expect(fila.filter((m, i) => i > 0 && fila[i - 1] === m).length).toBe(0);
  });
});

describe('calibração', () => {
  const r = (confianca: Confianca, nota: Rating.Again | Rating.Good): RegistroRevisao => ({
    cartao: 'x', nota, estadoAntes: State.Review, resposta: '', em: dia(1), confianca,
  });
  it('conta o acerto por nível de certeza', () => {
    const c = calibracao([r(3, Rating.Good), r(3, Rating.Again), r(1, Rating.Again)], dia(2));
    expect(c[2]).toMatchObject({ total: 2, lembrou: 1, taxa: 0.5 });
    expect(c[0].taxa).toBe(0);
    expect(c[1].taxa).toBeNull();
  });
  it('avisa do excesso de confiança só com respostas suficientes', () => {
    const poucos = [r(3, Rating.Again)];
    expect(leituraCalibracao(calibracao(poucos, dia(2)))).toBeNull();
    const muitos = [...Array(10)].map(() => r(3, Rating.Again)).concat([...Array(12)].map(() => r(2, Rating.Good)));
    expect(leituraCalibracao(calibracao(muitos, dia(2)))).toMatch(/excesso de confiança/);
  });
});

describe('ensinar a Coruja', () => {
  it('tem o modo e a instrução', () => {
    expect(MODOS.some((m) => m.id === 'ensinar')).toBe(true);
    expect(SISTEMA).toMatch(/- ensinar:/);
  });
});
