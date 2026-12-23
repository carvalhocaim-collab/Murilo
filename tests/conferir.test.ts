import { describe, expect, it } from 'vitest';
import { AFIRMACOES, DIAS_PARA_RELER, FONTES, ideiasGuardadas, MODULO_MUDAR, resultado, type RespostaConferir } from '../src/dados/conferir';
import type { Escrita } from '../src/dados/db';
import { materiaDaEscrita } from '../src/dados/materias';
import { buscarNoApp } from '../src/dados/superCoruja';

const dia = (n: number) => new Date(2026, 0, 1 + n, 12);
const e = (tipo: Escrita['tipo'], indice: number, texto: string, em: Date): Escrita => ({ modulo: MODULO_MUDAR, tipo, indice, texto, em });

describe('Conferir antes de torcer', () => {
  it('trata os dois lados com a mesma medida', () => {
    const conta = (lado: string) => AFIRMACOES.filter((a) => a.agrada === lado).map((a) => a.veredito).sort();
    expect(conta('esquerda')).toEqual(conta('direita'));
    expect(conta('esquerda').length * 2).toBe(AFIRMACOES.length);
  });

  it('toda frase tem quem disse, prova, o que falta e fonte que existe', () => {
    for (const a of AFIRMACOES) {
      for (const t of [a.quem, a.prova, a.falta]) expect(t.length).toBeGreaterThan(20);
      expect(a.fontes.length).toBeGreaterThan(0);
      for (const f of a.fontes) expect(FONTES.some((x) => x.id === f)).toBe(true);
    }
    for (const f of FONTES) expect(f.url).toMatch(/^https:\/\//);
  });

  it('separa os acertos pelo desejo e conta só os erros puxados por ele', () => {
    const r: Record<string, RespostaConferir> = {
      lula: { desejo: 'quero', palpite: 'verdade' }, // falso: errou para o lado que queria
      urnas: { desejo: 'naoquero', palpite: 'falso' }, // certo
      desigualdade: { desejo: 'naoquero', palpite: 'falso' }, // verdade: errou para o lado que queria
      pix: { desejo: 'naoquero', palpite: 'verdade' }, // falso: errou contra o que queria
      dilma: { desejo: 'tanto', palpite: 'engana' }, // sem desejo, não conta
    };
    expect(resultado(r)).toEqual({
      acertos: 1,
      puxados: 2,
      grupos: { quero: { acertos: 0, total: 1 }, naoquero: { acertos: 1, total: 3 }, tanto: { acertos: 0, total: 1 } },
    });
  });

  it('pede para reler depois do prazo, e reler recomeça a contagem', () => {
    const base = [e('abertura', 1, 'velha', dia(0)), e('exercicio', 1, 'prova', dia(0)), e('abertura', 2, 'nova', dia(60))];
    const antes = ideiasGuardadas(base, dia(DIAS_PARA_RELER - 1));
    expect(antes.map((x) => [x.ideia, x.diasParaReler])).toEqual([['velha', 1], ['nova', 61]]);
    expect(ideiasGuardadas(base, dia(DIAS_PARA_RELER))[0].diasParaReler).toBe(0);
    const relida = ideiasGuardadas([...base, e('fechamento', 1, 'ainda penso', dia(90))], dia(90));
    expect(relida.find((x) => x.indice === 1)?.diasParaReler).toBe(DIAS_PARA_RELER);
  });

  it('conta como Política e aparece na busca', () => {
    expect(materiaDaEscrita(e('abertura', 1, 'x', dia(0)))).toBe('politica');
    expect(buscarNoApp('conferir').some((x) => x.rota === '#/politica/conferir')).toBe(true);
  });
});
