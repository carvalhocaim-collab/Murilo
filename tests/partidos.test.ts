import { describe, expect, it } from 'vitest';
import { cartaoPorId, dadosDosPartidos as d, direitoDoCartao, ehCartaoDaTrilha, temaDireitoPorId } from '../src/conteudo';
import { descreverContexto } from '../src/dados/coruja';
import { materiaDaEscrita, materiaDoCartao } from '../src/dados/materias';
import { coincidencias, ladoDoPartido, milhoes, SITUACOES, totalDoado } from '../src/dados/partidos';
import { buscarNoApp } from '../src/dados/superCoruja';

const votacao = (id: string) => d.votacoes.find((v) => v.id === id)!;

describe('Os partidos', () => {
  it('trata todos com o mesmo molde: o que diz, votos, casos e uma pergunta para cobrar', () => {
    for (const p of d.partidos) {
      for (const x of [p.origem, p.diz, p.cobrar]) {
        expect(x.texto.length).toBeGreaterThan(20);
        expect(x.fontes.length).toBeGreaterThan(0);
      }
      for (const c of p.casos) expect(SITUACOES[c.status]).toBeTruthy();
      expect(d.votacoes.some((v) => v.votos[p.id])).toBe(true);
    }
    for (const f of d.fontes) expect(f.url).toMatch(/^https:\/\//);
  });

  it('segue o tamanho da bancada, e não uma avaliação', () => {
    const tamanhos = d.partidos.map((p) => p.deputados);
    expect(tamanhos).toEqual([...tamanhos].sort((a, b) => b - a));
    expect(coincidencias({}).map((x) => x.partido.id)).toEqual(d.partidos.map((p) => p.id));
  });

  it('o voto às cegas compara com a maioria e ignora empate, ausência e “não sei”', () => {
    expect(ladoDoPartido(votacao('blindagem'), 'pv')).toBeNull();
    expect(ladoDoPartido(votacao('blindagem'), 'missao')).toBeNull();
    expect(ladoDoPartido(votacao('blindagem'), 'pt')).toBe('nao');
    const de = (r: Parameters<typeof coincidencias>[0], id: string) => {
      const { iguais, total } = coincidencias(r).find((x) => x.partido.id === id)!;
      return [iguais, total];
    };
    const r = { arcabouco: 'nao', blindagem: 'nao' } as const;
    expect(de(r, 'psol')).toEqual([2, 2]);
    expect(de(r, 'novo')).toEqual([2, 2]);
    expect(de(r, 'pt')).toEqual([1, 2]);
    expect(de(r, 'pv')).toEqual([0, 1]);
    expect(de(r, 'missao')).toEqual([0, 0]);
  });

  it('o Senado usa o texto da Câmara quando a proposta é a mesma, com o seu próprio placar', () => {
    const v = d.votacoesSenado.find((x) => x.id === 'senado-dosimetria')!;
    expect(v.oque).toBe(votacao('dosimetria').oque);
    expect(v.total).toEqual([48, 25]);
    expect(new Set(d.votacoesSenado.map((x) => x.id)).size).toBe(10);
    // A escala 6x1 foi aprovada no Senado: "O Senado aprovou" não cabe como o que veio depois.
    expect(d.votacoesSenado.find((x) => x.id === 'senado-escala-6x1')?.depois).toBeUndefined();
  });

  it('mostra as doações de todos os partidos, com nome só a partir de R$ 100 mil', () => {
    for (const p of [...d.partidos, ...d.semDeputado]) {
      const x = d.doacoes.porPartido[p.id];
      expect(totalDoado(p.id)).toBeCloseTo(x.partido + x.candidatos);
      for (const m of x.maiores) expect(m.valor).toBeGreaterThanOrEqual(0.1);
    }
    expect(milhoes(0.019)).toBe('R$ 19 mil');
    expect(milhoes(1.2)).toBe('R$ 1,2 milhão');
    expect(milhoes(81.66)).toBe('R$ 81,7 milhões');
  });

  it('os cartões e a escrita contam em Política, sem erguer o templo', () => {
    expect(temaDireitoPorId.has('partidos')).toBe(false);
    for (const c of d.cartoes) {
      expect(cartaoPorId.get(c.id)).toBe(c);
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
      expect(materiaDoCartao(c.id)).toBe('politica');
      expect(direitoDoCartao(c)).toBe('Os partidos');
    }
    expect(materiaDaEscrita({ modulo: 'direito:partidos', tipo: 'exercicio', indice: 0, texto: 'x', em: new Date() })).toBe('politica');
  });

  it('a Coruja recebe o partido certo e a regra de não tomar partido', () => {
    const pt = descreverContexto('direito', 'partidos.pt');
    expect(pt?.titulo).toBe('Partido: PT');
    expect(pt?.texto).toContain('Não diga em quem votar');
    expect(descreverContexto('direito', 'partidos')?.texto).toContain('mesma régua');
    expect(descreverContexto('direito', 'partidos.nada')).toBeNull();
  });

  it('a busca acha a área e o partido pela sigla', () => {
    expect(buscarNoApp('partidos').some((x) => x.rota === '#/politica/partidos')).toBe(true);
    expect(buscarNoApp('PT').some((x) => x.rota === '#/politica/partidos/pt')).toBe(true);
    expect(buscarNoApp('psol').some((x) => x.rota === '#/politica/partidos/psol')).toBe(true);
  });
});
