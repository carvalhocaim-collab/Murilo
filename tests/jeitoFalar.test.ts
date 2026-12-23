import { describe, expect, it } from 'vitest';
import { contextoPessoa } from '../src/dados/ia';
import {
  adicionarExemplo, descreverEstilo, juntarPistas, lerEstilo, lerLeitura, promptLeitura, separarMensagens, type Exemplo, type PistaJeito,
} from '../src/dados/jeitoFalar';
import { exportarFicha, juntarFichas, lerFicha, novaPessoa } from '../src/dados/relacoes';

let n = 0;
const id = () => `id${++n}`;
const ex = (texto: string, fonte: Exemplo['fonte'] = 'texto'): Exemplo => ({ id: id(), texto, fonte, em: new Date(2026, 11, 20) });

describe('separar mensagens', () => {
  it('numa conversa do WhatsApp fica só o que a pessoa escreveu', () => {
    const conversa = [
      '21/12/2026 10:30 - Ana Souza: oii tudo bem?',
      '21/12/2026 10:31 - Eu: tudo e vc',
      '21/12/2026 10:32 - Ana Souza: kkkk to bem',
      'continuação da Ana',
      '21/12/2026 10:33 - Ana Souza: <Mídia oculta>',
    ].join('\n');
    expect(separarMensagens(conversa, 'Ana')).toEqual(['oii tudo bem?', 'kkkk to bem\ncontinuação da Ana']);
  });
  it('sem nomes, cada linha é uma mensagem e "olha só: x" não perde o começo', () => {
    expect(separarMensagens('bora sim\n\nolha isso aqui mano', 'Bia')).toEqual(['bora sim', 'olha isso aqui mano']);
  });
});

describe('estilo contado no aparelho', () => {
  const msgs = ['kkkkk vc viu isso?? 😂', 'mds siiim 😂😂', 'tb acho kkkk', 'bora amanhã?', 'nãooo pq 😭'].map((t) => ex(t));
  it('acha risada, emojis, abreviações e alongamentos', () => {
    const e = lerEstilo([...msgs, ex('áudio qualquer', 'audio')])!;
    expect(e.mensagens).toBe(5);
    expect(e.deAudio).toBe(1);
    expect(e.risada).toBe('kkkk');
    expect(e.emojis[0]).toBe('😂');
    expect(e.abreviacoes).toEqual(expect.arrayContaining(['vc', 'mds', 'tb', 'pq']));
    expect(e.comecaMinuscula).toBe(100);
    expect(e.alongamentos).toBeGreaterThanOrEqual(25);
    const frases = descreverEstilo(e).join(' ');
    expect(frases).toContain('Escreve curto');
    expect(frases).toContain('kkkk');
    expect(frases).toContain('minúscula');
  });
  it('sem mensagens não inventa estilo', () => {
    expect(lerEstilo([])).toBeNull();
  });
});

describe('leitura da IA', () => {
  const exemplos = [ex('kkkk bora sim, chama todo mundo!!'), ex('ai não sei, fico nervosa com prova'), ex('já organizei a lista de tudo')];
  it('aceita pistas só com trecho que existe nas mensagens', () => {
    const r = lerLeitura({
      resumo: 'Escreve animada e curta.',
      dicas: ['Responda curto', 'Pode rir junto'],
      pistas: [
        { traco: 'E', direcao: 'alta', trecho: 'chama todo mundo', porque: 'gosta de grupo' },
        { traco: 'S', direcao: 'baixa', trecho: 'algo que ela nunca disse', porque: 'inventado' },
        { traco: 'X', direcao: 'alta', trecho: 'kkkk', porque: 'traço errado' },
      ],
    }, exemplos, id)!;
    expect(r.leitura.dicas).toHaveLength(2);
    expect(r.pistas.map((p) => p.traco)).toEqual(['E']);
    expect(r.pistas[0].estado).toBe('sugerida');
    expect(lerLeitura({ dicas: [] }, exemplos, id)).toBeNull();
  });
  it('o pedido avisa que áudio é só texto e pede cautela', () => {
    const p = promptLeitura('Ana', [...exemplos, ex('oi tudo bem', 'audio')], lerEstilo(exemplos));
    expect(p).toContain('[áudio transcrito]');
    expect(p).toContain('não comente tom de voz');
    expect(p).toContain('evidência fraca');
  });
  it('junta pistas sem repetir e mantém as decididas', () => {
    const a: PistaJeito = { id: '1', traco: 'E', direcao: 'alta', trecho: 'chama todo mundo', porque: '', estado: 'confirmada' };
    const b: PistaJeito = { ...a, id: '2', estado: 'sugerida' };
    const c: PistaJeito = { ...a, id: '3', traco: 'C', trecho: 'organizei', estado: 'sugerida' };
    expect(juntarPistas([a], [b, c]).map((p) => p.id)).toEqual(['1', '3']);
  });
});

describe('ficha e Coruja', () => {
  it('guarda exemplos sem repetir e a ficha exportada leva o jeito', () => {
    const p = novaPessoa('Ana', '', 0, 'amizade');
    let j = adicionarExemplo(undefined, 'kkkk bora', 'texto', 'a');
    j = adicionarExemplo(j, 'kkkk bora', 'texto', 'b');
    j = adicionarExemplo(j, 'oi', 'audio', 'c');
    expect(j.exemplos).toHaveLength(2);
    p.jeito = { ...j, leitura: { resumo: 'Curta e animada.', dicas: ['ria junto'], em: new Date() } };
    const lida = lerFicha(exportarFicha(p));
    expect(lida.jeito!.exemplos.map((e) => e.fonte)).toEqual(['texto', 'audio']);
    expect(lida.jeito!.leitura!.resumo).toBe('Curta e animada.');
    const junta = juntarFichas(lida, lerFicha(exportarFicha(p)));
    expect(junta.jeito!.exemplos).toHaveLength(2);
  });
  it('o contexto da Coruja inclui como a pessoa escreve', () => {
    const p = novaPessoa('Ana', '', 0, 'amizade');
    p.jeito = { exemplos: [ex('kkkk vc é doido'), ex('mds kkkk')] };
    const c = contextoPessoa(p);
    expect(c).toContain('Como Ana escreve');
    expect(c).toContain('kkkk');
  });
});
