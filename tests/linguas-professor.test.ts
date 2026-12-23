import { describe, expect, it } from 'vitest';
import {
  INDICE_ERRO, MISSOES, MODULO_LINGUAS, aulaDoDia, conferir, errosDaCorrecao, errosDoCaderno, errosDoDiario, falaDoCartao,
  lerAvaliacaoMissao, lerCorrecaoDiario, licoesDe, montarConversaMissao, montarExercicios, normalizar, palavrasDe,
  registrarFrasesMinhas, sessaoDoDia,
} from '../src/dados/linguas';
import type { CartaoConteudo } from '../src/conteudo';
import type { Escrita } from '../src/dados/db';

const escrita = (indice: number, obj: unknown, em: Date, id?: number): Escrita => ({
  id, modulo: MODULO_LINGUAS, tipo: 'questionario', indice, texto: JSON.stringify(obj), em,
});

/** Sorteio previsível para os testes. */
function sorteio(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('conferir respostas', () => {
  it('ignora maiúsculas, pontuação, acento de tônica e contrações', () => {
    expect(conferir("i'm a student", 'I am a student.')).toBe(true);
    expect(conferir("She doesn't like coffee", 'She does not like coffee.')).toBe(true);
    expect(conferir('Я студе́нт', 'я студент')).toBe(true);
    expect(conferir('I am student', 'I am a student.')).toBe(false);
    expect(normalizar('Ёлка')).toBe('елка');
  });
});

describe('exercícios variados', () => {
  const x = licoesDe('en')[0];
  const outras = licoesDe('en').slice(1).flatMap((y) => y.treino);

  it('alternam os tipos e têm sempre a resposta certa entre as opções', () => {
    const exs = montarExercicios([...x.exemplos, ...x.treino], outras, { r: sorteio(3) });
    expect(exs).toHaveLength(10);
    expect(new Set(exs.map((e) => e.tipo)).size).toBeGreaterThanOrEqual(3);
    for (const e of exs) {
      if (e.tipo === 'escolher') {
        expect(e.opcoes).toContain(e.alvo);
        expect(new Set(e.opcoes.map(normalizar)).size).toBe(e.opcoes.length);
      }
      if (e.tipo === 'completar') {
        expect(e.opcoes).toContain(e.falta);
        expect(normalizar(`${e.antes} ${e.falta}${e.depois}`)).toBe(normalizar(e.alvo));
      }
      if (e.tipo === 'ordenar') expect([...e.pecas].sort()).toEqual([...palavrasDe(e.alvo)].sort());
    }
  });

  it('sem voz, não pedem ditado', () => {
    const exs = montarExercicios(x.treino, outras, { comVoz: false, r: sorteio(5) });
    expect(exs.some((e) => e.tipo === 'ditado')).toBe(false);
  });

  it('funcionam em todas as lições das duas línguas', () => {
    for (const l of ['en', 'ru'] as const) {
      for (const y of licoesDe(l)) {
        const exs = montarExercicios([...y.exemplos, ...y.treino], outras, { r: sorteio(7) });
        expect(exs.length, y.id).toBe(10);
      }
    }
  });
});

describe('caderno de erros', () => {
  it('lê as linhas de correção da conversa', () => {
    const t = '- "I have 20 years" → forma certa: I am 20 years old: idade usa o verbo to be.\n- **She go** -> She goes: terceira pessoa leva -s.\nSem outros erros.';
    expect(errosDaCorrecao(t)).toEqual([
      { errado: 'I have 20 years', certo: 'I am 20 years old', explicacao: 'idade usa o verbo to be.' },
      { errado: 'She go', certo: 'She goes', explicacao: 'terceira pessoa leva -s.' },
    ]);
    expect(errosDaCorrecao('Sem erros.')).toEqual([]);
  });

  it('cada erro vira um cartão com voz, e entra antes das frases novas do baralho', () => {
    const es = [escrita(INDICE_ERRO, { lingua: 'en', errado: 'She go', certo: 'She goes.', explicacao: '-s', origem: 'Diário' }, new Date(), 42)];
    const erros = errosDoCaderno(es, 'en');
    expect(erros[0].cartao).toBe('l.en.erro-42');
    const mapa = new Map<string, CartaoConteudo>();
    registrarFrasesMinhas(es, mapa);
    expect(mapa.get('l.en.erro-42')?.frente).toContain('She go');
    expect(falaDoCartao('l.en.erro-42')).toBe('She goes.');
    const cartoes = [{ id: 'l.en.oi', modulo: 'lingua:en', nivel: 1, frente: '', verso: '' }, mapa.get('l.en.erro-42')!];
    const s = sessaoDoDia('en', new Map(), cartoes, new Date(), 1);
    expect(s.novos.map((c) => c.id)).toEqual(['l.en.erro-42']);
  });
});

describe('diário e missões', () => {
  it('confere o JSON da correção e separa as frases com erro', () => {
    const c = lerCorrecaoDiario({ frases: [{ original: 'I am happy.', certa: 'I am happy.', explicacao: '' }, { original: 'He have a dog', certa: 'He has a dog.', explicacao: 'he → has' }], comentario: 'Bom.' });
    expect(c?.frases).toHaveLength(2);
    expect(errosDoDiario(c!)).toEqual([{ errado: 'He have a dog', certo: 'He has a dog.', explicacao: 'he → has' }]);
    expect(lerCorrecaoDiario({ nada: 1 })).toBeNull();
  });

  it('missões têm ids únicos, objetivos e acento de tônica no russo', () => {
    expect(new Set(MISSOES.map((m) => m.id)).size).toBe(MISSOES.length);
    for (const m of MISSOES) {
      expect(m.objetivos.length).toBeGreaterThan(1);
      if (m.lingua === 'ru') expect(m.abertura, m.id).toMatch(/\u0301|ё/);
    }
  });

  it('a conversa da missão leva as instruções e a avaliação é limitada', () => {
    const m = MISSOES[0];
    const c = montarConversaMissao(m, 'A1', [{ role: 'user', content: 'Coffee please' }]);
    expect(c[0].content).toContain(m.papel);
    expect(c[0].content).toContain('Coffee please');
    const a = lerAvaliacaoMissao({ objetivos: [true, false], nota: 14, bom: 'x', melhorar: 'y', erros: [{ errado: 'a', certo: 'a' }, { errado: 'cofee', certo: 'coffee' }] }, m);
    expect(a?.nota).toBe(10);
    expect(a?.objetivos).toEqual([true, false, false, false]);
    expect(a?.erros).toHaveLength(1);
  });
});

describe('aula do dia', () => {
  it('segue a ordem revisar, lição, som, escuta e produzir, e alterna diário e missão', () => {
    const base = {
      l: 'en' as const, pendentesFrases: 3, revisadasHoje: 0, proximaLicao: licoesDe('en')[0], licaoHoje: false,
      proximoSom: { id: 'th', titulo: 'TH' }, somHoje: false, minutosInputHoje: 12, diarioHoje: false, missaoHoje: false, proximaMissao: MISSOES[0],
    };
    const par = aulaDoDia({ ...base, agora: new Date(2026, 11, 22) });
    expect(par.map((p) => p.id)).toEqual(['revisar', 'licao', 'som', 'escuta', 'produzir']);
    expect(par.find((p) => p.id === 'escuta')?.feito).toBe(true);
    expect(par.at(-1)?.href).toContain('/diario');
    const impar = aulaDoDia({ ...base, agora: new Date(2026, 11, 23) });
    expect(impar.at(-1)?.href).toContain('/missoes/cafe');
  });
});

import { ETAPAS, LICOES, PRONUNCIA, TEXTOS, frasesDe } from '../src/dados/linguas';

describe('fase 2: mais inglês e russo', () => {
  it('tem 6 etapas no inglês e 5 no russo, e toda etapa depois do alfabeto tem lições', () => {
    expect(ETAPAS.en).toHaveLength(6);
    expect(ETAPAS.ru).toHaveLength(5);
    for (const l of ['en', 'ru'] as const) {
      for (const e of ETAPAS[l].filter((x) => !(l === 'ru' && x.numero === 1))) {
        expect(LICOES.some((x) => x.lingua === l && x.etapa === e.numero), `${l} ${e.numero}`).toBe(true);
      }
      for (let i = 1; i < ETAPAS[l].length; i++) expect(ETAPAS[l][i].horas).toBeGreaterThan(ETAPAS[l][i - 1].horas);
    }
    expect(PRONUNCIA.every((t) => ETAPAS[t.lingua].some((e) => e.numero === t.etapa))).toBe(true);
  });

  it('as lições vêm em ordem de etapa e não repetem id', () => {
    for (const l of ['en', 'ru'] as const) {
      const ls = LICOES.filter((x) => x.lingua === l);
      expect(new Set(ls.map((x) => x.id)).size).toBe(ls.length);
      expect(ls.map((x) => x.etapa)).toEqual([...ls.map((x) => x.etapa)].sort((a, b) => a - b));
    }
    expect(LICOES.filter((x) => x.lingua === 'en').length).toBeGreaterThanOrEqual(29);
    expect(LICOES.filter((x) => x.lingua === 'ru').length).toBeGreaterThanOrEqual(19);
  });

  it('textos: ids únicos, tradução para cada parágrafo e acento de tônica no russo', () => {
    expect(new Set(TEXTOS.map((t) => t.id)).size).toBe(TEXTOS.length);
    for (const t of TEXTOS) {
      expect(t.traducao.length, t.id).toBe(t.paragrafos.length);
      if (t.lingua === 'ru') {
        for (const p of t.paragrafos) {
          const longas = p.split(/[\s,.!?—«»]+/).filter((w) => [...w].filter((c) => 'аеиоуыэюяё'.includes(c.toLowerCase())).length > 1);
          for (const w of longas) expect(w, `${t.id}: ${w}`).toMatch(/\u0301|ё/i);
        }
      }
    }
    expect(TEXTOS.filter((t) => t.lingua === 'ru').length).toBeGreaterThanOrEqual(10);
  });

  it('as palavras novas têm ids únicos e o russo marca a tônica', () => {
    for (const l of ['en', 'ru'] as const) {
      const fs = frasesDe(l);
      expect(new Set(fs.map((f) => f.id)).size).toBe(fs.length);
    }
    for (const f of frasesDe('ru').filter((x) => x.id.startsWith('v-'))) {
      const longas = f.alvo.split(/[\s,.!?]+/).filter((w) => [...w].filter((c) => 'аеиоуыэюяё'.includes(c.toLowerCase())).length > 1);
      for (const w of longas) expect(w, f.id).toMatch(/\u0301|ё/i);
    }
  });
});
