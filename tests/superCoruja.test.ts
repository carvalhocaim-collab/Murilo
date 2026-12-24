import { describe, expect, it } from 'vitest';
import { novaPessoa } from '../src/dados/relacoes';
import {
  acharPessoa, anotarNaFicha, arquivoIcs, buscarNoApp, descreverRetrato, extrairAcoes, lerRecebida, lerSugestoes, linkWhatsApp, promptResposta, resultadoDaConsulta,
} from '../src/dados/superCoruja';

const rafa = { ...novaPessoa('Rafael Souza', 'escola', 0, 'amizade'), favoritos: [{ id: 'f', categoria: 'filme' as const, texto: 'Anime de ação', em: new Date() }] };
const leticia = novaPessoa('Letícia', 'curso', 1, 'amor');
const lista = [rafa, leticia];

describe('Mensagem recebida', () => {
  it('separa quem mandou do texto, nos formatos do WhatsApp', () => {
    expect(lerRecebida('[21/12/2026 10:30] Rafa: bora no cinema sábado?')).toEqual({ remetente: 'Rafa', texto: 'bora no cinema sábado?' });
    expect(lerRecebida('21/12/2026 10:30 - Letícia: oi\n21/12/2026 10:31 - Letícia: tá aí?')).toEqual({ remetente: 'Letícia', texto: 'oi\ntá aí?' });
    expect(lerRecebida('Rafa: oi')).toEqual({ remetente: 'Rafa', texto: 'oi' });
  });
  it('sem nome, devolve só o texto', () => {
    expect(lerRecebida('bora no cinema sábado?')).toEqual({ remetente: '', texto: 'bora no cinema sábado?' });
    expect(lerRecebida('olha isso https://site.com/x').remetente).toBe('');
  });
  it('responde só às últimas falas da pessoa', () => {
    const r = lerRecebida('Eu: e aí\nRafa: tudo certo\nRafa: e tu?');
    expect(r).toEqual({ remetente: 'Rafa', texto: 'tudo certo\ne tu?' });
  });
  it('acha a ficha pelo nome, primeiro nome ou sem acento', () => {
    expect(acharPessoa('Rafael', lista)?.id).toBe(rafa.id);
    expect(acharPessoa('leticia', lista)?.id).toBe(leticia.id);
    expect(acharPessoa('Letícia ❤️', lista)?.id).toBe(leticia.id);
    expect(acharPessoa('Bruno', lista)).toBeUndefined();
  });
});

describe('Responder com a Coruja', () => {
  it('o pedido leva a ficha, o jeito de escrever e tira telefones', () => {
    const p = promptResposta({ pessoa: rafa, mensagem: 'me liga 11 98765-4321', meuJeito: 'kkkk bora' });
    expect(p).toContain('Anime de ação');
    expect(p).toContain('kkkk bora');
    expect(p).not.toContain('98765');
    expect(p).toContain('Você só sugere');
  });
  it('confere o JSON da IA', () => {
    const s = lerSugestoes('```json\n{"fato":"Convidou","hipotese":"Quer companhia","respostas":[{"tom":"curta","texto":"Bora!"},{"texto":""}],"guardar":[{"destino":"favorito","texto":"Cinema"},{"destino":"x","texto":"y"}]}\n```');
    expect(s?.respostas).toEqual([{ tom: 'curta', texto: 'Bora!' }]);
    expect(s?.guardar).toEqual([{ destino: 'favorito', texto: 'Cinema' }]);
    expect(lerSugestoes({ respostas: [] })).toBeNull();
    expect(lerSugestoes('nada')).toBeNull();
  });
  it('monta o link do WhatsApp', () => {
    expect(linkWhatsApp('oi & tchau')).toBe('https://wa.me/?text=oi%20%26%20tchau');
  });
  it('guarda na ficha só quando pedido', () => {
    const p = anotarNaFicha(rafa, 'evitar', 'Não gosta de acordar cedo');
    expect(p.evitar.map((n) => n.texto)).toEqual(['Não gosta de acordar cedo']);
    expect(rafa.evitar).toEqual([]);
    expect(anotarNaFicha(rafa, 'favorito', 'Pizza').favoritos).toHaveLength(2);
  });
});

describe('Assistente', () => {
  it('transforma [[comandos]] em ações e tira do texto', () => {
    const { texto, acoes } = extrairAcoes('Faça as revisões primeiro.\n[[abrir|#/revisoes|Fazer revisões]]\n[[anotar|Rafa|Disse|Vai viajar em janeiro]]\n[[abrir|javascript:alert(1)|x]]\n[[lembrete|Ligar pro Rafa|2026-12-22T18:00]]');
    expect(texto).toBe('Faça as revisões primeiro.');
    expect(acoes).toEqual([
      { tipo: 'abrir', rota: '#/revisoes', rotulo: 'Fazer revisões' },
      { tipo: 'anotar', nome: 'Rafa', destino: 'disse', texto: 'Vai viajar em janeiro' },
      { tipo: 'lembrete', texto: 'Ligar pro Rafa', quando: new Date('2026-12-22T18:00') },
    ]);
  });
  it('responde a [[ficha]] e [[buscar]] com dados do app', () => {
    expect(resultadoDaConsulta({ tipo: 'ficha', nome: 'Rafa' }, lista)).toContain('Anime de ação');
    expect(resultadoDaConsulta({ tipo: 'ficha', nome: 'Bruno' }, lista)).toContain('Não há ficha');
    expect(buscarNoApp('Brasil').some((r) => r.rota === '#/pais/brasil')).toBe(true);
    expect(buscarNoApp('a')).toEqual([]);
  });
  it('descreve o dia sem inventar', () => {
    const t = descreverRetrato({
      agora: new Date(2026, 11, 21, 9), revisoesVencidas: 5, modulo: { numero: 2, titulo: 'Ética', id: 'm2' }, revisouHoje: false,
      placar30: 0.8, enemParaRefazer: 1, escapando: 3, pessoas: lista,
    });
    expect(t).toContain('5 cartões de revisão vencidos');
    expect(t).toContain('Rafael Souza');
    expect(t).toContain('80%');
  });
  it('lembrete vira arquivo de calendário', () => {
    const ics = arquivoIcs('Ligar, pro Rafa', new Date('2026-12-22T18:00:00Z'));
    expect(ics).toContain('DTSTART:20261222T180000Z');
    expect(ics).toContain('SUMMARY:Ligar\\, pro Rafa');
  });
});

describe('resposta a foto e vídeo', () => {
  it('foto: descreve sem comentar aparência e responde ao que a pessoa compartilhou', () => {
    const p = promptResposta({ remetente: 'Bia', mensagem: '', print: true, midia: 'foto' });
    expect(p).toMatch(/foto que Bia mandou/);
    expect(p).toMatch(/Não comente corpo, peso ou aparência/);
    expect(p).toMatch(/"lido":"o que aparece, em uma frase"/);
    expect(p).not.toMatch(/balões da direita/);
  });
  it('vídeo: avisa que são quatro momentos sem som e usa o que ele contou', () => {
    const p = promptResposta({ remetente: 'Bia', mensagem: 'ela canta no vídeo', print: true, midia: 'video' });
    expect(p).toMatch(/quatro momentos, em ordem, de um vídeo/);
    expect(p).toMatch(/o som não vem junto/);
    expect(p).toMatch(/o que é dito nele/);
  });
  it('print continua igual', () => {
    expect(promptResposta({ remetente: 'Bia', mensagem: '', print: true })).toMatch(/balões da direita/);
  });
});
