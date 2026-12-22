import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as db from './db';
import { SINCRONIZOU } from './sincronia';
import type { Ajustes, Escrita, EstadoLeitura, Leitura, TipoEscrita } from './db';
import { novoEstado, responder, type Confianca, type Estados, type EstadoCartao, type Grade, type RegistroRevisao } from './srs';

type Valor = {
  pronto: boolean;
  estados: Estados;
  revisoes: RegistroRevisao[];
  escritas: Escrita[];
  ajustes: Ajustes;
  leituras: Map<string, Leitura>;
  marcarLeitura: (id: string, estado: EstadoLeitura | null) => Promise<void>;
  /** quantos exercícios de cada módulo têm ao menos um texto salvo */
  exerciciosFeitos: Map<string, number>;
  responderCartao: (id: string, nota: Grade, resposta: string, confianca?: Confianca) => Promise<void>;
  escrever: (modulo: string, tipo: TipoEscrita, indice: number, texto: string) => Promise<void>;
  versoes: (modulo: string, tipo: TipoEscrita, indice?: number) => Escrita[];
  mudarAjustes: (a: Partial<Ajustes>) => Promise<void>;
  recarregar: () => Promise<void>;
};

const Contexto = createContext<Valor | null>(null);

export function ProvedorEstado({ children }: { children: ReactNode }) {
  const [pronto, setPronto] = useState(false);
  const [estados, setEstados] = useState<Estados>(new Map());
  const [revisoes, setRevisoes] = useState<RegistroRevisao[]>([]);
  const [escritas, setEscritas] = useState<Escrita[]>([]);
  const [ajustes, setAjustes] = useState<Ajustes>(db.AJUSTES_PADRAO);
  const [leituras, setLeituras] = useState<Map<string, Leitura>>(new Map());

  const recarregar = useCallback(async () => {
    const d = await db.carregarTudo();
    setEstados(new Map(d.cartoes.map((c) => [c.id, c])));
    setRevisoes(d.revisoes);
    setEscritas(d.escritas);
    setAjustes(d.ajustes);
    setLeituras(new Map(d.leituras.map((l) => [l.id, l])));
    setPronto(true);
  }, []);

  useEffect(() => {
    recarregar();
    // Pede ao navegador para não apagar os dados quando faltar espaço.
    navigator.storage?.persist?.();
    window.addEventListener(SINCRONIZOU, recarregar);
    return () => window.removeEventListener(SINCRONIZOU, recarregar);
  }, [recarregar]);

  const responderCartao = useCallback(
    async (id: string, nota: Grade, resposta: string, confianca?: Confianca) => {
      const agora = new Date();
      const antes: EstadoCartao = estados.get(id) ?? novoEstado(id, agora);
      const depois = responder(antes, nota, agora, ajustes.retencao);
      const registro: RegistroRevisao = { cartao: id, nota, estadoAntes: antes.card.state, resposta, em: agora, confianca };
      const rid = await db.salvarRevisao(depois, registro);
      setEstados((m) => new Map(m).set(id, depois));
      setRevisoes((r) => [...r, { ...registro, id: rid }]);
    },
    [estados, ajustes.retencao],
  );

  const escrever = useCallback(async (modulo: string, tipo: TipoEscrita, indice: number, texto: string) => {
    const e: Escrita = { modulo, tipo, indice, texto, em: new Date() };
    const id = await db.salvarEscrita(e);
    setEscritas((l) => [...l, { ...e, id }]);
  }, []);

  const versoes = useCallback(
    (modulo: string, tipo: TipoEscrita, indice = 0) =>
      escritas
        .filter((e) => e.modulo === modulo && e.tipo === tipo && e.indice === indice)
        .sort((a, b) => b.em.getTime() - a.em.getTime()),
    [escritas],
  );

  const mudarAjustes = useCallback(
    async (a: Partial<Ajustes>) => {
      const novo = { ...ajustes, ...a };
      setAjustes(novo);
      await db.salvarAjustes(novo);
    },
    [ajustes],
  );

  const marcarLeitura = useCallback(async (id: string, estado: EstadoLeitura | null) => {
    if (estado === null) {
      await (await db.banco()).delete('leituras', id);
      setLeituras((m) => {
        const n = new Map(m);
        n.delete(id);
        return n;
      });
      return;
    }
    const l: Leitura = { id, estado, em: new Date() };
    await db.salvarLeitura(l);
    setLeituras((m) => new Map(m).set(id, l));
  }, []);

  const exerciciosFeitos = useMemo(() => {
    const m = new Map<string, Set<number>>();
    for (const e of escritas) {
      if (e.tipo !== 'exercicio' || !e.texto.trim()) continue;
      m.set(e.modulo, (m.get(e.modulo) ?? new Set()).add(e.indice));
    }
    return new Map([...m].map(([k, v]) => [k, v.size]));
  }, [escritas]);

  // Tema e tamanho de letra
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.dataset.tema = ajustes.tema;
    raiz.style.fontSize = `${ajustes.escala * 100}%`;
  }, [ajustes.tema, ajustes.escala]);

  const valor: Valor = {
    pronto, estados, revisoes, escritas, ajustes, leituras, marcarLeitura, exerciciosFeitos,
    responderCartao, escrever, versoes, mudarAjustes, recarregar,
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useEstado() {
  const v = useContext(Contexto);
  if (!v) throw new Error('useEstado fora do ProvedorEstado');
  return v;
}
