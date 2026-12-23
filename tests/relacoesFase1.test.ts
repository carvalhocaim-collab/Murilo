import { describe, expect, it } from 'vitest';
import { cartaoPorId, ehCartaoDaTrilha } from '../src/conteudo';
import type { Escrita } from '../src/dados/db';
import { conquistas, inicioSemana, licoesFeitas, placar, precisao } from '../src/dados/jogo';
import { exportarFicha, juntarFichas, lerFicha, novaPessoa, type Pessoa } from '../src/dados/relacoes';
import { ITENS_RETRATO, compararComigo, faixa, lerRetrato, novoRetrato } from '../src/dados/retrato';
import { CARTOES_TRILHA_REL, LICOES_REL, MODULO_TRILHA_REL, indiceLicao, proximaLicao } from '../src/dados/trilhaRelacoes';

const hoje = new Date(2026, 11, 23, 12); // quarta-feira

function feito(id: string, em: Date, acertou = true): Escrita {
  return { modulo: MODULO_TRILHA_REL, tipo: 'exercicio', indice: indiceLicao(id), texto: JSON.stringify({ acertou, em: em.toISOString() }), em };
}

describe('retrato da pessoa', () => {
  it('tem 15 frases, 3 por traço, com itens invertidos', () => {
    expect(ITENS_RETRATO).toHaveLength(15);
    for (const t of ['E', 'A', 'C', 'S', 'O']) expect(ITENS_RETRATO.filter((i) => i.traco === t)).toHaveLength(3);
    expect(ITENS_RETRATO.some((i) => i.sinal === -1)).toBe(true);
  });

  it('inverte os itens negativos e ignora os sem resposta', () => {
    const r = novoRetrato();
    // Extroversão: concordar muito com "costuma ficar quieta" (invertido) puxa para baixo.
    ITENS_RETRATO.forEach((it, i) => { if (it.traco === 'E') r.respostas[i] = it.sinal === 1 ? 1 : 5; });
    const e = lerRetrato(r).find((l) => l.traco === 'E')!;
    expect(e.media).toBe(1);
    expect(e.respondidos).toBe(3);
    expect(faixa(e.media!)).toBe('baixa');
    const a = lerRetrato(r).find((l) => l.traco === 'A')!;
    expect(a.media).toBeNull();
    expect(a.confianca).toBe('baixa');
  });

  it('dá mais confiança a traços visíveis e com pistas', () => {
    const r = novoRetrato();
    r.respostas = r.respostas.map(() => 4);
    const l = lerRetrato(r);
    expect(l.find((x) => x.traco === 'E')!.confianca).toBe('media'); // 2 + 1
    expect(l.find((x) => x.traco === 'S')!.confianca).toBe('baixa'); // 0 + 1
    r.pistas = { S: ['chorou no filme', 'fica ansiosa antes de prova'], E: ['puxa conversa'] };
    const l2 = lerRetrato(r);
    expect(l2.find((x) => x.traco === 'S')!.confianca).toBe('media');
    expect(l2.find((x) => x.traco === 'E')!.confianca).toBe('alta');
  });

  it('compara com o seu resultado de Me conhecer', () => {
    const r = novoRetrato();
    ITENS_RETRATO.forEach((it, i) => { r.respostas[i] = it.traco === 'E' ? (it.sinal === 1 ? 5 : 1) : 3; });
    const c = compararComigo(lerRetrato(r), { E: 1.5, A: 3.2, C: 3, S: 3, O: 4.5 })!;
    expect(c.diferentes.map((d) => d.traco)).toEqual(['E', 'O']);
    expect(c.parecidos).toEqual(['A', 'C', 'S']);
    expect(compararComigo(lerRetrato(r), null)).toBeNull();
  });

  it('a ficha exportada guarda e junta retrato e previsões', () => {
    const p = novaPessoa('Ana', 'amiga', 0, 'amizade');
    const r = novoRetrato();
    r.respostas[0] = 9; r.respostas[1] = 4;
    p.retrato = r;
    p.previsoes = [{ id: 'v1', pergunta: 'Melhor parte da semana?', previsao: 'o show', em: new Date(2026, 11, 20), resultado: 'acertei', conferidaEm: new Date(2026, 11, 21) }];
    const lida = lerFicha(exportarFicha(p))!;
    expect(lida.retrato!.respostas[0]).toBe(0);
    expect(lida.retrato!.respostas[1]).toBe(4);
    expect(lida.previsoes![0].resultado).toBe('acertei');
    const outra = { ...novaPessoa('Ana', 'amiga', 0, 'amizade'), previsoes: [{ id: 'v2', pergunta: 'x', previsao: 'y', em: new Date() }] };
    const junta = juntarFichas(lida, outra);
    expect(junta.previsoes!.map((v) => v.pergunta).sort()).toEqual(['Melhor parte da semana?', 'x']);
    expect(junta.retrato!.respostas[1]).toBe(4);
  });
});

