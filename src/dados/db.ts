// Armazenamento local (IndexedDB). Só sai do aparelho o que o usuário mandar (veja sincronia.ts).
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { EstadoCartao, RegistroRevisao } from './srs';
import type { Pessoa } from './relacoes';

/** 'guiada': resultado de uma aula guiada pela Coruja, em JSON. 'questionario': respostas do Me conhecer, em JSON. 'rascunho': escrita da área Filosofia do Rascunho. 'decisao': decisão sobre um conceito ou princípio, em JSON. 'redacao': redação do ENEM, em JSON. */
export type TipoEscrita = 'abertura' | 'fechamento' | 'exercicio' | 'leitura' | 'questionario' | 'rascunho' | 'decisao' | 'redacao' | 'guiada';

/** Cada salvamento é uma nova versão datada; nada é sobrescrito. */
export type Escrita = {
  id?: number;
  modulo: string;
  tipo: TipoEscrita;
  /** índice do exercício, quando tipo = 'exercicio' */
  indice: number;
  texto: string;
  em: Date;
};

/** Plano de rotina no formato "quando eu ___, às ___, eu estudo". */
export type Rotina = {
  /** dias da semana, 0 = domingo */
  dias: number[];
  hora: string; // "HH:MM"
  gatilho: string;
  minutos: number;
  criadaEm: Date;
};

export type EstadoLeitura = 'quero' | 'lendo' | 'lido';

/** Situação de um livro da Biblioteca. As anotações ficam em escritas (tipo 'leitura'). */
export type Leitura = { id: string; estado: EstadoLeitura; em: Date };

/** Por que errou uma questão do ENEM: ajuda a decidir o que treinar. */
export type MotivoErro = 'conteudo' | 'leitura' | 'interpretacao' | 'tempo' | 'chute';

/** Uma resposta a uma questão de treino do ENEM. */
export type RespostaEnem = {
  id?: number;
  questao: string;
  escolha: number;
  certa: boolean;
  segundos: number;
  em: Date;
  motivo?: MotivoErro;
};

export type Ajustes = {
  tema: 'auto' | 'claro' | 'escuro';
  escala: number;
  retencao: number;
  novosPorDia: number;
  rotina: Rotina | null;
  /** responder os cartões no caderno de papel em vez de digitar */
  caderno: boolean;
};

export const AJUSTES_PADRAO: Ajustes = { tema: 'auto', escala: 1, retencao: 0.9, novosPorDia: 8, rotina: null, caderno: false };

interface Esquema extends DBSchema {
  cartoes: { key: string; value: EstadoCartao };
  revisoes: { key: number; value: RegistroRevisao; indexes: { cartao: string } };
  escritas: { key: number; value: Escrita; indexes: { modulo: string } };
  ajustes: { key: string; value: Ajustes };
  leituras: { key: string; value: Leitura };
  pessoas: { key: string; value: Pessoa };
  enem: { key: number; value: RespostaEnem; indexes: { questao: string } };
}

const NOME = 'centro-de-estudos-do-rascunho';
let conexao: Promise<IDBPDatabase<Esquema>> | null = null;

/** true quando o navegador não deixou guardar dados e o app roda só na memória (nada fica salvo). */
export let soNaMemoria = false;

function abrir() {
  return openDB<Esquema>(NOME, 4, {
    upgrade(db, versaoAntiga) {
      if (versaoAntiga < 1) {
        db.createObjectStore('cartoes', { keyPath: 'id' });
        db.createObjectStore('revisoes', { keyPath: 'id', autoIncrement: true }).createIndex('cartao', 'cartao');
        db.createObjectStore('escritas', { keyPath: 'id', autoIncrement: true }).createIndex('modulo', 'modulo');
        db.createObjectStore('ajustes');
      }
      if (versaoAntiga < 2) db.createObjectStore('leituras', { keyPath: 'id' });
      if (versaoAntiga < 3) db.createObjectStore('pessoas', { keyPath: 'id' });
      if (versaoAntiga < 4) db.createObjectStore('enem', { keyPath: 'id', autoIncrement: true }).createIndex('questao', 'questao');
    },
  });
}

async function abrirComReserva() {
  try {
    if (typeof indexedDB === 'undefined') throw new Error('sem IndexedDB');
    return await Promise.race([
      abrir(),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error('IndexedDB não respondeu')), 4000)),
    ]);
  } catch {
    // Navegação privada ou página embutida sem armazenamento: usa um banco na memória.
    // Substitui indexedDB e as classes IDB* globais por uma versão que só vive na memória.
    await import('fake-indexeddb/auto');
    soNaMemoria = true;
    return abrir();
  }
}

export function banco() {
  conexao ??= abrirComReserva();
  return conexao;
}

export const ajustesDoBanco = (a: Ajustes | undefined): Ajustes => ({ ...AJUSTES_PADRAO, ...a });

export async function carregarTudo() {
  const db = await banco();
  const [cartoes, revisoes, escritas, ajustes, leituras] = await Promise.all([
    db.getAll('cartoes'),
    db.getAll('revisoes'),
    db.getAll('escritas'),
    db.get('ajustes', 'ajustes'),
    db.getAll('leituras'),
  ]);
  return { cartoes, revisoes, escritas, leituras, ajustes: ajustesDoBanco(ajustes) };
}

export async function salvarRevisao(estado: EstadoCartao, registro: RegistroRevisao | null) {
  const db = await banco();
  const tx = db.transaction(['cartoes', 'revisoes'], 'readwrite');
  await tx.objectStore('cartoes').put(estado);
  let id: number | undefined;
  if (registro) id = await tx.objectStore('revisoes').add(registro);
  await tx.done;
  return id;
}

