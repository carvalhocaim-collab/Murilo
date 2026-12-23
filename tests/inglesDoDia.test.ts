import { describe, expect, it } from 'vitest';
import {
  INDICE_EXERCICIOS, INDICE_LEITURA, MODULO_LINGUAS, inglesDoDia, licoesDe, textosDe,
} from '../src/dados/linguas';
import { aulas } from '../src/conteudo';
import type { Escrita } from '../src/dados/db';

const dia = (n: number) => new Date(2027, 0, n, 12);
const escrita = (indice: number, obj: unknown, em: Date): Escrita => ({ modulo: MODULO_LINGUAS, tipo: 'questionario', indice, texto: JSON.stringify(obj), em });
const leu = (texto: string, em: Date) => escrita(INDICE_LEITURA, { lingua: 'en', texto, entendi: 2 }, em);
const exercitou = (licao: string, em: Date) => escrita(INDICE_EXERCICIOS, { lingua: 'en', licao, acertos: 8, total: 10 }, em);

describe('inglês do dia', () => {
  it('começa por uma lição e segue com dois textos antes da próxima', () => {
    const escritas: Escrita[] = [];
    const tipos: string[] = [];
    for (let d = 1; d <= 6; d++) {
      const p = inglesDoDia(new Map(), escritas, dia(d));
      expect(p.feito).toBe(false);
      tipos.push(p.tipo);
      const id = p.href.split('/').at(-1)!;
      escritas.push(p.tipo === 'licao' ? exercitou(id, dia(d)) : leu(id, dia(d)));
      const depois = inglesDoDia(new Map(), escritas, dia(d));
      expect(depois).toMatchObject({ feito: true, href: p.href });
    }
    expect(tipos).toEqual(['licao', 'texto', 'texto', 'licao', 'texto', 'texto']);
  });

  it('faltar dias não pula nada', () => {
    const e = [exercitou(licoesDe('en')[0].id, dia(1))];
    expect(inglesDoDia(new Map(), e, dia(2)).href).toBe(inglesDoDia(new Map(), e, dia(20)).href);
  });

  it('ler o mesmo texto duas vezes conta uma vez só', () => {
    const t = textosDe('en')[0].id;
    const e = [exercitou(licoesDe('en')[0].id, dia(1)), leu(t, dia(2)), leu(t, dia(3))];
    const p = inglesDoDia(new Map(), e, dia(4));
    expect(p.tipo).toBe('texto');
    expect(p.href).not.toContain(`/${t}`);
  });

  it('com tudo feito, sugere escrever; um registro estragado não quebra', () => {
    const e = [
      ...licoesDe('en').map((x) => exercitou(x.id, dia(1))), ...textosDe('en').map((t) => leu(t.id, dia(1))),
      { ...escrita(INDICE_LEITURA, {}, dia(1)), texto: '{quebrado' },
    ];
    expect(inglesDoDia(new Map(), e, dia(2)).tipo).toBe('conversa');
  });
});

describe('textos de inglês', () => {
  const textos = textosDe('en');
  it('são 30, sem repetir, do mais fácil ao mais difícil', () => {
    expect(textos).toHaveLength(30);
    expect(new Set(textos.map((t) => t.id)).size).toBe(30);
    expect([...new Set(textos.map((t) => t.nivel))]).toEqual(['Zero', 'Iniciante', 'Básico']);
  });
  it('toda palavra do glossário aparece no texto, e todo link leva a uma aula que existe', () => {
    const ids = new Set(aulas.map((a) => a.id));
    for (const t of textos) {
      const corpo = t.paragrafos.join(' ').toLowerCase();
      for (const g of t.glossario) expect(corpo, `${t.id}: ${g.alvo}`).toContain(g.alvo.toLowerCase());
      expect(t.perguntas.length, t.id).toBeGreaterThanOrEqual(2);
      const aula = t.ligacao?.href.match(/^#\/aula\/(.+)$/)?.[1];
      if (aula) expect(ids.has(aula), `${t.id}: ${aula}`).toBe(true);
    }
  });
});
