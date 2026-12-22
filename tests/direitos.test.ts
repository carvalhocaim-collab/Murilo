import { describe, expect, it } from 'vitest';
import { cartaoPorId, cartoesDeDireitos, direitoDoCartao, direitos, ehCartaoDaTrilha } from '../src/conteudo';
import { descreverContexto } from '../src/dados/coruja';
import type { Escrita } from '../src/dados/db';
import { leisGuardadas, lugarDaLei, marcador } from '../src/dados/direitos';
import { materiaDaEscrita, materiaDoCartao } from '../src/dados/materias';
import { buscarNoApp } from '../src/dados/superCoruja';

const decisao = (modulo: string, guardar: boolean, dia: number): Escrita => ({ modulo, tipo: 'decisao', indice: 0, texto: marcador(guardar), em: new Date(2026, 11, dia) });

describe('Direitos e leis', () => {
  it('toda lei traz motivo, exemplo, limite, o que fazer e fonte com link', () => {
    for (const t of direitos.temas)
      for (const l of t.leis) {
        for (const x of [l.diz, l.porque, l.limites]) expect(x.length).toBeGreaterThan(20);
        expect(l.exemplos.length).toBeGreaterThan(0);
        expect(l.usar.length).toBeGreaterThan(0);
        for (const f of l.fontes) expect(direitos.fontes[f].url).toMatch(/^https:\/\//);
      }
  });

  it('separa o que não pode do que é direito, sem repetir id de lei no tema', () => {
    for (const tipo of ['dever', 'direito']) expect(direitos.temas.filter((t) => t.tipo === tipo).length).toBeGreaterThan(4);
    for (const t of direitos.temas) expect(new Set(t.leis.map((l) => l.id)).size).toBe(t.leis.length);
  });

  it('os cartões entram nas revisões, contam em Política e não erguem o templo', () => {
    expect(new Set(cartoesDeDireitos.map((c) => c.id)).size).toBe(cartoesDeDireitos.length);
    for (const c of cartoesDeDireitos) {
      expect(cartaoPorId.get(c.id)).toBe(c);
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
      expect(materiaDoCartao(c.id)).toBe('politica');
      expect(direitoDoCartao(c)).toBeTruthy();
    }
  });

  it('guarda e retira um direito, e vale a última decisão', () => {
    const a = lugarDaLei('trabalho', 'jornada');
    const b = lugarDaLei('saude', 'sus');
    const lista = [decisao(a, true, 1), decisao(b, true, 2), decisao(a, false, 3)];
    expect(leisGuardadas(lista).map((x) => x.lei.id)).toEqual(['sus']);
    expect(leisGuardadas([...lista, decisao(a, true, 4)]).map((x) => x.lei.id)).toEqual(['jornada', 'sus']);
    expect(leisGuardadas([decisao('rascunho:conceito:x', true, 1), decisao(lugarDaLei('nao', 'existe'), true, 1)])).toEqual([]);
  });

  it('guardar não conta como estudo, escrever a posição conta em Política', () => {
    expect(materiaDaEscrita(decisao(lugarDaLei('saude', 'sus'), true, 1))).toBeUndefined();
    expect(materiaDaEscrita({ modulo: 'direito:saude', tipo: 'exercicio', indice: 0, texto: 'x', em: new Date() })).toBe('politica');
  });

  it('a Coruja recebe a lei certa, com as regras de cuidado', () => {
    const lei = descreverContexto('direito', 'trabalho.jornada');
    expect(lei?.titulo).toBe('Dois dias de folga e jornada menor');
    expect(lei?.texto).toContain('Não invente artigo');
    expect(lei?.texto).not.toContain('FGTS e hora extra');
    expect(descreverContexto('direito', 'poderes.senador')?.titulo).toBe('Senador');
    expect(descreverContexto('direito', 'leis')).not.toBeNull();
    expect(descreverContexto('direito', 'judiciario')?.texto).toContain('Defensor público');
    expect(descreverContexto('direito', 'drogas.trafico')?.texto).toContain('não ajude a escapar');
    for (const id of ['nada', 'trabalho.nada', 'poderes.nada']) expect(descreverContexto('direito', id)).toBeNull();
  });

  it('a busca da Super Coruja acha leis e cargos', () => {
    expect(buscarNoApp('Maria da Penha').some((x) => x.rota === '#/direitos/protecao/maria-da-penha')).toBe(true);
    expect(buscarNoApp('promotor').some((x) => x.rota === '#/politica/judiciario')).toBe(true);
    expect(buscarNoApp('senador').some((x) => x.rota === '#/politica/poderes/senador')).toBe(true);
  });
});
