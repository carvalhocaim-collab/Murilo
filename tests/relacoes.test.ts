import { describe, expect, it } from 'vitest';
import { diasAte, iniciais, novaPessoa, novoId, resumoPessoa, sugestoes } from '../src/dados/relacoes';
import { lerCopia } from '../src/dados/db';

describe('relações', () => {
  const hoje = new Date(2026, 11, 19);

  it('conta os dias até uma data, virando o ano', () => {
    expect(diasAte('12-19', hoje)).toBe(0);
    expect(diasAte('12-25', hoje)).toBe(6);
    expect(diasAte('01-01', hoje)).toBe(13);
    expect(diasAte('12-18', hoje)).toBe(364);
  });

  it('faz iniciais', () => {
    expect(iniciais('ana')).toBe('A');
    expect(iniciais('Lucas  de Souza')).toBe('LS');
  });

  it('sugere data próxima, confirmar impressão e conhecer melhor', () => {
    const p = novaPessoa('Ana', 'escola', 0);
    p.datas.push({ id: novoId(), titulo: 'Aniversário', dia: '12-25' });
    p.acho.push({ id: novoId(), texto: 'anda cansada', em: hoje });
    p.favoritos.push({ id: novoId(), categoria: 'presente', texto: 'livro de mangá', em: hoje });
    const s = sugestoes(p, hoje);
    expect(s[0].tipo).toBe('data');
    expect(s[0].texto).toContain('livro de mangá');
    expect(s.some((x) => x.tipo === 'confirmar')).toBe(true);
    expect(s.some((x) => x.tipo === 'conhecer')).toBe(true);
    expect(resumoPessoa(p, hoje)).toBe('Aniversário em 6 dias');
  });

  it('cópia antiga sem pessoas continua válida', () => {
    const d = lerCopia(JSON.stringify({ app: 'centro-de-estudos-do-rascunho', cartoes: [], revisoes: [], escritas: [], ajustes: {} }));
    expect(d.pessoas).toEqual([]);
  });
});
