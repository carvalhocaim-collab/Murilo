import { notaDoSelo, ORDEM_SELOS, seloDe, SELOS, type Selo as TipoSelo } from '../dados/evidencia';

/** Etiqueta com a força da evidência de uma ideia. */
export function Selo({ selo }: { selo?: TipoSelo }) {
  if (!selo) return null;
  return (
    <span className={`selo selo-${selo}`} title={SELOS[selo].explica}>
      {SELOS[selo].nome}
    </span>
  );
}

/** Legenda dos selos, para abrir quando quiser lembrar o que cada um quer dizer. */
export function LegendaSelos() {
  return (
    <details className="legenda-selos">
      <summary>O que quer dizer cada selo</summary>
      <ul>
        {ORDEM_SELOS.map((s) => (
          <li key={s}>
            <Selo selo={s} /> {SELOS[s].explica}
          </li>
        ))}
      </ul>
    </details>
  );
}

/** A linha de fonte de uma dica ou livro, com o selo na frente. */
export function FonteComSelo({ titulo, texto }: { titulo: string; texto: string }) {
  const nota = notaDoSelo(titulo);
  return (
    <span className="fonte">
      <Selo selo={seloDe(titulo)} /> {texto}
      {nota && <> {nota}</>}
    </span>
  );
}
