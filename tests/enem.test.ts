import { describe, expect, it } from 'vitest';
import { cartaoPorId, ehCartaoDaTrilha, pessoas, pessoasDoMarco, questoesEnem, temasEnem } from '../src/conteudo';

describe('ENEM', () => {
  it('cada disciplina tem temas e cada tema tem questões', () => {
    for (const d of ['historia', 'geografia', 'filosofia', 'sociologia'])
      expect(temasEnem.filter((t) => t.disciplina === d).length).toBeGreaterThanOrEqual(3);
    for (const t of temasEnem) expect(questoesEnem.some((q) => q.tema === t.id), t.id).toBe(true);
  });

  it('as respostas certas não se concentram numa letra só', () => {
    const conta = [0, 0, 0, 0, 0];
    for (const q of questoesEnem) conta[q.correta]++;
    expect(Math.max(...conta)).toBeLessThan(questoesEnem.length * 0.45);
  });
});

describe('pessoas da história', () => {
  it('têm cartões fora da trilha e aparecem nos momentos', () => {
    expect(pessoas.length).toBeGreaterThanOrEqual(30);
    const c = pessoas[0].cartoes[0];
    expect(cartaoPorId.get(c.id)).toBeTruthy();
    expect(ehCartaoDaTrilha(c.id)).toBe(false);
    expect(pessoasDoMarco('his-haiti').map((p) => p.id)).toContain('toussaint');
  });
});
