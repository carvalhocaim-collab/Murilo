import { describe, expect, it } from 'vitest';
import { aulas } from '../src/conteudo';
import {
  cartoesDeRevisao,
  degrauPara,
  extrairAvaliacao,
  instrucaoAvaliar,
  instrucaoExplicar,
  paraRevisar,
  passoNovo,
  registrarAvaliacao,
  semEtiquetaParcial,
  sistemaGuiada,
} from '../src/dados/aulaGuiada';
import { novoEstado, Rating, responder, type Estados } from '../src/dados/srs';

const filosofia = aulas.filter((a) => a.area === 'filosofia');
const kant = aulas.find((a) => a.id === 'kant')!;

describe('conteúdo da aula guiada', () => {
  const guiadas = aulas.filter((a) => a.guiada);

  it('há aula guiada nas sete matérias', () => {
    const porArea = (area: string) => guiadas.filter((a) => a.area === area).length;
    // Mínimos, e não totais: uma aula nova pode entrar antes do seu roteiro guiado.
    const minimos = { filosofia: 15, historia: 13, sociologia: 12, politica: 13, economia: 11, ciencias: 12, psicologia: 15 };
    for (const [area, n] of Object.entries(minimos)) expect(porArea(area), area).toBeGreaterThanOrEqual(n);
  });

  it('cada roteiro percorre todos os conceitos da própria aula, na ordem', () => {
    for (const a of guiadas) {
      expect(a.guiada!.passos.map((p) => p.conceito), a.id).toEqual(a.conceitos.map((c) => c.nome));
      const nomes = new Set(a.conceitos.map((c) => c.nome));
      for (const p of a.guiada!.passos) {
        expect(nomes.has(p.conceito), `${a.id}: ${p.conceito}`).toBe(true);
        expect(p.esperadas.length).toBeGreaterThanOrEqual(2);
        expect(p.erros.length).toBeGreaterThanOrEqual(1);
        expect(p.pergunta.toLowerCase(), `${a.id}: a palavra-chave entrega a resposta`).not.toContain(p.palavra.toLowerCase());
      }
    }
  });
});

describe('ajuda em degraus', () => {
  it('sobe de pedir mais até a resposta e para nela', () => {
    expect([0, 1, 2, 3, 7].map(degrauPara)).toEqual(['pedir_mais', 'dica', 'palavra', 'resposta', 'resposta']);
  });

  it('acertar de primeira conta como sozinho', () => {
    const r = registrarAvaliacao(passoNovo(kant.guiada!.passos[0]), 'completa');
    expect(r).toMatchObject({ concluido: true, ajuda: null, falhas: 0 });
    expect(paraRevisar([r])).toEqual([]);
  });

  it('guarda a maior ajuda usada e termina quando a resposta é dada', () => {
    let r = passoNovo(kant.guiada!.passos[0]);
    r = registrarAvaliacao(r, 'parcial');
    expect(r).toMatchObject({ ajuda: 'pedir_mais', concluido: false });
    r = registrarAvaliacao(r, 'errada');
    expect(r).toMatchObject({ ajuda: 'dica', errou: true, concluido: false });
    r = registrarAvaliacao(r, 'parcial');
    r = registrarAvaliacao(r, 'parcial');
    expect(r).toMatchObject({ ajuda: 'resposta', falhas: 4, concluido: true });
    expect(registrarAvaliacao(r, 'parcial')).toBe(r);
    expect(paraRevisar([r]).length).toBe(1);
  });

  it('só oferece a palavra-chave no terceiro degrau', () => {
    const p = kant.guiada!.passos[2];
    expect(instrucaoAvaliar(kant, 2, 0, 'x')).not.toContain(p.palavra);
    expect(instrucaoAvaliar(kant, 2, 2, 'x')).toContain(p.palavra);
    expect(instrucaoAvaliar(kant, 2, 3, 'x')).toContain('resposta completa');
  });

  it('a explicação termina com a pergunta do passo e não pede avaliação', () => {
    const t = instrucaoExplicar(kant, 1);
    expect(t).toContain(kant.guiada!.passos[1].pergunta);
    expect(t).toContain('Não use a etiqueta');
  });
});

describe('etiqueta de avaliação', () => {
  it('lê a última etiqueta e a tira do texto', () => {
    const r = extrairAvaliacao('Boa! Faltou a dignidade.\n\n[[avaliação: parcial]]');
    expect(r).toEqual({ texto: 'Boa! Faltou a dignidade.', avaliacao: 'parcial' });
    expect(extrairAvaliacao('Certo. [[Avaliacao: COMPLETA]]').avaliacao).toBe('completa');
    expect(extrairAvaliacao('Sem etiqueta').avaliacao).toBeNull();
  });

  it('esconde a etiqueta enquanto ela ainda está chegando', () => {
    expect(semEtiquetaParcial('Muito bem.\n[[avalia')).toBe('Muito bem.');
  });
});

describe('revisão de aulas anteriores', () => {
  it('pega só cartões já vistos de aulas anteriores da mesma área, os mais atrasados primeiro', () => {
    const lista = filosofia;
    const i = lista.indexOf(kant);
    const anteriores = lista.slice(0, i).flatMap((a) => a.cartoes);
    const depois = lista.slice(i + 1).flatMap((a) => a.cartoes);
    const e: Estados = new Map();
    const dia = (n: number) => new Date(2027, 0, 1 + n);
    e.set(anteriores[0].id, responder(novoEstado(anteriores[0].id, dia(0)), Rating.Good, dia(0), 0.9));
    e.set(anteriores[1].id, responder(novoEstado(anteriores[1].id, dia(0)), Rating.Again, dia(0), 0.9));
    e.set(depois[0].id, novoEstado(depois[0].id, dia(0)));
    const r = cartoesDeRevisao(kant, aulas, e);
    expect(r.map((c) => c.id)).toEqual([anteriores[1].id, anteriores[0].id]);
    expect(cartoesDeRevisao(filosofia[0], aulas, e)).toEqual([]);
  });
});

describe('papel da Coruja', () => {
  it('leva o conteúdo da aula e as regras de não entregar a resposta', () => {
    const s = sistemaGuiada(kant);
    expect(s).toContain('Nunca dê a resposta');
    expect(s).toContain('[[avaliação: completa]]');
    for (const p of kant.guiada!.passos) expect(s).toContain(p.pergunta);
  });

  it('avisa quando a ideia tem evidência fraca ou é mito', () => {
    const s = sistemaGuiada(aulas.find((a) => a.id === 'baumeister')!);
    expect(s).toContain('Quanto se sustenta hoje: ');
    expect(sistemaGuiada(kant)).not.toContain('Quanto se sustenta hoje: ');
  });
});
