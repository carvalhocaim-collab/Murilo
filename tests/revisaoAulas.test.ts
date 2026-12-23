import { describe, expect, it } from 'vitest';
import { aulas } from '../src/conteudo';

describe('aulas conferidas', () => {
  it('a matéria de Filosofia inteira tem fontes com link', () => {
    const filosofia = aulas.filter((a) => a.area === 'filosofia');
    expect(filosofia).toHaveLength(15);
    for (const a of filosofia) {
      expect(a.revisao?.fontes.length, a.id).toBeGreaterThan(0);
      for (const f of a.revisao!.fontes) expect(f.url, a.id).toMatch(/^https:\/\//);
    }
  });
  it('erros corrigidos não voltam', () => {
    const texto = (id: string) => { const { revisao: _, ...a } = aulas.find((x) => x.id === id)!; return JSON.stringify(a); };
    expect(texto('filosofia-medieval')).not.toContain('“Creio para compreender.”');
    expect(texto('hume')).toContain('A galinha');
    expect(texto('sartre')).not.toContain('Viveu a vida toda com');
  });
});
