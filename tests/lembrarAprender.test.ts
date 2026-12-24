import { describe, expect, it } from 'vitest';
import { acaoDoDia } from '../src/dados/aproximar';
import { oQueFunciona, sugestaoDoDia, type Retorno } from '../src/dados/caminho';
import { acharCompromisso, acharDia, comArtigo, comLembretes, lembretesDeHoje, lembretesFuturos, perguntaSobre } from '../src/dados/lembrar';
import { novaPessoa, type Pessoa } from '../src/dados/relacoes';

// 24/12/2026 é uma quinta-feira
const QUI = new Date(2026, 11, 24, 15, 0);
const dia = (d: number, m = 12) => new Date(2026, m - 1, d);
let n = 0;
const id = () => `id${n++}`;
const pessoa = (extra: Partial<Pessoa> = {}): Pessoa => ({ ...novaPessoa('Bia Lima', 'escola', 0, 'amizade'), ...extra });

describe('achar o dia', () => {
  it('entende amanhã, dias da semana e datas', () => {
    expect(acharDia('amanhã', QUI)).toEqual(dia(25));
    expect(acharDia('depois de amanhã', QUI)).toEqual(dia(26));
    expect(acharDia('na segunda', QUI)).toEqual(dia(28));
    expect(acharDia('na quinta', QUI)).toEqual(dia(31)); // dito numa quinta: a próxima
    expect(acharDia('dia 05/01', QUI)).toEqual(new Date(2027, 0, 5));
    expect(acharDia('sem data nenhuma', QUI)).toBeNull();
  });
});

describe('achar o que vai acontecer', () => {
  it('pega o acontecimento e o dia', () => {
    const c = acharCompromisso('tenho prova de história na segunda, socorro', QUI)!;
    expect(c.assunto).toBe('prova de história');
    expect(c.dia).toEqual(dia(28));
    expect(acharCompromisso('amanhã vou fazer a tatuagem nova', QUI)?.assunto).toBe('tatuagem nova');
  });
  it('ignora o que já passou e frases sem dia', () => {
    expect(acharCompromisso('a prova foi ontem e foi difícil', QUI)).toBeNull();
    expect(acharCompromisso('adoro ir no cinema', QUI)).toBeNull();
    expect(acharCompromisso('kkkk amanhã a gente vê', QUI)).toBeNull();
  });
});

describe('lembretes', () => {
  it('guarda sem repetir e lembra no dia seguinte ao acontecimento', () => {
    const p0 = pessoa();
    const { pessoa: p1, novos } = comLembretes(p0, [{ texto: 'tenho entrevista amanhã', em: QUI }, { texto: 'amanhã é a entrevista!!', em: QUI }], 'conversa', id, QUI);
    expect(novos).toHaveLength(1);
    expect(novos[0].perguntarEm).toEqual(dia(26));
    expect(lembretesFuturos(p1, QUI)).toHaveLength(1);
    expect(lembretesDeHoje(p1, dia(26))).toHaveLength(1);
    expect(lembretesDeHoje(p1, dia(31))).toHaveLength(0); // depois de 3 dias, sai da lista
  });
  it('vira a sugestão do dia e a ação do dia na tela de Relações', () => {
    const { pessoa: p } = comLembretes(pessoa(), [{ texto: 'tenho prova na sexta', em: QUI }], 'anotacao', id, QUI);
    const s = sugestaoDoDia(p, dia(26));
    expect(s.tipo).toBe('perguntar');
    expect(s.lembreteId).toBeTruthy();
    expect(acaoDoDia([p], [], dia(26))?.tipo).toBe('perguntar');
  });
  it('monta a pergunta com o artigo certo', () => {
    expect(comArtigo('prova de história')).toBe('a prova de história');
    expect(comArtigo('show')).toBe('o show');
    expect(perguntaSobre({ id: 'x', assunto: 'tatuagem', trecho: '', dia: QUI, perguntarEm: QUI, origem: 'manual' })).toMatch(/^E a tatuagem\?/);
  });
});

describe('aprender o que funciona', () => {
  const r = (tipo: Retorno['tipo'], nota: Retorno['nota'], texto = tipo): Retorno => ({ id: id(), tipo, texto, nota, em: QUI });
  it('a média começa neutra e ordena do que mais aproxima', () => {
    const f = oQueFunciona(pessoa({ retornos: [r('gesto', 1), r('gesto', 1), r('programa', -1)] }));
    expect(f[0]).toMatchObject({ tipo: 'gesto', n: 2 });
    expect(f[0].media).toBeCloseTo(2 / 3);
    expect(f[1].media).toBeCloseTo(-0.5);
  });
  it('sugere mais o que aproximou e quase nunca o que não funcionou', () => {
    const fav = [{ id: 'f', categoria: 'filme' as const, texto: 'Série X', em: QUI }];
    const p = pessoa({ favoritos: fav, retornos: [r('gesto', 1), r('gesto', 1), r('gesto', 1), r('tempo', -1), r('tempo', -1), r('tempo', -1)] });
    const tipos = Array.from({ length: 30 }, (_, i) => sugestaoDoDia(p, new Date(2027, 0, 1 + i)).tipo);
    const conta = (t: string) => tipos.filter((x) => x === t).length;
    expect(conta('gesto')).toBeGreaterThan(conta('conversa'));
    expect(conta('tempo')).toBeLessThanOrEqual(3);
  });
  it('um texto marcado como "não funcionou" não volta', () => {
    const p = pessoa();
    const s = sugestaoDoDia(p, dia(10));
    const p2 = pessoa({ retornos: [r(s.tipo, -1, s.texto)] });
    expect(sugestaoDoDia(p2, dia(10)).texto).not.toBe(s.texto);
  });
});
