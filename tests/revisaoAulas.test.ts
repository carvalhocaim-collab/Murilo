import { describe, expect, it } from 'vitest';
import { aulas } from '../src/conteudo';

describe('aulas conferidas', () => {
  it.each([['filosofia', 15], ['ciencias', 12], ['economia', 11], ['politica', 13], ['psicologia', 15], ['sociologia', 12]])('a matéria %s inteira tem fontes com link', (area, total) => {
    const daArea = aulas.filter((a) => a.area === area);
    expect(daArea).toHaveLength(total);
    for (const a of daArea) {
      expect(a.revisao?.fontes.length, a.id).toBeGreaterThan(0);
      for (const f of a.revisao!.fontes) expect(f.url, a.id).toMatch(/^https:\/\//);
    }
  });
  it('em História, toda aula está conferida, por um selo ou pelo outro', () => {
    const historia = aulas.filter((a) => a.area === 'historia');
    expect(historia).toHaveLength(21);
    for (const a of historia) expect(!!a.revisao?.fontes.length || !!a.conferido, a.id).toBe(true);
  });
  it('erros corrigidos não voltam', () => {
    const texto = (id: string) => { const { revisao: _, ...a } = aulas.find((x) => x.id === id)!; return JSON.stringify(a); };
    expect(texto('filosofia-medieval')).not.toContain('“Creio para compreender.”');
    expect(texto('hume')).toContain('A galinha');
    expect(texto('sartre')).not.toContain('Viveu a vida toda com');
    expect(texto('darwin')).not.toContain('os dois apresentaram juntos');
    expect(texto('mudanca-climatica')).not.toContain('por um mecanismo parecido');
    expect(texto('ginzburg')).toContain('1939–2026');
    expect(texto('era-vargas')).not.toContain('se revezando até 1930');
    expect(texto('brasil-imperio')).not.toContain('Só se podia ter terra comprando');
    expect(texto('genetica')).toContain('Raymond Gosling');
    expect(texto('vacinas-saude-publica')).not.toContain('a primeira doença eliminada');
    expect(texto('questao-agraria')).not.toContain('só permitiu ter terra comprando');
    expect(texto('rousseau')).toContain('Aos 15 anos fugiu');
    expect(texto('direitos-humanos')).toContain('a competência 5 fica com nota zero');
    expect(texto('geopolitica')).not.toContain('União Europeia, BRICS');
    expect(texto('sen')).not.toContain('viu também um trabalhador muçulmano ser esfaqueado');
    expect(texto('hayek')).not.toContain('foi aluno de Ludwig von Mises');
    expect(texto('financas-pessoais')).toContain('15% ao mês');
    expect(texto('kahneman')).not.toContain('recém-criado Estado de Israel');
    expect(texto('frankl')).not.toContain('Nos anos 1930');
    expect(texto('saude-mental')).not.toContain('trocou os manicômios');
    expect(texto('baumeister')).toContain('Em 2025');
    expect(texto('desigualdade')).not.toContain('com renda e escolaridade iguais');
    expect(texto('mundo-do-trabalho')).not.toContain('A partir dos anos 1970, no Japão');
    expect(texto('florestan')).toContain('livro em 1965');
    expect(texto('inflacao-plano-real')).toContain('Rubens Ricupero');
  });
});
