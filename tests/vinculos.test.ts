import { describe, expect, it } from 'vitest';
import { GUIAS, guiaDe, tipoDe, tipoPeloVinculo } from '../src/dados/vinculos';
import { exportarFicha, juntarFichas, lerFicha, novaPessoa } from '../src/dados/relacoes';
import { comecos, contextoPessoa, limparPrivado, montarConversa, sugestoesDoRelato, type Sample } from '../src/dados/ia';

describe('tipos de vínculo', () => {
  it('cada tipo tem abordagem com fonte, livros e perguntas', () => {
    for (const g of GUIAS) {
      expect(g.abordagem.length).toBeGreaterThan(1);
      expect(g.abordagem.every((a) => a.fonte)).toBe(true);
      expect(g.livros.length).toBeGreaterThan(0);
      expect(g.perguntas.length).toBeGreaterThan(0);
    }
    expect(new Set(GUIAS.map((g) => g.id)).size).toBe(GUIAS.length);
  });

  it('adivinha o tipo pelo vínculo das fichas antigas', () => {
    expect(tipoPeloVinculo('Meu amor. Nos conhecemos na escola')).toBe('amor');
    expect(tipoPeloVinculo('Minha mãe')).toBe('pais');
    expect(tipoPeloVinculo('Irmão mais novo')).toBe('irmaos');
    expect(tipoPeloVinculo('Escola, desde 2023')).toBe('amizade');
    expect(tipoDe({ tipo: 'irmaos', vinculo: 'meu amor' })).toBe('irmaos');
    expect(guiaDe(undefined).id).toBe('amizade');
  });

  it('a ficha leva e traz o tipo, e juntar mantém o tipo atual', () => {
    const p = novaPessoa('Mãe', '', 0, 'pais');
    const lida = lerFicha(exportarFicha(p));
    expect(lida.tipo).toBe('pais');
    const invalida = lerFicha(JSON.stringify({ app: 'centro-de-estudos-do-rascunho', tipo: 'ficha', pessoa: { nome: 'X', tipo: 'chefe' } }));
    expect(invalida.tipo).toBeUndefined();
    expect(juntarFichas({ ...p, tipo: 'familia' }, lida).tipo).toBe('familia');
  });
});

describe('conselheiro com IA', () => {
  const p = { ...novaPessoa('Ana', 'Meu amor', 0), acho: [{ id: '1', texto: 'É tímida', em: new Date() }] };

  it('tira números de documento, telefone e e-mail', () => {
    const t = limparPrivado('cpf 123.456.789-09, tel (11) 98765-4321, mail a@b.com');
    expect(t).not.toMatch(/\d{3}\.\d{3}/);
    expect(t).not.toMatch(/98765/);
    expect(t).not.toMatch(/a@b/);
  });

  it('manda a ficha com suposições separadas e a abordagem do tipo', () => {
    const c = contextoPessoa(p);
    expect(c).toMatch(/Suposições[\s\S]*É tímida/);
    const conv = montarConversa(p, [{ role: 'user', content: 'Oi' }, { role: 'assistant', content: 'Olá' }, { role: 'user', content: 'E agora?' }]);
    expect(conv[0].content).toMatch(/Amor/);
    expect(conv[0].content).toMatch(/Gottman/);
    expect(conv.at(-1)).toEqual({ role: 'user', content: 'E agora?' });
    expect(comecos(p)[0]).toMatch(/Ana/);
  });

  it('aceita só sugestões válidas da IA', async () => {
    const falsa = Object.assign(async () => ({ text: '' }), {
      json: async () => ({ itens: [
        { destino: 'favorito', texto: 'Gosta de morango', categoria: 'comida' },
        { destino: 'favorito', texto: 'Gosta de lilás', categoria: 'inventada' },
        { destino: 'hackear', texto: 'x' },
        { destino: 'evitar', texto: '' },
      ] }),
    }) as unknown as Sample;
    const s = await sugestoesDoRelato(falsa, p, 'relato');
    expect(s).toEqual([
      { destino: 'favorito', texto: 'Gosta de morango', categoria: 'comida' },
      { destino: 'favorito', texto: 'Gosta de lilás', categoria: 'outro' },
    ]);
  });
});
