import { beforeEach, describe, expect, it } from 'vitest';
import { iaDeFora } from '../src/dados/ia';
import { desistirDoPedido, entregarResposta, juntarConversa, pedidoAtual, perguntarNoClaude, problemaDaResposta } from '../src/dados/ponteClaude';
import { aulaInteiraNoClaude, sistemaGuiada } from '../src/dados/aulaGuiada';
import { fichasCitadas } from '../src/dados/superCoruja';
import type { Pessoa } from '../src/dados/relacoes';

describe('ponte com o app do Claude', () => {
  beforeEach(() => desistirDoPedido());

  it('junta a conversa num texto só', () => {
    expect(juntarConversa([{ role: 'user', content: 'Oi' }])).toBe('Oi');
    const t = juntarConversa([{ role: 'user', content: 'Regras' }, { role: 'assistant', content: 'Certo' }, { role: 'user', content: 'E agora?' }]);
    expect(t.startsWith('Regras')).toBe(true);
    expect(t).toContain('Você respondeu:\nCerto');
    expect(t).toContain('Ele escreveu:\nE agora?');
  });

  it('entrega a resposta colada e fecha o pedido', async () => {
    const r = perguntarNoClaude('O que é DNA?');
    expect(pedidoAtual()?.texto).toBe('O que é DNA?');
    expect(entregarResposta('  Uma molécula.  ')).toBeNull();
    expect(await r).toBe('Uma molécula.');
    expect(pedidoAtual()).toBeNull();
  });

  it('recusa a pergunta colada de volta, o vazio e o que não é JSON, sem perder o pedido', async () => {
    expect(problemaDaResposta('', { texto: 'a', volta: 'texto' })).toContain('copiado');
    const r = iaDeFora().json('Corrija\n\nisto');
    const pergunta = pedidoAtual()!.texto;
    expect(entregarResposta(pergunta.replace(/\n+/g, ' '))).toContain('ainda é a pergunta');
    expect(entregarResposta('Claro!')).toContain('resposta inteira');
    expect(entregarResposta('Aqui está:\n```json\n{"nota":"boa"}\n```')).toBeNull();
    expect(await r).toEqual({ nota: 'boa' });
  });

  it('fechar, cancelar ou perguntar de novo desiste do pedido anterior', async () => {
    const a = perguntarNoClaude('um');
    const c = new AbortController();
    const b = perguntarNoClaude('dois', { signal: c.signal });
    await expect(a).rejects.toMatchObject({ name: 'AbortError' });
    expect(pedidoAtual()?.texto).toBe('dois');
    c.abort();
    await expect(b).rejects.toMatchObject({ name: 'AbortError' });
    await expect(perguntarNoClaude('três', { signal: c.signal })).rejects.toMatchObject({ name: 'AbortError' });
    expect(pedidoAtual()).toBeNull();
  });

  it('acha as fichas citadas pelo primeiro nome inteiro', () => {
    const lista = [{ nome: 'Ana Lima' }, { nome: 'José' }, { nome: 'Bia' }] as Pessoa[];
    expect(fichasCitadas('O que digo para a ana e o Jose? Semana que vem', lista).map((p) => p.nome)).toEqual(['Ana Lima', 'José']);
    expect(fichasCitadas('Semana cheia', lista)).toEqual([]);
  });
});
