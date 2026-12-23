import { describe, expect, it } from 'vitest';
import { AREAS_CAP, habilidadePorId, type SessaoDatada } from '../src/dados/capacidades';
import { AULAS_MATEMATICA, aulaMatematicaPorId } from '../src/dados/capacidades/aulasMatematica';
import { AREAS_MATEMATICA, matematicaDoDia } from '../src/dados/matematicaDoDia';
import { dividirSessao } from '../src/dados/sessaoDeHoje';

// As contas são escritas no próprio repositório, por isso podem ser calculadas aqui.
const calcula = (conta: string) => new Function(`return ${conta}`)() as number;

describe('aulas de matemática', () => {
  it('há uma aula para cada degrau, sem sobra', () => {
    const degraus = AREAS_MATEMATICA.flatMap((a) => a.habilidades.map((h) => h.id));
    expect([...aulaMatematicaPorId.keys()].sort()).toEqual([...degraus].sort());
    expect(AULAS_MATEMATICA).toHaveLength(degraus.length);
  });

  it('as respostas da situação e de cada passo conferem com a conta', () => {
    for (const a of AULAS_MATEMATICA) {
      expect(habilidadePorId.get(a.habilidade)).toBeTruthy();
      for (const p of [a.situacao, ...a.guiado.passos]) expect(calcula(p.conta), `${a.habilidade}: ${p.conta}`).toBeCloseTo(p.resposta, 6);
      expect(a.resolvido.passos.length).toBeGreaterThanOrEqual(3);
      expect(a.erros.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('matemática de todo dia', () => {
  const [basica, enem] = AREAS_MATEMATICA;
  const dia = (n: number) => new Date(2027, 0, 10 + n, 20);
  const sessao = (n: number, h: string, certas: number, total: number, aula = false): SessaoDatada => ({
    modo: 'treino', em: dia(n), habilidade: h, ...(aula ? { aula } : {}),
    respostas: Array.from({ length: total }, (_, i) => ({ h, q: `${i}`, ok: i < certas })),
  });
  const hoje = (sessoes: SessaoDatada[], n: number, noEnem: SessaoDatada[] = []) =>
    matematicaDoDia([{ area: basica, sessoes }, { area: enem, sessoes: noEnem }], dia(n));
  const [h1, h2] = basica.habilidades.map((h) => h.id);

  it('começa pela aula do primeiro degrau', () => {
    expect(hoje([], 0)).toMatchObject({ tipo: 'aula', feito: false, href: `#/capacidades/matematica/${h1}/aula` });
  });

  it('fica como feito no mesmo dia e só avança no outro', () => {
    const s = [sessao(0, h1, 5, 5, true)];
    expect(hoje(s, 0)).toMatchObject({ feito: true, habilidade: { id: h1 } });
    expect(hoje(s, 1)).toMatchObject({ tipo: 'aula', feito: false, habilidade: { id: h2 } });
  });

  it('depois da aula vem treino, e a aula volta se menos da metade está certa', () => {
    const a = sessao(0, h1, 3, 5, true);
    expect(hoje([a], 1)).toMatchObject({ tipo: 'treino', habilidade: { id: h1 } });
    expect(hoje([a, sessao(1, h1, 1, 8)], 2)).toMatchObject({ tipo: 'aula', habilidade: { id: h1 } });
  });

  it('o treino do dia misturado não conta como a matemática de hoje', () => {
    const s: SessaoDatada = { ...sessao(0, h1, 4, 4), habilidade: undefined, diario: true };
    expect(hoje([s], 0).feito).toBe(false);
  });

  it('com tudo firme, vão as questões do ENEM', () => {
    const tudo = (i: number) => AREAS_MATEMATICA[i].habilidades.map((h) => sessao(0, h.id, 10, 10));
    expect(hoje(tudo(0), 1, tudo(1)).tipo).toBe('enem');
  });
});

it('os minutos da sessão somam o plano escolhido', () => {
  for (const m of [15, 20, 25, 35, 45, 60, 90]) for (const v of [0, 1, 10, 80]) {
    const t = dividirSessao(m, v);
    expect(Object.values(t).reduce((a, b) => a + b, 0), `${m} min, ${v} vencidas`).toBe(m);
    expect(Math.min(t.matematica, t.ingles, t.licao, t.escrita, t.treino)).toBeGreaterThan(0);
  }
  expect(AREAS_CAP.length).toBe(5);
});
