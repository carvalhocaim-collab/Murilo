// Junta os dados de dois aparelhos sem apagar nada. Só funções puras: nada aqui lê ou grava.
//
// `base` é o que este aparelho tinha no fim da última sincronização. Com ela dá para saber quem mudou o quê.
// Respostas, textos e revisões só se somam. Uma ficha ou anotação some só quando você a apagou:
// o que estava na base e não está mais neste aparelho vira uma marca de apagado, com a data.

import { AJUSTES_PADRAO, type Ajustes, type Escrita, type Leitura, type RespostaEnem } from './db';
import { juntarFichas, type Pessoa } from './relacoes';
import type { EstadoCartao, RegistroRevisao } from './srs';

/** Uma marca por item: apagado ou trazido de volta. Vale a mais recente. */
export type Marcas = Record<string, { em: Date; apagado: boolean }>;

export type Dados = {
  cartoes: EstadoCartao[];
  revisoes: RegistroRevisao[];
  escritas: Escrita[];
  enem: RespostaEnem[];
  leituras: Leitura[];
  pessoas: Pessoa[];
  ajustes: Ajustes;
  marcas: Marcas;
};

/** Texto igual para dados iguais, com as chaves em ordem. */
export function estavel(v: unknown): string {
  return JSON.stringify(v, (_, x) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : x) ?? '';
}
const igual = (a: unknown, b: unknown) => estavel(a) === estavel(b);

export const chaveRevisao = (r: RegistroRevisao) => `${r.cartao}|${r.em.getTime()}`;
export const chaveEscrita = (e: Escrita) => `${e.modulo}|${e.tipo}|${e.indice}|${e.em.getTime()}`;
export const chaveEnem = (r: RespostaEnem) => `${r.questao}|${r.em.getTime()}`;

const LISTAS = ['disse', 'acho', 'favoritos', 'evitar', 'datas', 'conversas', 'missoes', 'gratidao', 'limites', 'previsoes'] as const;
type ComId = { id: string };
const lista = (p: Pessoa | undefined, k: (typeof LISTAS)[number]) => ((p?.[k] ?? []) as ComId[]);

/** O id de cada registro é só deste aparelho, então não vai para a nuvem. */
function semId<T extends { id?: number }>(x: T): T {
  const { id: _, ...resto } = x;
  return resto as T;
}
const ordenar = <T>(l: T[], chave: (x: T) => string) =>
  l.map((x) => [chave(x), x] as const).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, x]) => x);

function somar<T extends { id?: number }>(a: T[], b: T[], chave: (x: T) => string, decidir: (a: T, b: T) => T = (x) => x) {
  const m = new Map<string, T>();
  for (const x of [...a, ...b]) {
    const k = chave(x);
    const ja = m.get(k);
    m.set(k, ja ? decidir(ja, semId(x)) : semId(x));
  }
  return ordenar([...m.values()], chave);
}

/** Três versões de um valor: se só um lado mudou, vale esse lado; se os dois mudaram, vale `preferida`. */
function tres<T>(local: T, remoto: T, base: T | undefined, preferida: T): T {
  if (igual(local, remoto)) return local;
  if (igual(local, base)) return remoto;
  if (igual(remoto, base)) return local;
  return preferida;
}

const porId = <T extends ComId>(l: T[]) => new Map(l.map((x) => [x.id, x]));

function itens(d: Dados | null) {
  const m = new Set<string>();
  for (const l of d?.leituras ?? []) m.add(`leitura:${l.id}`);
  for (const p of d?.pessoas ?? []) {
    m.add(`pessoa:${p.id}`);
    for (const k of LISTAS) for (const x of lista(p, k)) m.add(`${k}:${p.id}:${x.id}`);
  }
  return m;
}

function juntarMarcas(...todas: Marcas[]) {
  const m: Marcas = {};
  for (const t of todas) for (const [k, v] of Object.entries(t)) if (!m[k] || v.em > m[k].em) m[k] = v;
  return m;
}

/** O que você apagou neste aparelho, e o que voltou, desde a última sincronização. */
function marcasNovas(local: Dados, base: Dados | null, conhecidas: Marcas, agora: Date): Marcas {
  const m: Marcas = {};
  const aqui = itens(local);
  const antes = itens(base);
  for (const k of antes) if (!aqui.has(k)) m[k] = { em: agora, apagado: true };
  // Estava apagado na base e está aqui: foi marcado de novo, ou veio de uma cópia restaurada.
  for (const k of aqui) if (!antes.has(k) && base && conhecidas[k]?.apagado) m[k] = { em: agora, apagado: false };
  return m;
}

function juntarPessoa(l: Pessoa, r: Pessoa, b: Pessoa | undefined, apagado: (k: string) => boolean): Pessoa {
  const nova = l.atualizadaEm > r.atualizadaEm ? l : r;
  const p: Record<string, unknown> = {};
  for (const k of new Set([...Object.keys(l), ...Object.keys(r)]) as Set<keyof Pessoa>) {
    if ((LISTAS as readonly string[]).includes(k)) continue;
    const v = b ? tres(l[k], r[k], b[k], nova[k]) : nova[k] ?? l[k] ?? r[k];
    if (v !== undefined) p[k] = v;
  }
  p.atualizadaEm = nova.atualizadaEm;
  for (const k of LISTAS) {
    if (!l[k] && !r[k]) continue;
    const [ml, mr, mb] = [porId(lista(l, k)), porId(lista(r, k)), porId(lista(b, k))];
    const outra = nova === l ? mr : ml;
    p[k] = [...new Set([...lista(r, k), ...lista(l, k)].map((x) => x.id))]
      .filter((id) => !apagado(`${k}:${l.id}:${id}`))
      .map((id) => {
        const [x, y] = [ml.get(id), mr.get(id)];
        return x && y ? tres(x, y, mb.get(id), (nova === l ? x : y) ?? outra.get(id)!) : (x ?? y)!;
      });
  }
  return p as Pessoa;
}

