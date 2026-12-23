import { describe, expect, it } from 'vitest';
import { cartaoPorId, ehCartaoDaTrilha } from '../src/conteudo';
import { descreverContexto } from '../src/dados/coruja';
import * as d from '../src/dados/defesa';
import { materiaDaEscrita, materiaDoCartao } from '../src/dados/materias';
import { buscarNoApp } from '../src/dados/superCoruja';

describe('Lidar com manipulação', () => {
  it('toda fonte citada existe, e toda fonte listada é usada', () => {
    const citadas = [...d.TATICAS, ...d.CASOS_REAIS, ...d.JOGO.aFavor, ...d.JOGO.contra].flatMap((x) => x.fontes);
    const naTela = ['refutar', 'planos', 'listaleis', 'ligue180', 'lei'];
    expect(new Set([...citadas, ...naTela])).toEqual(new Set(d.FONTES_DEFESA.map((f) => f.id)));
    for (const f of d.FONTES_DEFESA) expect(f.url).toMatch(/^https:\/\//);
  });

  it('cada cena tem uma tática certa entre as opções e uma só resposta boa', () => {
    for (const c of d.CENAS) {
      expect(c.opcoes, c.id).toContain(c.certa);
      expect(new Set(c.opcoes).size).toBe(3);
      for (const o of c.opcoes) expect(o === d.NENHUMA || d.taticaPorId.has(o), `${c.id}: ${o}`).toBe(true);
      expect(c.respostas.filter((r) => r.boa), c.id).toHaveLength(1);
    }
    // A tela diz que três cenas não são manipulação.
    expect(d.CENAS.filter((c) => c.certa === d.NENHUMA)).toHaveLength(3);
    // A tela diz que foram sete falas.
    expect(d.RAJADA.falas).toHaveLength(7);
    expect(d.RAJADA.falas.filter((f) => f.boa)).toHaveLength(1);
    expect(d.LEIS_LIDAS).toHaveLength(10);
  });

  it('os casos reais apontam para táticas que existem', () => {
    for (const c of d.CASOS_REAIS) expect(d.taticaPorId.has(c.tatica)).toBe(true);
  });

  it('cartões e textos contam em Psicologia, sem erguer o templo', () => {
    for (const c of d.CARTOES_DEFESA) {
      expect(cartaoPorId.get(c.id)).toBe(c);
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
      expect(materiaDoCartao(c.id)).toBe('psicologia');
    }
    expect(materiaDaEscrita({ modulo: d.MODULO_DEFESA, tipo: 'exercicio', indice: 0, texto: 'x', em: new Date() })).toBe('psicologia');
  });

  it('a Coruja recebe o treino com a regra de não ajudar a manipular', () => {
    for (const id of ['geral', 'treino']) expect(descreverContexto('defesa', id)?.texto).toContain('não ajude');
    expect(descreverContexto('defesa', 'nada')).toBeNull();
  });

  it('a busca acha a área', () => {
    for (const t of ['manipulação', '48 leis', 'falso dilema']) expect(buscarNoApp(t).some((x) => x.rota === '#/relacoes/defesa'), t).toBe(true);
  });
});
