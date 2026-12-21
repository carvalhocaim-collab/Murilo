import type { ReactNode } from 'react';

/**
 * Mostra um texto em Markdown simples (títulos, parágrafos, listas, citações, tabelas, negrito e itálico).
 * Monta elementos React, sem inserir HTML vindo do texto.
 * As quebras de linha dentro de um parágrafo são mantidas, porque os poemas dependem delas.
 */
export function Markdown({ texto }: { texto: string }) {
  return <div className="markdown">{blocos(texto)}</div>;
}

export function emLinha(t: string): ReactNode[] {
  const saida: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(t))) {
    if (m.index > ultimo) saida.push(t.slice(ultimo, m.index));
    const s = m[0];
    if (s.startsWith('**')) saida.push(<strong key={k++}>{emLinha(s.slice(2, -2))}</strong>);
    else if (s.startsWith('`')) saida.push(<code key={k++}>{s.slice(1, -1)}</code>);
    else saida.push(<em key={k++}>{emLinha(s.slice(1, -1))}</em>);
    ultimo = m.index + s.length;
  }
  if (ultimo < t.length) saida.push(t.slice(ultimo));
  return saida;
}

function comQuebras(linhas: string[]): ReactNode[] {
  return linhas.flatMap((l, i) => (i === 0 ? emLinha(l) : [<br key={`br${i}`} />, ...emLinha(l)]));
}

const celulas = (l: string) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((x) => x.trim());

function blocos(texto: string): ReactNode[] {
  const linhas = texto.replace(/\r\n/g, '\n').split('\n');
  const saida: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < linhas.length) {
    const l = linhas[i];
    if (!l.trim()) {
      i++;
      continue;
    }
    const titulo = /^(#{1,6})\s+(.*)$/.exec(l);
    if (titulo) {
      const n = Math.min(titulo[1].length + 1, 6);
      const H = `h${n}` as 'h2';
      saida.push(<H key={k++}>{emLinha(titulo[2])}</H>);
      i++;
      continue;
    }
    if (/^---\s*$/.test(l)) {
      saida.push(<hr key={k++} />);
      i++;
      continue;
    }
    if (l.startsWith('>')) {
      const ls: string[] = [];
      while (i < linhas.length && linhas[i].startsWith('>')) ls.push(linhas[i++].replace(/^>\s?/, ''));
      saida.push(<blockquote key={k++}>{blocos(ls.join('\n'))}</blockquote>);
      continue;
    }
    if (/^\s*\|/.test(l) && i + 1 < linhas.length && /^\s*\|?\s*:?-{2,}/.test(linhas[i + 1])) {
      const cab = celulas(l);
      i += 2;
      const corpo: string[][] = [];
      while (i < linhas.length && /^\s*\|/.test(linhas[i])) corpo.push(celulas(linhas[i++]));
      saida.push(
        <div className="tabela-rolagem" key={k++}>
          <table>
            <thead>
              <tr>{cab.map((c, j) => <th key={j}>{emLinha(c)}</th>)}</tr>
            </thead>
            <tbody>
              {corpo.map((r, a) => (
                <tr key={a}>{r.map((c, j) => <td key={j}>{emLinha(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^\s*[-*]\s/.test(l) || /^\s*\d+\.\s/.test(l)) {
      const ordenada = /^\s*\d+\.\s/.test(l);
      const itens: string[] = [];
      while (i < linhas.length && (ordenada ? /^\s*\d+\.\s/ : /^\s*[-*]\s/).test(linhas[i])) {
        itens.push(linhas[i++].replace(ordenada ? /^\s*\d+\.\s/ : /^\s*[-*]\s/, ''));
      }
      const Lista = ordenada ? 'ol' : 'ul';
      const inicio = ordenada ? Number(/^\s*(\d+)/.exec(l)![1]) : undefined;
      saida.push(
        <Lista key={k++} start={inicio !== 1 ? inicio : undefined}>
          {itens.map((t, j) => <li key={j}>{emLinha(t)}</li>)}
        </Lista>,
      );
      continue;
    }
    const ls: string[] = [];
    while (
      i < linhas.length &&
      linhas[i].trim() &&
      !/^(#{1,6}\s|>|---\s*$)/.test(linhas[i]) &&
      !/^\s*[-*]\s/.test(linhas[i]) &&
      !/^\s*\d+\.\s/.test(linhas[i]) &&
      !/^\s*\|/.test(linhas[i])
    ) {
      ls.push(linhas[i++]);
    }
    if (!ls.length) ls.push(linhas[i++]);
    saida.push(<p key={k++}>{comQuebras(ls)}</p>);
  }
  return saida;
}