const nomeNormal = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

/**
 * Primeira sincronização deste aparelho: a mesma pessoa pode ter uma ficha criada em cada um.
 * A ficha daqui se junta à da nuvem, pelo nome, em vez de aparecer duas vezes.
 */
function unirRepetidas(local: Pessoa[], remoto: Pessoa[]): Pessoa[] {
  const ids = porId(remoto);
  const usados = new Set(local.filter((p) => ids.has(p.id)).map((p) => p.id));
  return local.map((p) => {
    const mesma = ids.has(p.id) ? undefined : remoto.find((r) => !usados.has(r.id) && nomeNormal(r.nome) === nomeNormal(p.nome));
    if (!mesma) return p;
    usados.add(mesma.id);
    return { ...p, ...juntarFichas(mesma, p), atualizadaEm: p.atualizadaEm > mesma.atualizadaEm ? p.atualizadaEm : mesma.atualizadaEm };
  });
}

/** Cada aparelho tem a sua tela: tema e tamanho da letra não viajam. */
const SO_DESTE_APARELHO = new Set<keyof Ajustes>(['tema', 'escala']);

function juntarAjustes(l: Ajustes, r: Ajustes, b: Ajustes): Ajustes {
  const a = { ...l } as Record<string, unknown>;
  for (const k of Object.keys(AJUSTES_PADRAO) as (keyof Ajustes)[]) {
    if (!SO_DESTE_APARELHO.has(k)) a[k] = tres(l[k], r[k], b[k], l[k]);
  }
  return a as Ajustes;
}

export function juntar(local: Dados, remoto: Dados | null, base: Dados | null, agora: Date): Dados {
  const conhecidas = juntarMarcas(remoto?.marcas ?? {}, base?.marcas ?? {}, local.marcas);
  const marcas = juntarMarcas(conhecidas, marcasNovas(local, base, conhecidas, agora));
  const apagado = (k: string) => !!marcas[k]?.apagado;
  const r = remoto ?? { ...local, cartoes: [], revisoes: [], escritas: [], enem: [], leituras: [], pessoas: [] };

  const cartoes = new Map(r.cartoes.map((c) => [c.id, c]));
  for (const c of local.cartoes) {
    const o = cartoes.get(c.id);
    if (!o) { cartoes.set(c.id, c); continue; }
    const t = (x: EstadoCartao) => x.card.last_review?.getTime() ?? 0;
    const novo = t(c) > t(o) ? c : o;
    cartoes.set(c.id, { ...novo, introduzidoEm: c.introduzidoEm < o.introduzidoEm ? c.introduzidoEm : o.introduzidoEm });
  }

  const leituras = new Map(r.leituras.map((x) => [x.id, x]));
  for (const x of local.leituras) if (!(leituras.get(x.id)?.em.getTime()! >= x.em.getTime())) leituras.set(x.id, x);

  const daqui = base ? local.pessoas : unirRepetidas(local.pessoas, r.pessoas);
  const [pl, pr, pb] = [porId(daqui), porId(r.pessoas), porId(base?.pessoas ?? [])];
  const pessoas = [...new Set([...pr.keys(), ...pl.keys()])]
    .map((id) => juntarPessoa(pl.get(id) ?? pr.get(id)!, pr.get(id) ?? pl.get(id)!, pb.get(id), apagado))
    // Uma ficha mudada depois de apagada no outro aparelho fica: é melhor sobrar do que perder.
    .filter((p) => !apagado(`pessoa:${p.id}`) || p.atualizadaEm > marcas[`pessoa:${p.id}`].em);

  return {
    cartoes: ordenar([...cartoes.values()], (c) => c.id),
    revisoes: somar(r.revisoes, local.revisoes, chaveRevisao),
    escritas: somar(r.escritas, local.escritas, chaveEscrita),
    enem: somar(r.enem, local.enem, chaveEnem, (a, b) => {
      const antes = base?.enem.find((x) => chaveEnem(x) === chaveEnem(a));
      const motivo = !a.motivo || !b.motivo ? a.motivo ?? b.motivo : tres(b.motivo, a.motivo, antes?.motivo, b.motivo);
      return motivo ? { ...a, motivo } : a;
    }),
    leituras: ordenar([...leituras.values()].filter((x) => !apagado(`leitura:${x.id}`) || x.em > marcas[`leitura:${x.id}`].em), (x) => x.id),
    pessoas: ordenar(pessoas, (p) => p.id),
    ajustes: juntarAjustes(local.ajustes, r.ajustes, base?.ajustes ?? AJUSTES_PADRAO),
    marcas,
  };
}

/** Para saber se vale enviar: ignora o que é só deste aparelho. */
export const mesmosDados = (a: Dados, b: Dados) => {
  const limpo = (d: Dados) => ({ ...d, ajustes: { ...d.ajustes, tema: null, escala: null } });
  return igual(limpo(a), limpo(b));
};