export async function salvarEscrita(e: Escrita) {
  return (await banco()).add('escritas', e);
}

export async function salvarLeitura(l: Leitura) {
  await (await banco()).put('leituras', l);
}

export async function carregarPessoas() {
  await (semente ??= semearPessoas());
  return (await banco()).getAll('pessoas');
}

let semente: Promise<void> | null = null;
const nomeNormal = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

/**
 * Fichas que acompanham uma cópia do app (o arquivo relacoes-semente.json, que não fica no repositório).
 * Cada ficha entra uma vez só: se já existe alguém com o mesmo nome, as anotações novas se juntam às suas,
 * sem apagar nada. Sem o arquivo, não faz nada.
 */
async function semearPessoas() {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}relacoes-semente.json`, { cache: 'no-store' });
    if (!r.ok) return;
    const fichas = (await r.json()) as unknown[];
    if (!Array.isArray(fichas)) return;
    const { lerFicha, juntarFichas } = await import('./relacoes');
    const b = await banco();
    for (const f of fichas) {
      const nova = lerFicha(JSON.stringify(f));
      const marca = `semente-ficha:${nomeNormal(nova.nome)}`;
      if (localStorage.getItem(marca)) continue;
      const atual = (await b.getAll('pessoas')).find((x) => nomeNormal(x.nome) === nomeNormal(nova.nome));
      await b.put('pessoas', atual ? juntarFichas(atual, nova) : nova);
      localStorage.setItem(marca, new Date().toISOString());
    }
  } catch {
    // Sem semente (ou arquivo inválido): segue com o que já está no aparelho.
  }
}

export async function salvarPessoa(p: Pessoa) {
  await (await banco()).put('pessoas', p);
}

export async function apagarPessoa(id: string) {
  await (await banco()).delete('pessoas', id);
}

export async function carregarRespostasEnem() {
  return (await banco()).getAll('enem');
}

export async function salvarRespostaEnem(r: RespostaEnem) {
  return (await banco()).add('enem', r);
}

export async function mudarMotivoEnem(id: number, motivo: MotivoErro) {
  const db = await banco();
  const r = await db.get('enem', id);
  if (r) await db.put('enem', { ...r, motivo });
}

export async function salvarAjustes(a: Ajustes) {
  await (await banco()).put('ajustes', a, 'ajustes');
}

// ---- Cópia de segurança ----

export const VERSAO_COPIA = 1;

export async function exportar() {
  const dados = await carregarTudo();
  const pessoas = await carregarPessoas();
  const enem = await carregarRespostasEnem();
  return JSON.stringify({ app: 'centro-de-estudos-do-rascunho', versao: VERSAO_COPIA, exportadoEm: new Date(), ...dados, pessoas, enem }, null, 1);
}

const CAMPOS_DATA = new Set(['due', 'last_review', 'introduzidoEm', 'em', 'exportadoEm', 'criadaEm', 'atualizadaEm', 'conferidaEm']);

export const comDatas = (texto: string) =>
  JSON.parse(texto, (k, v) => (CAMPOS_DATA.has(k) && typeof v === 'string' ? new Date(v) : v));

export function lerCopia(texto: string) {
  const d = comDatas(texto);
  if (d?.app !== 'centro-de-estudos-do-rascunho') throw new Error('Este arquivo não é uma cópia do Centro de Estudos do Rascunho.');
  if (!Array.isArray(d.cartoes) || !Array.isArray(d.revisoes) || !Array.isArray(d.escritas))
    throw new Error('A cópia está incompleta.');
  d.leituras ??= []; // cópias antigas não têm leituras
  d.pessoas ??= []; // nem pessoas
  d.enem ??= []; // nem respostas do ENEM
  return d as {
    cartoes: EstadoCartao[]; revisoes: RegistroRevisao[]; escritas: Escrita[]; leituras: Leitura[]; pessoas: Pessoa[]; enem: RespostaEnem[]; ajustes: Ajustes; exportadoEm: Date;
  };
}

/** Substitui todos os dados do aparelho pelos da cópia. */
export async function importar(texto: string) {
  const d = lerCopia(texto);
  const db = await banco();
  const tx = db.transaction(['cartoes', 'revisoes', 'escritas', 'ajustes', 'leituras', 'pessoas', 'enem'], 'readwrite');
  await Promise.all([
    tx.objectStore('enem').clear(),
    tx.objectStore('pessoas').clear(),
    tx.objectStore('cartoes').clear(),
    tx.objectStore('revisoes').clear(),
    tx.objectStore('escritas').clear(),
    tx.objectStore('leituras').clear(),
  ]);
  for (const l of d.leituras) await tx.objectStore('leituras').put(l);
  for (const p of d.pessoas) await tx.objectStore('pessoas').put(p);
  for (const r of d.enem) await tx.objectStore('enem').put(r);
  for (const c of d.cartoes) await tx.objectStore('cartoes').put(c);
  for (const r of d.revisoes) await tx.objectStore('revisoes').put(r);
  for (const e of d.escritas) await tx.objectStore('escritas').put(e);
  await tx.objectStore('ajustes').put({ ...AJUSTES_PADRAO, ...d.ajustes }, 'ajustes');
  await tx.done;
}

export async function apagarTudo() {
  const db = await banco();
  const lojas = ['cartoes', 'revisoes', 'escritas', 'ajustes', 'leituras', 'pessoas', 'enem'] as const;
  const tx = db.transaction([...lojas], 'readwrite');
  await Promise.all(lojas.map((s) => tx.objectStore(s).clear()));
  await tx.done;
}
