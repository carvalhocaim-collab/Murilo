import { useRef } from 'react';

/**
 * Segurar o dedo (ou o clique) por um tempo dispara `acao` no lugar do toque comum.
 * Usado no nome do app: segurar 1 segundo abre Relações quando elas estão escondidas.
 *
 * No Android, o próprio sistema reage ao toque longo (seleciona, mostra menu de link) e às vezes
 * cancela o toque no meio. Por isso: o pointercancel não para a contagem, e o menu de contexto
 * do toque longo (contextmenu) também abre.
 */
export function useSegurar(acao: () => void, ms = 800) {
  const tempo = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const disparou = useRef(false);
  const inicio = useRef<{ x: number; y: number } | null>(null);
  const parar = () => { clearTimeout(tempo.current); inicio.current = null; };
  const ultimo = useRef(0);
  const disparar = () => {
    // o timer e o menu de contexto podem chegar juntos: abre uma vez só
    if (Date.now() - ultimo.current < 1500) return;
    ultimo.current = Date.now();
    disparou.current = true;
    parar();
    navigator.vibrate?.(30);
    acao();
  };
  return {
    onPointerDown: (e: { clientX: number; clientY: number }) => {
      disparou.current = false;
      clearTimeout(tempo.current);
      inicio.current = { x: e.clientX, y: e.clientY };
      tempo.current = setTimeout(disparar, ms);
    },
    onPointerMove: (e: { clientX: number; clientY: number }) => {
      // arrastar (rolar a tela) não conta como segurar
      if (inicio.current && Math.hypot(e.clientX - inicio.current.x, e.clientY - inicio.current.y) > 12) parar();
    },
    onPointerUp: parar,
    onTouchEnd: parar,
    onContextMenu: (e: { preventDefault: () => void }) => { e.preventDefault(); disparar(); },
    onClick: (e: { preventDefault: () => void }) => { if (disparou.current) { e.preventDefault(); disparou.current = false; } },
  };
}
