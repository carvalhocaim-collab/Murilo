import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { aulas } from '../src/conteudo';
import { minutosDeAudio, roteiroDaAula } from '../src/dados/ouvirAula';
import { dividirFala, falarItens, limparFala, parar } from '../src/dados/voz';

describe('texto para a voz', () => {
  it('tira o acento de estudo do russo e mantém o do português', () => {
    expect(limparFala('приве́т, мой', 'ru-RU')).toBe('привет, мой');
    expect(limparFala('Você está **aí**? É só café.', 'pt-BR')).toBe('Você está aí? É só café.');
    expect(limparFala('- um\n- dois', 'pt-BR')).toBe('um\ndois');
  });
  it('corta em frases inteiras, sem perder nada nem passar do limite', () => {
    expect(dividirFala('Uma frase. Outra frase.', 12)).toEqual(['Uma frase.', 'Outra frase.']);
    expect(dividirFala('  ')).toEqual([]);
    const sem = 'x'.repeat(25);
    expect(dividirFala(sem, 10).join('')).toBe(sem);
  });
});

describe('ouvir a aula', () => {
  it('toda aula vira um roteiro completo e em trechos curtos', () => {
    const juntar = (t: string) => t.replace(/\s+/g, '');
    for (const a of aulas) {
      const r = roteiroDaAula(a);
      expect(r.every((t) => t.texto.trim() && t.texto.length <= 350), a.id).toBe(true);
      const tudo = juntar(r.map((t) => t.texto).join(''));
      for (const t of [...a.contexto, ...a.conceitos.map((c) => c.explicacao), ...a.argumento.passos, ...a.criticas.map((c) => c.texto), a.ligacao]) {
        expect(tudo, a.id).toContain(juntar(t));
      }
    }
  });
  it('estima menos tempo quando a voz vai mais rápido', () => {
    const t = [{ parte: 'x', texto: 'a'.repeat(9000) }];
    expect(minutosDeAudio(t)).toBe(10);
    expect(minutosDeAudio(t, 1.25)).toBe(8);
  });
});

describe('leitura no navegador', () => {
  let fila: { text: string; voice?: { name: string }; onstart?: () => void; onend?: () => void; onerror?: (e: { error: string }) => void }[];
  beforeEach(() => {
    fila = [];
    const voz = (name: string, lang: string) => ({ name, lang, localService: true });
    vi.stubGlobal('window', {
      speechSynthesis: { speak: (u: never) => fila.push(u), cancel: () => {}, getVoices: () => [voz('Joana', 'pt-PT'), voz('Luciana', 'pt-BR')] },
    });
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('avisa cada trecho, usa a voz do Brasil e diz que terminou', async () => {
    const vistos: number[] = [];
    const fim = falarItens(['um', 'dois'], 'pt-BR', { aoTrecho: (i) => vistos.push(i) });
    expect(fila.map((u) => u.voice?.name)).toEqual(['Luciana', 'Luciana']);
    fila.forEach((u) => { u.onstart?.(); u.onend?.(); });
    expect(await fim).toBe('terminou');
    expect(vistos).toEqual([0, 1]);
  });
  it('uma leitura nova interrompe a anterior, e o aviso atrasado da antiga não atrapalha', async () => {
    const primeira = falarItens(['um'], 'pt-BR');
    const segunda = falarItens(['dois'], 'pt-BR');
    fila[0].onerror?.({ error: 'interrupted' });
    expect(await primeira).toBe('parou');
    parar();
    expect(await segunda).toBe('parou');
  });
});
