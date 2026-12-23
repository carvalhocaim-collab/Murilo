import { describe, expect, it } from 'vitest';
import {
  PERGUNTAS_MAPA, acaoDoDia, afastamento, circuloDe, marcosRelacao, programasNovos, progressoMapa,
} from '../src/dados/aproximar';
import type { Escrita } from '../src/dados/db';
import { CENAS, JEITOS, MODULO_ENSAIO, montarEnsaio, notaDoRetorno, pedidoRetorno } from '../src/dados/ensaio';
import { conquistas, placar } from '../src/dados/jogo';
import { exportarFicha, juntarFichas, lerFicha, novaPessoa, type Pessoa } from '../src/dados/relacoes';
import { licaoRelPorId } from '../src/dados/trilhaRelacoes';

const hoje = new Date(2026, 11, 23, 12);
const dia = (d: number) => new Date(2026, 11, d, 10);

function pessoa(nome: string, tipo: Pessoa['tipo'], extra: Partial<Pessoa> = {}): Pessoa {
  return { ...novaPessoa(nome, '', 0, tipo), criadaEm: dia(1), ...extra };
}

describe('ensaio de conversa', () => {
  it('cada cena aponta para lições que existem', () => {
    for (const c of CENAS) for (const id of c.licoes) expect(licaoRelPorId.get(id), id).toBeTruthy();
  });

  it('o personagem é inventado e as instruções vão na primeira mensagem', () => {
    const m = montarEnsaio(JEITOS[0], CENAS[0], 'Teo', [{ role: 'assistant', content: 'oi' }, { role: 'user', content: 'meu cpf 123.456.789-00' }]);
    expect(m[0].role).toBe('user');
    expect(m[0].content).toContain('INVENTADO');
    expect(m[0].content).toContain('Teo');
    expect(m[2].content).not.toContain('123.456.789-00');
  });

  it('o retorno cita as lições da cena e a nota é lida', () => {
    const r = pedidoRetorno(JEITOS[1], CENAS[3], 'Lia', [{ role: 'assistant', content: 'esqueceu, né' }, { role: 'user', content: 'desculpa' }]);
    expect(r).toContain('Um pedido de desculpas que funciona');
    expect(notaDoRetorno('…\nNota: 4/5')).toBe(4);
    expect(notaDoRetorno('**Nota:** 3 / 5')).toBe(3);
    expect(notaDoRetorno('sem nota')).toBeNull();
  });

  it('ensaios dão pontos e a conquista do ator', () => {
    const e = (d: number): Escrita => ({ modulo: MODULO_ENSAIO, tipo: 'exercicio', indice: 0, texto: '{}', em: dia(d) });
    expect(placar([], [e(22)], hoje).pontos).toBe(8);
    expect(conquistas([], [e(20), e(21)], hoje).has('ator')).toBe(false);
    expect(conquistas([], [e(20), e(21), e(22)], hoje).has('ator')).toBe(true);
  });
});

describe('mapa do amor', () => {
  it('tem perguntas com ids únicos', () => {
    expect(new Set(PERGUNTAS_MAPA.map((q) => q.id)).size).toBe(PERGUNTAS_MAPA.length);
  });

  it('mede o progresso e conta pontos', () => {
    const p = pessoa('Ana', 'amor', { mapa: [
      { id: 'sonho', palpite: 'ser atriz', em: dia(20), resultado: 'acertei', conferidaEm: dia(21) },
      { id: 'medo', palpite: 'altura', em: dia(20), resultado: 'quase', conferidaEm: dia(22) },
      { id: 'relaxar', palpite: 'desenhar', em: dia(22) },
    ] });
    expect(progressoMapa(p)).toMatchObject({ respondidas: 3, conferidas: 2, taxa: 75 });
    expect(placar([p], [], hoje).pontos).toBe(2 * 3 + 8 + 5);
  });

  it('a ficha exportada leva o mapa e o círculo', () => {
    const p = pessoa('Bia', 'amizade', { circulo: 1, mapa: [{ id: 'sonho', palpite: 'viajar', em: dia(20) }] });
    const lida = lerFicha(exportarFicha(p));
    expect(lida.circulo).toBe(1);
    expect(lida.mapa![0]).toMatchObject({ id: 'sonho', palpite: 'viajar' });
    const junta = juntarFichas(pessoa('Bia', 'amizade'), lida);
    expect(junta.mapa).toHaveLength(1);
    expect(junta.circulo).toBe(1);
  });
});

describe('programas novos', () => {
  it('usa os favoritos, um por categoria, e completa com ideias gerais', () => {
    const p = pessoa('Ana', 'amor', { favoritos: [
      { id: '1', categoria: 'jogo', texto: 'RPG de mesa', em: dia(1) },
      { id: '2', categoria: 'jogo', texto: 'xadrez', em: dia(2) },
    ] });
    const l = programasNovos(p);
    expect(l).toHaveLength(4);
    expect(l[0]).toContain('xadrez');
    expect(l.filter((x) => x.includes('RPG'))).toHaveLength(0);
  });
});

describe('círculos e afastamento', () => {
  it('sugere o círculo pelo tipo e respeita a escolha', () => {
    expect(circuloDe(pessoa('Ana', 'amor'))).toBe(1);
    expect(circuloDe(pessoa('Bia', 'amizade'))).toBe(2);
    expect(circuloDe(pessoa('Caio', 'outro'))).toBe(3);
    expect(circuloDe(pessoa('Bia', 'amizade', { circulo: 4 }))).toBe(4);
  });

  it('marca quem está sem conversa além do esperado', () => {
    const perto = pessoa('Ana', 'amor', { conversas: [{ id: 'c', em: dia(20), plano: '', reflexao: '' }] });
    const longe = pessoa('Bia', 'amor', { conversas: [{ id: 'c', em: dia(5), plano: '', reflexao: '' }] });
    expect(afastamento(perto, hoje).afastando).toBe(false);
    expect(afastamento(longe, hoje)).toMatchObject({ afastando: true, dias: 18 });
  });
});

describe('marcos e ação do dia', () => {
  it('reconhece os marcos da relação', () => {
    const p = pessoa('Ana', 'amor', { conversas: [
      { id: '1', em: dia(2), plano: 'Café', reflexao: '' },
      { id: '2', em: dia(5), plano: 'Reparo depois de uma briga', reflexao: '' },
      { id: '3', em: dia(9), plano: 'Conversa longa', reflexao: '', proximidade: 5 },
    ] });
    expect(marcosRelacao(p).map((m) => m.id)).toEqual(['primeira', 'funda', 'pazes']);
  });

  it('data próxima vem antes de tudo', () => {
    const p = pessoa('Ana', 'amor', { datas: [{ id: 'd', titulo: 'Aniversário', dia: '12-25' }] });
    const a = acaoDoDia([p], [], hoje)!;
    expect(a.tipo).toBe('data');
    expect(a.texto).toContain('em 2 dias');
  });

  it('sem nada urgente, sugere algo e nunca fica vazio com a trilha por fazer', () => {
    const a = acaoDoDia([], [], hoje)!;
    expect(a.tipo).toBe('licao');
    expect(a.href).toContain('#/relacoes/licao/');
  });
});
