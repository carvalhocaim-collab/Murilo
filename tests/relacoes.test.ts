import { describe, expect, it } from 'vitest';
import { diasAte, exportarFicha, iniciais, juntarFichas, lerFicha, novaPessoa, novoId, perguntasParaLembrar, progressoPlano, hojeNasRelacoes, ideias, CARTOES_RELACOES, textoMissao, FASES, resumoPessoa, sugestoes } from '../src/dados/relacoes';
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

  it('lê uma ficha escrita à mão, com notas em texto simples', () => {
    const texto = JSON.stringify({
      app: 'centro-de-estudos-do-rascunho', tipo: 'ficha',
      pessoa: {
        nome: 'Bia', vinculo: 'escola',
        disse: ['gosta de teatro', ''], acho: [{ texto: 'talvez goste de quebra-cabeça' }],
        favoritos: [{ categoria: 'filme', texto: 'Up' }, { categoria: 'inventada', texto: 'algo' }],
        datas: [{ titulo: 'Aniversário', dia: '03-10' }, { titulo: 'ruim', dia: '3/10' }],
      },
    });
    const p = lerFicha(texto, hoje);
    expect(p.nome).toBe('Bia');
    expect(p.disse.map((n) => n.texto)).toEqual(['gosta de teatro']);
    expect(p.acho[0].texto).toBe('talvez goste de quebra-cabeça');
    expect(p.favoritos.map((f) => f.categoria)).toEqual(['filme', 'outro']);
    expect(p.datas).toHaveLength(1);
    expect(() => lerFicha('{"app":"outro"}')).toThrow('ficha');
  });

  it('exporta e lê de volta a mesma ficha', () => {
    const p = novaPessoa('Caio', 'bairro', 1);
    p.disse.push({ id: novoId(), texto: 'joga xadrez', em: hoje });
    const volta = lerFicha(exportarFicha(p), hoje);
    expect(volta.disse[0].texto).toBe('joga xadrez');
    expect(volta.disse[0].em).toBeInstanceOf(Date);
    expect(volta.id).not.toBe(p.id);
  });

  it('junta fichas sem repetir anotações', () => {
    const a = novaPessoa('Dani', '', 0);
    a.disse.push({ id: novoId(), texto: 'Ama pizza', em: hoje });
    const b = novaPessoa('Dani', 'curso', 0);
    b.disse.push({ id: novoId(), texto: 'ama pizza', em: hoje }, { id: novoId(), texto: 'desenha', em: hoje });
    const j = juntarFichas(a, b);
    expect(j.id).toBe(a.id);
    expect(j.vinculo).toBe('curso');
    expect(j.disse.map((n) => n.texto)).toEqual(['Ama pizza', 'desenha']);
  });

  it('pergunta primeiro pelo que falta na ficha', () => {
    const p = novaPessoa('Eva', '', 0);
    expect(perguntasParaLembrar(p)[0]).toContain('aniversário');
    p.datas.push({ id: novoId(), titulo: 'Aniversário', dia: '05-05' });
    expect(perguntasParaLembrar(p).some((q) => q.includes('aniversário'))).toBe(false);
  });

  it('acompanha o plano de aproximação e personaliza as missões', () => {
    const p = novaPessoa('Gabi', '', 0);
    p.favoritos.push({ id: novoId(), categoria: 'filme', texto: 'Up (favorito)', em: hoje });
    const m = FASES[0].missoes[0];
    expect(textoMissao(m, p)).toContain('Up');
    expect(textoMissao(m, p)).not.toContain('{');
    expect(progressoPlano(p).atual.id).toBe('reconectar');
    p.missoes = FASES[0].missoes.map((x) => ({ id: x.id, em: hoje }));
    const prog = progressoPlano(p);
    expect(prog.feitas).toBe(3);
    expect(prog.atual.id).toBe('escutar');
  });

  it('monta o cartão de hoje com data, missão e contato', () => {
    const a = novaPessoa('Ana', '', 0);
    a.datas.push({ id: novoId(), titulo: 'Aniversário', dia: '12-22' });
    a.conversas.push({ id: novoId(), em: new Date(2026, 10, 1), plano: 'oi', reflexao: '' });
    const itens = hojeNasRelacoes([a], hoje);
    expect(itens.map((i) => i.tipo)).toEqual(['data', 'missao', 'contato']);
    expect(itens[0].texto).toBe('Aniversário de Ana em 3 dias');
    expect(hojeNasRelacoes([], hoje)).toEqual([]);
  });

  it('sugere presentes e programas a partir dos favoritos', () => {
    const p = novaPessoa('Bia', '', 0);
    p.favoritos.push({ id: novoId(), categoria: 'jogo', texto: 'RPG', em: hoje }, { id: novoId(), categoria: 'outro', texto: 'Cor favorita: lilás', em: hoje });
    const l = ideias(p);
    expect(l.some((i) => i.texto.includes('RPG') && i.tipo === 'programa' && i.preco === 0)).toBe(true);
    expect(l.some((i) => i.texto.includes('lilás'))).toBe(true);
    expect(l.some((i) => i.texto.includes('Bia'))).toBe(true);
  });

  it('cartões de relações têm ids únicos e entram nas revisões', async () => {
    const ids = CARTOES_RELACOES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const { cartaoPorId, ehCartaoDaTrilha } = await import('../src/conteudo');
    expect(cartaoPorId.get('r.voz')?.modulo).toBe('relacoes');
    expect(ehCartaoDaTrilha('r.voz')).toBe(false);
  });
});
