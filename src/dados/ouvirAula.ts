import type { Aula } from '../conteudo';
import { dividirFala } from './voz';

/** Um pedaço da aula para ouvir, com a parte de onde ele vem. */
export type Trecho = { parte: string; texto: string };

/** A aula inteira como roteiro de áudio, na mesma ordem da tela. */
export function roteiroDaAula(a: Aula): Trecho[] {
  const partes: [string, string[]][] = [
    ['Pergunta', [`${a.nome}. ${a.pergunta}`]],
    ['Contexto', a.contexto],
    ['Antes e depois', (a.comparacao ?? []).map((c) => `${c.tema}. ${c.quandoAntes}: ${c.antes}. ${c.quandoDepois}: ${c.depois}.`)],
    ['Fatos', (a.linha ?? []).map((f) => `${f.data}. ${f.titulo}. ${f.texto}`)],
    ['Ideias', a.conceitos.map((c) => `${c.nome}. ${c.explicacao} Exemplo: ${c.exemplo}${c.seloNota ? ` ${c.seloNota}` : ''}`)],
    ['Argumento', [`${a.argumento.titulo}.`, ...a.argumento.passos]],
    ['Leituras', (a.leituras ?? []).flatMap((l) => [l.pergunta, ...l.itens.map((x) => `${x.nome}. ${x.quem}. ${x.texto} O que pesa contra: ${x.limite}`)])],
    [a.tema ? 'Debates' : 'Críticas', a.criticas.map((c) => `${c.quem}. ${c.texto}`)],
    [a.tema ? 'Para a sua vida' : 'Ligação com o Rascunho', [a.ligacao]],
  ];
  return partes.flatMap(([parte, textos]) => textos.flatMap((t) => dividirFala(t)).map((texto) => ({ parte, texto })));
}

/** Minutos de áudio, a cerca de 900 letras por minuto na velocidade normal. */
export const minutosDeAudio = (trechos: Trecho[], taxa = 1) =>
  Math.max(1, Math.round(trechos.reduce((n, t) => n + t.texto.length, 0) / 900 / taxa));
