import type { Fonte } from '../conteudo';

/** As fontes de um trecho, com link. Os ids apontam para a lista de fontes do tema ou da aula. */
export function Fontes({ t, ids }: { t: { fontes?: Fonte[] }; ids: string[] }) {
  return (
    <span className="fonte-brasil">
      {ids.length > 1 ? 'Fontes: ' : 'Fonte: '}
      {ids.map((id, i) => {
        const f = t.fontes?.find((x) => x.id === id);
        if (!f) return null;
        return (
          <span key={id}>
            {i > 0 && '; '}
            <a href={f.url} target="_blank" rel="noreferrer">{f.nome}</a>
          </span>
        );
      })}
    </span>
  );
}
