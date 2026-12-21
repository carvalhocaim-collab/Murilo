import { describe, expect, it } from 'vitest';
import {
  AREAS_CAP, CARTOES_CAP, confere, evolucao, lerNumero, mapaDaArea, montarTeste, proximoDegrau, questoesDe, sorteio, type SessaoDatada,
} from '../src/dados/capacidades';
import { MATEMATICA } from '../src/dados/capacidades/matematica';
import { PORTUGUES } from '../src/dados/capacidades/portugues';
import { cartaoPorId, ehCartaoDaTrilha } from '../src/conteudo';

describe('respostas digitadas', () => {
  it('lê vírgula, milhar, sinal e fração', () => {
    expect(lerNumero('2,5')).toBe(2.5);
    expect(lerNumero('1.234')).toBe(1234);
    expect(lerNumero('1.234,56')).toBeCloseTo(1234.56);
    expect(lerNumero('−7')).toBe(-7);
    expect(lerNumero('3/4')).toBe(0.75);
    expect(lerNumero('R$ 17,25')).toBe(17.25);
    expect(lerNumero('abc')).toBeNull();
    expect(lerNumero('')).toBeNull();
  });
});

describe('matemática', () => {
  it('gera questões válidas, com respostas que conferem', () => {
    const r = sorteio(42);
    for (const h of MATEMATICA) {
      for (let i = 0; i < 300; i++) {
        const q = h.gerar!(r);
        expect(q.habilidade).toBe(h.id);
        expect(Number.isFinite(q.resposta)).toBe(true);
        expect(q.enunciado).not.toMatch(/NaN|undefined|Infinity/);
        expect(q.explicacao).not.toMatch(/NaN|undefined|Infinity/);
        if (q.tipo === 'escolha') {
          expect(q.resposta).toBeGreaterThanOrEqual(0);
          expect(q.resposta).toBeLessThan(q.opcoes!.length);
          expect(new Set(q.opcoes).size).toBe(q.opcoes!.length);
        } else {
          const escrito = q.resposta.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
          expect(confere(q, escrito), `${q.enunciado} → ${escrito}`).toBe(true);
        }
      }
    }
  });

  it('as equações têm a solução que dizem ter', () => {
    const r = sorteio(7);
    const h = MATEMATICA.find((x) => x.id === 'm-equacoes')!;
    for (let i = 0; i < 200; i++) {
      const q = h.gerar!(r);
      const m = q.enunciado.match(/^Qual o valor de x em (\d+)x ([+−]) (\d+) = (-?[\d.]+)\?$/);
      if (!m) continue;
      const [a, s, b, c] = [Number(m[1]), m[2], Number(m[3]), Number(m[4].replace(/\./g, ''))];
      expect(a * q.resposta + (s === '+' ? b : -b)).toBe(c);
    }
  });
});

describe('português', () => {
  it('banco com ids únicos, resposta válida e opções diferentes', () => {
    const ids = PORTUGUES.flatMap((h) => h.banco!.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const h of PORTUGUES) {
      expect(h.banco!.length).toBeGreaterThanOrEqual(8);
      for (const q of h.banco!) {
        expect(q.resposta).toBeLessThan(q.opcoes!.length);
        expect(new Set(q.opcoes).size).toBe(q.opcoes!.length);
      }
    }
  });

  it('embaralha as opções sem perder a certa, e não repete questão no treino', () => {
    const h = PORTUGUES[0];
    const qs = questoesDe(h, 8, sorteio(3));
    expect(new Set(qs.map((q) => q.id)).size).toBe(8);
    for (const q of qs) {
      const original = h.banco!.find((x) => x.id === q.id)!;
      expect(q.opcoes![q.resposta]).toBe(original.opcoes![original.resposta]);
    }
  });

  it('cada questão tem um cartão de revisão fora do templo', () => {
    for (const c of CARTOES_CAP) {
      expect(cartaoPorId.get(c.id)).toBe(c);
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
    }
  });
});

describe('mapa', () => {
  const area = AREAS_CAP[0];
  it('o teste tem 3 questões de cada degrau', () => {
    expect(montarTeste(area, sorteio(1))).toHaveLength(area.habilidades.length * 3);
  });

  it('usa as últimas respostas de cada habilidade e aponta o próximo degrau', () => {
    const [h1, h2] = area.habilidades;
    const s = (em: number, respostas: [string, boolean][]): SessaoDatada => ({
      modo: 'treino', em: new Date(em), respostas: respostas.map(([h, ok], i) => ({ h, q: `${h}-${i}`, ok })),
    });
    const sessoes = [
      s(1, Array(10).fill([h1.id, false])), // antigas, erradas
      s(2, Array(10).fill([h1.id, true])), // recentes, certas: contam estas
      s(3, [[h2.id, true], [h2.id, false], [h2.id, false]]),
    ];
    const mapa = mapaDaArea(area, sessoes);
    expect(mapa[0].situacao).toBe('firme');
    expect(mapa[1].situacao).toBe('comecando');
    expect(mapa[2].situacao).toBe('sem-dados');
    expect(proximoDegrau(area, mapa)?.id).toBe(h2.id);
    expect(evolucao(area, sessoes)).toHaveLength(0); // treinos não entram na evolução dos testes
  });
});
