import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Páginas longas em partes: cada peça aparece sozinha, para caber no celular. */

const guardado = (chave: string) => {
  try {
    return sessionStorage.getItem(`parte:${chave}`);
  } catch {
    return null;
  }
};
const guardar = (chave: string, id: string) => {
  try {
    sessionStorage.setItem(`parte:${chave}`, id);
  } catch {
    /* navegador sem armazenamento: só não lembra onde você parou */
  }
};

export type Parte = { id: string; nome: string; conteudo: ReactNode };

/**
 * Partes de uma página, uma por vez, com os botões no alto. Com `seguir`, cada parte termina no botão da próxima.
 * As partes já abertas continuam montadas, então um texto começado não se perde ao trocar.
 */
export function Partes({ chave, partes, rotulo, seguir = false, inicial }: { chave: string; partes: (Parte | false | undefined | null)[]; rotulo: string; seguir?: boolean; inicial?: string }) {
  const lista = partes.filter((p): p is Parte => !!p);
  const [atual, setAtual] = useState(() => {
    const g = inicial ?? guardado(chave);
    return lista.some((p) => p.id === g) ? g! : lista[0].id;
  });
  const [abertas, setAbertas] = useState(() => new Set([atual]));
  const topo = useRef<HTMLElement>(null);
  const pos = Math.max(0, lista.findIndex((p) => p.id === atual));

  function abrir(id: string) {
    setAtual(id);
    setAbertas((s) => new Set(s).add(id));
    guardar(chave, id);
    topo.current?.scrollIntoView();
  }
  useEffect(() => {
    const nav = topo.current;
    const botao = nav?.querySelector<HTMLElement>('[aria-current]');
    if (nav && botao) nav.scrollLeft = botao.offsetLeft - nav.clientWidth / 2 + botao.offsetWidth / 2;
  }, [atual]);

  return (
    <>
      <nav className="partes-nav" aria-label={rotulo} ref={topo}>
        {lista.map((p, i) => (
          <button key={p.id} type="button" aria-current={i === pos ? (seguir ? 'step' : 'true') : undefined} onClick={() => abrir(p.id)}>
            {seguir && <span className="partes-num" aria-hidden="true">{i + 1}</span>}
            {p.nome}
          </button>
        ))}
      </nav>
      {lista.map((p, i) => (
        <div key={p.id} className="parte-pagina" hidden={i !== pos}>
          {(abertas.has(p.id) || i === pos) && p.conteudo}
        </div>
      ))}
      {seguir && (
        <div className="partes-seguir">
          {pos > 0 && <button type="button" className="botao-secundario" onClick={() => abrir(lista[pos - 1].id)}>‹ Voltar</button>}
          {pos < lista.length - 1 && (
            <button type="button" className="botao" onClick={() => abrir(lista[pos + 1].id)}>Próximo: {lista[pos + 1].nome} ›</button>
          )}
        </div>
      )}
    </>
  );
}

export type ItemCapitulo = { id: string; titulo: string; sobre?: string; conteudo: ReactNode };

/** Capítulos que abrem um por vez. Ao terminar um, o botão leva ao próximo. */
export function Capitulos({ itens, inicial = itens[0]?.id, numerar = false }: { itens: ItemCapitulo[]; inicial?: string | null; numerar?: boolean }) {
  const [aberto, setAberto] = useState<string | null>(inicial ?? null);
  const [vistos, setVistos] = useState(() => new Set(inicial ? [inicial] : []));
  const caixa = useRef<HTMLDivElement>(null);
  const rolar = useRef(false);

  function trocar(id: string | null) {
    rolar.current = id !== null;
    setAberto(id);
    if (id) setVistos((s) => new Set(s).add(id));
  }
  // Fechar o capítulo de cima muda a altura da página: só depois disso dá para rolar até o novo.
  useEffect(() => {
    if (!rolar.current) return;
    rolar.current = false;
    caixa.current?.querySelector('[data-aberto]')?.scrollIntoView();
  }, [aberto]);

  return (
    <div className="dobras" ref={caixa}>
      {itens.map((c, i) => {
        const on = c.id === aberto;
        const prox = itens[i + 1];
        return (
          <section key={c.id} className="dobra" data-aberto={on || undefined}>
            <h3>
              <button type="button" aria-expanded={on} onClick={() => trocar(on ? null : c.id)}>
                {numerar && <span className="partes-num" aria-hidden="true">{i + 1}</span>}
                <span className="dobra-titulo">
                  {c.titulo}
                  {c.sobre && <small>{c.sobre}</small>}
                </span>
              </button>
            </h3>
            <div className="dobra-corpo" hidden={!on}>
              {vistos.has(c.id) && c.conteudo}
              {prox && <button type="button" className="botao-secundario" onClick={() => trocar(prox.id)}>Próximo: {prox.titulo} ›</button>}
            </div>
          </section>
        );
      })}
    </div>
  );
}

const AREAS = {
  coruja: { rotulo: 'Partes da Coruja', abas: [['assistente', 'Assistente'], ['coruja', 'Professora'], ['responder', 'Responder']] },
  mundo: { rotulo: 'Partes do Mundo', abas: [['mundo', 'Mapa'], ['marcos', 'Momentos'], ['personagens', 'Pessoas']] },
} as const;

/** Abas que juntam páginas da mesma área, cada uma com o seu endereço. */
export function AbasArea({ area, atual }: { area: keyof typeof AREAS; atual: string }) {
  const { rotulo, abas } = AREAS[area];
  return (
    <nav className="partes-nav" aria-label={rotulo}>
      {abas.map(([rota, nome]) => (
        <a key={rota} href={`#/${rota}`} aria-current={rota === atual ? 'page' : undefined}>{nome}</a>
      ))}
    </nav>
  );
}
