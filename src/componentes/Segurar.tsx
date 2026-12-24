import { useRef } from 'react';

/**
 * Segurar o dedo (ou o clique) por um tempo dispara `acao` no lugar do toque comum.
 * Usado no nome do app: segurar 1 segundo abre Relações quando elas estão escondidas.
 */
export function useSegurar(acao: () => void, ms = 1000) {
  const tempo = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const disparou = useRef(false);
  const parar = () => clearTimeout(tempo.current);
  return {
    onPointerDown: () => {
      disparou.current = false;
      parar();
      tempo.current = setTimeout(() => { disparou.current = true; navigator.vibrate?.(30); acao(); }, ms);
    },
    onPointerUp: parar,
    onPointerLeave: parar,
    onPointerCancel: parar,
    // sem o menu de "abrir link" do Android ao segurar
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
    onClick: (e: { preventDefault: () => void }) => { if (disparou.current) { e.preventDefault(); disparou.current = false; } },
  };
}
