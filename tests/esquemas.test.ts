import { describe, expect, it } from 'vitest';
import { aulaPorId } from '../src/conteudo';
import { DESENHOS, esquemas } from '../src/conteudo/esquemas';

describe('esquemas visuais das aulas', () => {
  const todos = Object.entries(esquemas).flatMap(([id, l]) => l!.map((e) => ({ id, e })));

  it('cada esquema é de uma aula que existe', () => {
    for (const id of Object.keys(esquemas)) expect(aulaPorId.has(id), id).toBe(true);
  });

  it('os títulos não se repetem na mesma aula', () => {
    for (const [id, l] of Object.entries(esquemas)) expect(new Set(l!.map((e) => e.titulo)).size, id).toBe(l!.length);
  });

  it('as tabelas têm uma célula para cada coluna, e os desenhos existem', () => {
    for (const { id, e } of todos) {
      const onde = `${id}: ${e.titulo}`;
      if (e.tipo === 'comparar') for (const l of e.linhas) expect(l.valores.length, `${onde} (${l.rotulo})`).toBe(e.colunas.length);
      else if (e.tipo === 'quadro') {
        expect(e.celulas.length, onde).toBe(e.linhas.length);
        for (const l of e.celulas) expect(l.length, onde).toBe(e.colunas.length);
      } else if (e.tipo === 'desenho') expect(DESENHOS).toContain(e.desenho);
      else expect(e.itens.length, onde).toBeGreaterThanOrEqual(2);
    }
  });
});
