import { describe, expect, it } from 'vitest';
import { aulaPorId, aulas, marcos, paisPorId, temaBrasilPorId } from '../src/conteudo';
import { sistemaGuiada } from '../src/dados/aulaGuiada';
import { descreverContexto } from '../src/dados/coruja';

const recentes = aulas.filter((a) => a.conferido);

describe('História do Brasil de 1995 até hoje', () => {
  it('cobre o período inteiro, em ordem, na matéria de História', () => {
    expect(recentes.map((a) => a.id)).toEqual([
      'brasil-1995-2002', 'brasil-2003-2010', 'brasil-2011-2016', 'brasil-2016-2018',
      'brasil-2019-2022', 'brasil-2023-2026', 'brasil-eleicoes-2026', 'brasil-mudancas',
    ]);
    for (const a of recentes) expect(a.area).toBe('historia');
  });

  it('cada fato tem fonte com link', () => {
    for (const a of recentes) {
      const urls = new Map(a.fontes!.map((f) => [f.id, f.url]));
      expect(a.linha!.length, a.id).toBeGreaterThanOrEqual(5);
      for (const f of a.linha!) for (const id of f.fontes) expect(urls.get(id), `${a.id}: ${f.titulo}`).toMatch(/^https:\/\//);
    }
  });

  it('cada pergunta em disputa mostra pelo menos duas leituras, e o que pesa contra cada uma', () => {
    for (const a of recentes) {
      expect(a.leituras!.length, a.id).toBeGreaterThan(0);
      for (const l of a.leituras!) {
        expect(l.itens.length, l.pergunta).toBeGreaterThanOrEqual(2);
        for (const x of l.itens) expect(x.limite, x.nome).toBeTruthy();
      }
    }
  });

  it('os links para Brasil hoje e para outras aulas existem', () => {
    for (const { rota } of recentes.flatMap((a) => a.ver ?? [])) {
      expect(rota).toMatch(/^#\/(brasil|direitos|politica|aula)/);
      const [, tela, id] = rota.split('/');
      if (tela === 'brasil' && id) expect(temaBrasilPorId.has(id), rota).toBe(true);
      if (tela === 'aula') expect(aulaPorId.has(id), rota).toBe(true);
    }
  });

  it('a página do Brasil e os momentos levam às aulas', () => {
    for (const a of recentes) expect(paisPorId.get('brasil')!.aulas).toContain(a.id);
    expect(marcos.find((m) => m.id === 'his-eleicao-2026')!.aulas).toContain('brasil-eleicoes-2026');
  });

  it('a Coruja recebe os fatos, as leituras e a regra de não tomar partido', () => {
    for (const a of recentes) {
      const texto = descreverContexto('aula', a.id)!.texto;
      expect(texto).toContain(a.linha![0].titulo);
      expect(texto).toContain(a.leituras![0].itens[0].nome);
      expect(texto).toContain('não tome partido nem diga em quem votar');
    }
    for (const a of recentes) expect(sistemaGuiada(a), a.id).toContain('não tome partido');
    expect(descreverContexto('aula', 'era-vargas')!.texto).not.toContain('não tome partido');
  });
});
