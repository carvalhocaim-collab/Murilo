import { useEffect, useRef } from 'react';
import { direitos } from '../conteudo';
import { dataConferida, numerosVelhos } from '../dados/brasil';

export function Fontes({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <span className="fonte-brasil">
      {ids.length > 1 ? 'Fontes: ' : 'Fonte: '}
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && '; '}
          <a href={direitos.fontes[id].url} target="_blank" rel="noreferrer">{direitos.fontes[id].nome}</a>
        </span>
      ))}
    </span>
  );
}

export function Conferido({ em }: { em: string }) {
  return (
    <>
      <p className="aviso-pequeno">Escrito pelo Claude e conferido em {dataConferida(em)}. Ainda a revisar por você. Serve para estudar e não substitui um advogado.</p>
      {numerosVelhos(em, new Date()) && (
        <p className="aviso" role="status">Esta página já tem alguns meses, e leis mudam. Abra as fontes antes de usar.</p>
      )}
    </>
  );
}

/** Rola até o item pedido na rota, depois que a tela abriu. */
export function useRolarAte(ligado: boolean) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (ligado) ref.current?.scrollIntoView({ block: 'start' });
  }, [ligado]);
  return ref;
}
