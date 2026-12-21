// Os textos originais da Filosofia do Rascunho, lidos sem nenhuma alteração.
// Fica num arquivo à parte para só ser carregado quando a área for aberta.
import v05 from '../../filosofia-do-rascunho/FILOSOFIA-DO-RASCUNHO-v0.5.md?raw';
import livro from '../../filosofia-do-rascunho/o-livro-do-rascunho.md?raw';
import salmos from '../../filosofia-do-rascunho/salmos-da-lama.md?raw';
import diaUtil from '../../filosofia-do-rascunho/dia-util.md?raw';
import indice from '../../filosofia-do-rascunho/INDICE-DE-VERSOES.md?raw';
import jogo from '../../filosofia-do-rascunho/jogo/sem-respawn.html?raw';
import type { IdTexto } from './rascunho';

export const ORIGINAIS: Record<Exclude<IdTexto, 'jogo'>, string> = {
  v05,
  livro,
  salmos,
  'dia-util': diaUtil,
  indice,
};

export const JOGO_HTML = jogo;

export type Parte = { titulo: string; texto: string };

/**
 * Divide um texto em partes pelos títulos de nível 1 e 2 (# e ##), para ler um capítulo por vez.
 * Um título sem conteúdo próprio (como "PARTE I") fica junto da parte seguinte.
 * Nada do texto é perdido nem mudado: juntar as partes devolve o texto inteiro.
 */
export function dividir(md: string): Parte[] {
  const linhas = md.replace(/\r\n/g, '\n').split('\n');
  const brutas: { titulo: string; linhas: string[] }[] = [];
  let atual: { titulo: string; linhas: string[] } | null = null;
  for (const l of linhas) {
    const m = /^#{1,2}\s+(.*)$/.exec(l);
    if (m && (!atual || atual.linhas.some((x) => x.trim()))) {
      if (atual) brutas.push(atual);
      atual = { titulo: m[1].replace(/\*/g, '').trim(), linhas: [l] };
    } else {
      atual ??= { titulo: 'Abertura', linhas: [] };
      atual.linhas.push(l);
    }
  }
  if (atual) brutas.push(atual);

  const vazia = (ls: string[]) => ls.every((x) => !x.trim() || /^#{1,2}\s/.test(x) || /^---\s*$/.test(x));
  const partes: Parte[] = [];
  let pendente: string[] = [];
  for (const b of brutas) {
    if (vazia(b.linhas)) {
      pendente.push(...b.linhas);
      continue;
    }
    partes.push({ titulo: b.titulo, texto: [...pendente, ...b.linhas].join('\n').trim() });
    pendente = [];
  }
  if (pendente.length && partes.length) partes[partes.length - 1].texto += '\n' + pendente.join('\n');
  return partes;
}