describe('trilha de Relações', () => {
  it('tem 24 lições, 6 por trecho, com ids únicos e respostas válidas', () => {
    expect(LICOES_REL).toHaveLength(24);
    expect(new Set(LICOES_REL.map((l) => l.id)).size).toBe(24);
    for (const t of ['ler', 'falar', 'cuidar', 'consertar']) expect(LICOES_REL.filter((l) => l.trecho === t)).toHaveLength(6);
    // As lições da Fase 1 continuam nos mesmos índices (o progresso salvo usa o índice).
    expect(indiceLicao('ler-perguntar')).toBe(0);
    expect(indiceLicao('falar-abrir')).toBe(11);
    for (const l of LICOES_REL) {
      expect(l.pergunta.opcoes).toHaveLength(3);
      expect(l.pergunta.certa).toBeGreaterThanOrEqual(0);
      expect(l.pergunta.certa).toBeLessThan(3);
      expect(l.fonte.length).toBeGreaterThan(5);
    }
  });

  it('os cartões entram nas revisões, fora da trilha do Templo', () => {
    for (const c of CARTOES_TRILHA_REL) {
      expect(cartaoPorId.get(c.id)).toBeTruthy();
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
    }
  });

  it('libera a próxima lição na ordem', () => {
    expect(proximaLicao(new Set())!.id).toBe(LICOES_REL[0].id);
    expect(proximaLicao(new Set([LICOES_REL[0].id]))!.id).toBe(LICOES_REL[1].id);
    expect(proximaLicao(new Set(LICOES_REL.map((l) => l.id)))).toBeNull();
  });
});

describe('pontos, meta e conquistas', () => {
  it('a semana começa na segunda', () => {
    expect(inicioSemana(hoje)).toEqual(new Date(2026, 11, 21));
    expect(inicioSemana(new Date(2026, 11, 27))).toEqual(new Date(2026, 11, 21));
  });

  it('conta só a primeira vez de cada lição e soma os pontos', () => {
    const l0 = LICOES_REL[0].id;
    const esc = [feito(l0, new Date(2026, 11, 21)), feito(l0, new Date(2026, 11, 22), false), feito(LICOES_REL[1].id, new Date(2026, 11, 22), false)];
    expect(licoesFeitas(esc).size).toBe(2);
    const pl = placar([], esc, hoje);
    expect(pl.pontos).toBe(25);
    expect(pl.semana).toBe(2);
    expect(pl.metaFeita).toBe(false);
  });

  it('previsão conferida conta como um cuidado só', () => {
    const p: Pessoa = {
      ...novaPessoa('Bia', 'irmã', 1, 'irmaos'),
      previsoes: [{ id: 'a', pergunta: 'p', previsao: 'q', em: new Date(2026, 11, 21), resultado: 'acertei', conferidaEm: new Date(2026, 11, 22) }],
      gratidao: [{ id: 'g', texto: 'me ajudou', em: new Date(2026, 11, 22) }],
    } as Pessoa;
    const pl = placar([p], [feito(LICOES_REL[0].id, new Date(2026, 11, 23, 9))], hoje);
    expect(pl.pontos).toBe(2 + 8 + 3 + 15);
    expect(pl.semana).toBe(3);
    expect(pl.metaFeita).toBe(true);
    const c = conquistas([p], [feito(LICOES_REL[0].id, new Date(2026, 11, 23, 9))], hoje);
    expect(c.has('arche')).toBe(true);
    expect(c.has('semana')).toBe(true);
    expect(c.has('leitor')).toBe(false);
  });

  it('dá a conquista do trecho Ler quando ele termina', () => {
    const esc = LICOES_REL.filter((l) => l.trecho === 'ler').map((l, i) => feito(l.id, new Date(2026, 10, 1 + i)));
    const c = conquistas([], esc, hoje);
    expect(c.has('leitor')).toBe(true);
    expect(c.has('orador')).toBe(false);
  });

  it('mede a precisão das previsões (quase vale meio)', () => {
    const p = { ...novaPessoa('Ana', '', 0), previsoes: [
      { id: '1', pergunta: '', previsao: '', em: new Date(), resultado: 'acertei' as const },
      { id: '2', pergunta: '', previsao: '', em: new Date(), resultado: 'quase' as const },
      { id: '3', pergunta: '', previsao: '', em: new Date(), resultado: 'errei' as const },
      { id: '4', pergunta: '', previsao: '', em: new Date() },
    ] };
    expect(precisao(p)).toEqual({ conferidas: 3, taxa: 50 });
    expect(precisao(novaPessoa('Bia', '', 0)).taxa).toBeNull();
  });
});
