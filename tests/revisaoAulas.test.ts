import { describe, expect, it } from 'vitest';
import { aulas } from '../src/conteudo';

describe('aulas conferidas', () => {
  it.each([['filosofia', 15], ['ciencias', 12]])('a matéria %s inteira tem fontes com link', (area, total) => {
    const daArea = aulas.filter((a) => a.area === area);
    expect(daArea).toHaveLength(total);
    for (const a of daArea) {
      expect(a.revisao?.fontes.length, a.id).toBeGreaterThan(0);
      for (const f of a.revisao!.fontes) expect(f.url, a.id).toMatch(/^https:\/\//);
    }
  });
  it('erros corrigidos não voltam', () => {
    const texto = (id: string) => { const { revisao: _, ...a } = aulas.find((x) => x.id === id)!; return JSON.stringify(a); };
    expect(texto('filosofia-medieval')).not.toContain('“Creio para compreender.”');
    expect(texto('hume')).toContain('A galinha');
    expect(texto('sartre')).not.toContain('Viveu a vida toda com');
    expect(texto('darwin')).not.toContain('os dois apresentaram juntos');
    expect(texto('mudanca-climatica')).not.toContain('por um mecanismo parecido');
    expect(texto('genetica')).toContain('Raymond Gosling');
    expect(texto('vacinas-saude-publica')).not.toContain('a primeira doença eliminada');
  });
});
