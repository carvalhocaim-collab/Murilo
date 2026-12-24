import { describe, expect, it } from 'vitest';
import { ITENS_CONHECER, conhecimento, conselhoSilencio, sugestaoDoDia } from '../src/dados/caminho';
import { novaPessoa, type Pessoa } from '../src/dados/relacoes';

const nota = (texto: string) => ({ id: texto, texto, em: new Date('2026-12-01') });
function pessoa(extra: Partial<Pessoa> = {}): Pessoa {
  return { ...novaPessoa('Ana Souza', 'escola', 0), tipo: 'amizade', ...extra };
}
const hora = 36e5;

describe('caminho da relação', () => {
  it('os itens somam 100', () => {
    expect(ITENS_CONHECER.reduce((s, i) => s + i.pontos, 0)).toBe(100);
  });

  it('começa em 0 e sobe a cada coisa anotada, com o próximo passo certo', () => {
    const p = pessoa();
    const c0 = conhecimento(p);
    expect(c0.pontos).toBe(0);
    expect(c0.nivel.nome).toBe('Começando');
    expect(c0.proximo?.id).toBe('fatos');
    expect(c0.proximo?.texto).toContain('Ana');
    const c1 = conhecimento({ ...p, disse: [nota('a'), nota('b'), nota('c')] });
    expect(c1.pontos).toBe(10);
    expect(c1.proximo?.id).toBe('gostos');
  });

  it('sem resposta: espera, depois uma mensagem leve, depois espaço; nunca insiste', () => {
    const agora = new Date('2026-12-24T12:00:00');
    const desde = (h: number) => new Date(agora.getTime() - h * hora);
    expect(conselhoSilencio(pessoa(), agora)).toBeNull();
    expect(conselhoSilencio(pessoa({ aguardando: { desde: desde(2) } }), agora)?.fase).toBe('agora');
    expect(conselhoSilencio(pessoa({ aguardando: { desde: desde(30) } }), agora)?.fase).toBe('esperar');
    const leve = conselhoSilencio(pessoa({ aguardando: { desde: desde(80) } }), agora);
    expect(leve?.fase).toBe('leve');
    expect(leve?.exemplo).toMatch(/sem pressa/i);
    const depois = conselhoSilencio(pessoa({ aguardando: { desde: desde(80), leveEm: desde(10) } }), agora);
    expect(depois?.fase).toBe('espaco');
    expect(depois?.exemplo).toBeUndefined();
  });

  it('a sugestão do dia respeita o espaço e lembra datas próximas', () => {
    const hoje = new Date('2026-12-24T12:00:00');
    const espaco = sugestaoDoDia(pessoa({ aguardando: { desde: new Date('2026-12-20'), leveEm: new Date('2026-12-22') } }), hoje);
    expect(espaco.tipo).toBe('espaco');
    const data = sugestaoDoDia(pessoa({ datas: [{ id: 'd', titulo: 'Aniversário', dia: '12-27' }] }), hoje);
    expect(data.tipo).toBe('data');
  });

  it('a sugestão varia entre conversa, gesto, programa e tempo junto', () => {
    const p = pessoa({ favoritos: [{ id: 'f', categoria: 'filme', texto: 'Série X', em: new Date() }] });
    const tipos = new Set(Array.from({ length: 8 }, (_, i) => sugestaoDoDia(p, new Date(2026, 11, 1 + i)).tipo));
    expect(tipos.size).toBeGreaterThanOrEqual(3);
  });
});
