import { describe, expect, it } from 'vitest';
import {
  avaliarEscuta, cenasEscuta, checarCavaleiros, diasDeGratidao, falaSuave, mensagemDeGratidao, montarLimite, revisaoDoMes,
} from '../src/dados/cuidado';
import { extrairJson } from '../src/dados/ia';
import { exportarFicha, juntarFichas, lerFicha, novaPessoa, novoId } from '../src/dados/relacoes';

const hoje = new Date(2026, 11, 21);

describe('conflito e reparo', () => {
  it('acha os quatro cavaleiros', () => {
    const ids = checarCavaleiros('Você sempre faz isso, que ridículo. Não fui eu. Esquece.').map((c) => c.id);
    expect(ids).toEqual(['critica', 'desprezo', 'defensiva', 'muro']);
    expect(checarCavaleiros('Quando você não respondeu, fiquei preocupado.')).toEqual([]);
  });
  it('monta uma fala suave', () => {
    expect(falaSuave('você não respondeu ontem', 'preocupado', 'me avisar quando for demorar'))
      .toBe('Quando você não respondeu ontem, eu me senti preocupado. Você pode me avisar quando for demorar?');
    expect(falaSuave('', 'triste', '')).toBe('');
  });
});

describe('escuta ativa', () => {
  it('valoriza refletir e perguntar, e aponta conselho e "eu também"', () => {
    const boa = avaliarEscuta('Nossa, deve ter sido muito chato. O que foi pior pra você?');
    expect(boa.every((r) => r.ok)).toBe(true);
    const ruim = avaliarEscuta('Relaxa, pelo menos acabou. Eu também já passei por isso, você deveria esquecer.');
    expect(ruim.filter((r) => !r.ok).length).toBeGreaterThanOrEqual(4);
  });
  it('tem cenas próprias para cada tipo', () => {
    expect(cenasEscuta('irmaos')[0]).not.toBe(cenasEscuta('amor')[0]);
  });
});

describe('gratidão, limites e revisão', () => {
  const p = novaPessoa('Ana Souza', '', 0, 'amizade');
  it('conta dias de gratidão e cria a mensagem', () => {
    const n = (d: number, texto = 'me ajudar no trabalho') => ({ id: novoId(), texto, em: new Date(2026, 11, d) });
    const q = { ...p, gratidao: [n(20), n(20), n(18), { id: 'v', texto: 'antiga', em: new Date(2026, 10, 1) }] };
    expect(diasDeGratidao(q, hoje)).toBe(2);
    expect(mensagemDeGratidao(q, n(20))).toBe('Ana, lembrei de uma coisa e queria te dizer: obrigado por me ajudar no trabalho. Isso fez diferença pra mim.');
  });
  it('monta um limite em partes', () => {
    expect(montarLimite({ situacao: 'me chamam de apelido', sentimento: 'envergonhado', necessidade: 'respeito', pedido: 'me chama pelo nome', seNao: 'vou sair da conversa' }))
      .toBe('Quando me chamam de apelido, eu fico envergonhado, porque eu preciso de respeito. Eu te peço: me chama pelo nome. Se isso acontecer de novo, eu vou sair da conversa.');
  });
  it('gratidão e limites vão e voltam na ficha', () => {
    const q = { ...p, gratidao: [{ id: '1', texto: 'x', em: hoje }], limites: [{ id: '2', texto: 'y', em: hoje }] };
    const lida = lerFicha(exportarFicha(q));
    expect(lida.gratidao?.[0].texto).toBe('x');
    expect(juntarFichas(p, lida).limites?.[0].texto).toBe('y');
  });
  it('compara o mês com o anterior e aponta quem pede atenção', () => {
    const conv = (m: number, d: number, prox: number, plano = '') => ({ id: novoId(), em: new Date(2026, m, d), plano, reflexao: '', proximidade: prox });
    const a = { ...p, id: 'a', conversas: [conv(10, 5, 4), conv(11, 3, 3), conv(11, 10, 3, 'Reparo depois de uma briga')] };
    const b = { ...novaPessoa('Bia', '', 1), id: 'b', conversas: [conv(9, 1, 5)], datas: [{ id: 'd', titulo: 'Aniversário', dia: '01-10' }] };
    const r = revisaoDoMes([a, b], hoje);
    expect(r.totais).toMatchObject({ conversas: 2, conversasAntes: 1, reparos: 1 });
    expect(r.caiu.map((x) => x.id)).toEqual(['a']);
    expect(r.atencao.map((x) => x.id)).toEqual(['b']);
    expect(r.datasProximoMes.map((x) => x.p.id)).toEqual(['b']);
  });
});

describe('IA', () => {
  it('extrai JSON de um texto com coisas em volta', () => {
    expect(extrairJson('Aqui está:\n```json\n{"itens":[1]}\n```')).toEqual({ itens: [1] });
    expect(extrairJson('sem json')).toBeNull();
  });
});
