import { describe, expect, it } from 'vitest';
import { AJUSTES_PADRAO } from '../src/dados/db';
import { juntar, mesmosDados, type Dados } from '../src/dados/juntar';
import { novaPessoa, type Pessoa } from '../src/dados/relacoes';
import { novoEstado } from '../src/dados/srs';

const t = (n: number) => new Date(2027, 0, 1, 0, n);
const vazio = (d: Partial<Dados> = {}): Dados => ({
  cartoes: [], revisoes: [], escritas: [], enem: [], leituras: [], pessoas: [], ajustes: AJUSTES_PADRAO, marcas: {}, ...d,
});
const pessoa = (id: string, extra: Partial<Pessoa> = {}): Pessoa => ({ ...novaPessoa('Ana', '', 0), id, criadaEm: t(0), atualizadaEm: t(0), ...extra });
const nota = (id: string, texto = id) => ({ id, texto, em: t(0) });
const cartao = (id: string, min: number) => { const e = novoEstado(id, t(0)); return { ...e, card: { ...e.card, last_review: t(min), reps: min } }; };

describe('juntar os aparelhos', () => {
  it('soma revisões, textos e respostas sem repetir, mesmo com ids locais iguais', () => {
    const e = (id: number, min: number) => ({ id, modulo: 'm', tipo: 'abertura' as const, indice: 0, texto: `${min}`, em: t(min) });
    const r = juntar(vazio({ escritas: [e(1, 1), e(2, 2)] }), vazio({ escritas: [e(1, 2), e(2, 3)] }), null, t(9));
    expect(r.escritas.map((x) => x.texto).sort()).toEqual(['1', '2', '3']);
    expect(r.escritas.every((x) => !('id' in x))).toBe(true);
  });

  it('no mesmo cartão, vale a revisão mais recente', () => {
    const r = juntar(vazio({ cartoes: [cartao('a', 5), cartao('b', 1)] }), vazio({ cartoes: [cartao('a', 2), cartao('b', 3)] }), null, t(9));
    expect(r.cartoes.map((c) => c.card.reps)).toEqual([5, 3]);
  });

  it('junta anotações feitas nos dois aparelhos na mesma ficha', () => {
    const base = vazio({ pessoas: [pessoa('p', { disse: [nota('x')] })] });
    const l = vazio({ pessoas: [pessoa('p', { vinculo: 'escola', disse: [nota('x'), nota('l')], atualizadaEm: t(1) })] });
    const r = vazio({ pessoas: [pessoa('p', { cor: '#fff', disse: [nota('x'), nota('r')], atualizadaEm: t(2) })] });
    const [p] = juntar(l, r, base, t(9)).pessoas;
    expect(p.disse.map((n) => n.id).sort()).toEqual(['l', 'r', 'x']);
    expect([p.vinculo, p.cor]).toEqual(['escola', '#fff']);
  });

  it('o que foi apagado aqui some lá, e não volta', () => {
    const cheio = vazio({ pessoas: [pessoa('p', { disse: [nota('x'), nota('y')] }), pessoa('q')] });
    const r1 = juntar(vazio({ pessoas: [pessoa('p', { disse: [nota('y')], atualizadaEm: t(1) })] }), cheio, cheio, t(2));
    expect(r1.pessoas.map((p) => [p.id, p.disse.length])).toEqual([['p', 1]]);
    const outro = juntar(cheio, r1, cheio, t(3));
    expect(mesmosDados(outro, r1)).toBe(true);
  });

  it('um envio que se perdeu não apaga nada: a falta na nuvem não é uma exclusão', () => {
    const meu = vazio({ pessoas: [pessoa('p')], cartoes: [cartao('a', 1)] });
    const r = juntar(meu, vazio(), meu, t(5));
    expect([r.pessoas.length, r.cartoes.length]).toEqual([1, 1]);
  });

  it('um aparelho vazio entrando recebe tudo e não apaga nada', () => {
    const nuvem = vazio({ pessoas: [pessoa('p')], cartoes: [cartao('a', 1)], ajustes: { ...AJUSTES_PADRAO, novosPorDia: 3, escala: 1.3 } });
    const r = juntar(vazio(), nuvem, null, t(5));
    expect([r.pessoas.length, r.cartoes.length, r.ajustes.novosPorDia, r.ajustes.escala]).toEqual([1, 1, 3, 1]);
    expect(mesmosDados(r, nuvem)).toBe(true);
  });

  it('na primeira vez, a mesma pessoa com uma ficha em cada aparelho vira uma só', () => {
    const l = vazio({ pessoas: [pessoa('l', { nome: 'José', disse: [nota('1', 'gosta de pão'), nota('2', 'toca violão')] })] });
    const r = juntar(l, vazio({ pessoas: [pessoa('r', { nome: 'jose', disse: [nota('3', 'gosta de pão')] })] }), null, t(5));
    expect(r.pessoas.map((p) => [p.id, p.disse.length])).toEqual([['r', 2]]);
  });

  it('livro desmarcado e marcado de novo continua marcado', () => {
    const livro = (min: number) => vazio({ leituras: [{ id: 'v', estado: 'lendo', em: t(min) }] });
    const sem = juntar(vazio(), livro(1), livro(1), t(2));
    expect(sem.leituras).toEqual([]);
    const denovo = juntar({ ...livro(3), marcas: {} }, sem, sem, t(4));
    expect(denovo.leituras.length).toBe(1);
    expect(juntar(livro(3), denovo, denovo, t(5)).leituras.length).toBe(1);
  });
});
