import { describe, expect, it } from 'vitest';
import { lerMelhoria, lerRascunho, pedidoMelhorar } from '../src/dados/melhorar';
import { novaPessoa, type Pessoa } from '../src/dados/relacoes';

const pessoa = (extra: Partial<Pessoa> = {}): Pessoa => ({ ...novaPessoa('Bia Lima', 'escola', 0, 'amizade'), ...extra });
const agora = new Date();

describe('leitura do rascunho no aparelho', () => {
  it('avisa quando é só o nome ou quando cobra resposta', () => {
    expect(lerRascunho('BIAAA', pessoa()).some((a) => /nome e o assunto/.test(a.texto))).toBe(true);
    expect(lerRascunho('por que você não respondeu??????', pessoa()).some((a) => /Cobrança/.test(a.texto))).toBe(true);
    expect(lerRascunho('você nunca liga pra mim', pessoa()).some((a) => /sempre/.test(a.texto))).toBe(true);
  });
  it('elogia pergunta e quando cita algo que a pessoa gosta', () => {
    const p = pessoa({ favoritos: [{ id: 'f', categoria: 'jogo', texto: 'Minecraft', em: agora }] });
    const a = lerRascunho('bora jogar minecraft hoje?', p);
    expect(a.filter((x) => x.tipo === 'bom')).toHaveLength(2);
  });
  it('sugere pergunta quando ela contou muito e a resposta não pergunta nada', () => {
    const a = lerRascunho('nossa kkkk', pessoa(), 'hoje a professora brigou com a sala inteira por causa de um celular que tocou no meio da prova');
    expect(a.some((x) => /detalhe/.test(x.texto))).toBe(true);
  });
});

describe('pedido para a IA', () => {
  it('leva o rascunho e a ficha, sem CPF, e pede para manter a voz dele', () => {
    const t = pedidoMelhorar(pessoa({ disse: [{ id: 'n', texto: 'gosta de teatro', em: agora }] }), 'meu cpf é 123.456.789-00, bora?', '', 'chamar para sair');
    expect(t).toContain('gosta de teatro');
    expect(t).toContain('Mantenha a voz dele');
    expect(t).not.toContain('123.456.789-00');
  });
  it('lê até duas versões da resposta', () => {
    const r = lerMelhoria('```json\n{"versoes":[{"texto":"a","porque":"x"},{"texto":"b"},{"texto":"c"}],"dica":"d"}\n```');
    expect(r?.versoes.map((v) => v.texto)).toEqual(['a', 'b']);
    expect(r?.dica).toBe('d');
    expect(lerMelhoria({ nada: 1 })).toBeNull();
  });
});
