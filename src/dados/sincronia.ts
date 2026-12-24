// Sincronização entre aparelhos sem servidor próprio.
//
// Os dados vão cifrados para um gist secreto na conta do GitHub do usuário. A chave que abre os dados
// nunca vai para o GitHub: ela fica nos aparelhos, dentro do código que se copia de um para o outro.
// Cada sincronização baixa o que está lá, junta com o que está aqui (veja juntar.ts) e envia o resultado.

import { openDB } from 'idb';
import { ajustesDoBanco, banco, carregarPessoas, comDatas, soNaMemoria } from './db';
import { chaveEnem, chaveEscrita, chaveRevisao, estavel, juntar, mesmosDados, type Dados } from './juntar';

export type Codigo = { token: string; gist: string; chave: string };

const GUARDA = 'rascunho.sincronia';
const ULTIMA = 'rascunho.sincronia.ultima';
const API = 'https://api.github.com/gists';
/** A API devolve até 1 MB por arquivo, então os dados vão em partes menores. */
const PARTE = 700_000;
export const SINCRONIZOU = 'rascunho:sincronizou';

/** Página do GitHub que já abre com a permissão certa marcada. */
export const CRIAR_TOKEN =
  'https://github.com/settings/personal-access-tokens/new?name=Rascunho&description=Sincronizar%20o%20app%20Rascunho&expires_in=none&gists=write';

// ---- Bytes, compressão e cifra ----

export function paraBase64(b: Uint8Array) {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
export const deBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function passar(b: Uint8Array<ArrayBuffer>, t: CompressionStream | DecompressionStream) {
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
}
const chaveCifra = (chave: string) => crypto.subtle.importKey('raw', deBase64(chave), 'AES-GCM', false, ['encrypt', 'decrypt']);

export const novaChave = () => paraBase64(crypto.getRandomValues(new Uint8Array(32)));

export async function cifrar(texto: string, chave: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const claro = await passar(new TextEncoder().encode(texto), new CompressionStream('gzip'));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chaveCifra(chave), claro));
  const tudo = new Uint8Array(12 + c.length);
  tudo.set(iv);
  tudo.set(c, 12);
  return paraBase64(tudo);
}

export async function decifrar(cifrado: string, chave: string) {
  const b = deBase64(cifrado);
  let claro: ArrayBuffer;
  try {
    claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await chaveCifra(chave), b.slice(12));
  } catch {
    throw new ErroSincronia('O código não abre os dados guardados. Copie de novo o código do outro aparelho.');
  }
  return new TextDecoder().decode(await passar(new Uint8Array(claro), new DecompressionStream('gzip')));
}

// ---- Código que liga os aparelhos ----

const PREFIXO = 'RASCUNHO1.';
export const escreverCodigo = (c: Codigo) => PREFIXO + btoa(JSON.stringify([c.token, c.gist, c.chave]));

export function lerCodigo(texto: string): Codigo | null {
  const t = texto.replace(/\s+/g, '');
  if (!t.startsWith(PREFIXO)) return null;
  try {
    const l = JSON.parse(atob(t.slice(PREFIXO.length))) as unknown[];
    if (l.length !== 3 || !l.every((x) => typeof x === 'string' && x)) return null;
    const [token, gist, chave] = l as string[];
    return /^[0-9a-f]+$/i.test(gist) && deBase64(chave).length === 32 ? { token, gist, chave } : null;
  } catch {
    return null;
  }
}

export function lerSincronia(): Codigo | null {
  try {
    return lerCodigo(localStorage.getItem(GUARDA) ?? '');
  } catch {
    return null;
  }
}
export function ultimaSincronia(): Date | null {
  try {
    const t = localStorage.getItem(ULTIMA);
    return t ? new Date(t) : null;
  } catch {
    return null;
  }
}

// ---- GitHub ----

export class ErroSincronia extends Error {}

async function github(token: string, caminho: string, corpo?: { metodo: 'POST' | 'PATCH'; dados: unknown }) {
  let r: Response;
  try {
    r = await fetch(API + caminho, {
      method: corpo?.metodo ?? 'GET',
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', ...(corpo ? { 'Content-Type': 'application/json' } : {}) },
      body: corpo && JSON.stringify(corpo.dados),
    });
  } catch {
    throw new ErroSincronia('Não deu para falar com o GitHub. Confira a internet; o app tenta de novo depois.');
  }
  if (r.ok) return r.json();
  if (r.status === 401) throw new ErroSincronia('O GitHub não aceitou o token. Ele pode ter sido apagado ou ter vencido.');
  if (r.status === 404 && caminho) throw new ErroSincronia('Os dados guardados no GitHub não foram encontrados. O gist pode ter sido apagado.');
  if (r.status === 403 || r.status === 404) throw new ErroSincronia('O GitHub recusou. Confira se o token tem a permissão “Gists” para ler e escrever.');
  throw new ErroSincronia(`O GitHub respondeu com o erro ${r.status}. O app tenta de novo depois.`);
}

type Arquivos = Record<string, { content?: string; truncated?: boolean } | null>;
const nomeParte = (i: number) => `rascunho-${String(i).padStart(3, '0')}.txt`;

function emPartes(cifrado: string, existentes: Arquivos = {}) {
  const partes = cifrado.match(new RegExp(`.{1,${PARTE}}`, 'g')) ?? [];
  const files: Record<string, { content: string } | null> = {};
  // Cada parte diz a qual envio pertence: assim nunca se juntam pedaços de envios diferentes.
  const envio = paraBase64(crypto.getRandomValues(new Uint8Array(6)));
  partes.forEach((p, i) => { files[nomeParte(i)] = { content: `${envio} ${partes.length}\n${p}` }; });
  for (const n of Object.keys(existentes)) if (/^rascunho-\d{3}\.txt$/.test(n) && !files[n]) files[n] = null;
  return files;
}

function dasPartes(files: Arquivos) {
  const partes = Object.keys(files).filter((n) => /^rascunho-\d{3}\.txt$/.test(n)).sort().map((n) => files[n]);
  const lidas = partes.map((p) => (p?.truncated ? null : /^(\S+) (\d+)\n([\s\S]+)$/.exec(p?.content ?? '')));
  const [p0] = lidas;
  if (!p0 || lidas.length !== +p0[2] || lidas.some((l) => l?.[1] !== p0[1])) {
    throw new ErroSincronia('Os dados no GitHub vieram incompletos. Nada foi mudado; o app tenta de novo depois.');
  }
  return lidas.map((l) => l![3].trim()).join('');
}

// ---- Dados deste aparelho ----

/** A base fica num banco à parte, para não entrar na cópia de segurança. */
const bancoBase = () => openDB('rascunho-sincronia', 1, { upgrade(db) { db.createObjectStore('base'); } });
const lerBase = async () => ((await (await bancoBase()).get('base', 'base')) as Dados | undefined) ?? null;
/** Sem a base, a próxima sincronização só soma: nada que falte aqui conta como apagado. */
export const esquecerBase = async () => { await (await bancoBase()).delete('base', 'base'); };

const LOJAS = ['cartoes', 'revisoes', 'escritas', 'ajustes', 'leituras', 'pessoas', 'enem'] as const;

/** Junta e grava numa transação só: uma resposta dada durante a sincronização não se perde. */
async function juntarNoBanco(remoto: Dados | null, base: Dados | null) {
  await carregarPessoas();
  const tx = (await banco()).transaction([...LOJAS], 'readwrite');
  const [cartoes, revisoes, escritas, leituras, pessoas, enem, ajustes] = await Promise.all([
    tx.objectStore('cartoes').getAll(), tx.objectStore('revisoes').getAll(), tx.objectStore('escritas').getAll(),
    tx.objectStore('leituras').getAll(), tx.objectStore('pessoas').getAll(), tx.objectStore('enem').getAll(),
    tx.objectStore('ajustes').get('ajustes'),
  ]);
  const local: Dados = { cartoes, revisoes, escritas, leituras, pessoas, enem, ajustes: ajustesDoBanco(ajustes), marcas: {} };
  const novo = juntar(local, remoto, base, new Date());
  const escritasFeitas: Promise<unknown>[] = [];
  let mudou = false;
  const faz = (p: Promise<unknown>) => { mudou = true; escritasFeitas.push(p); };

  for (const nome of ['cartoes', 'leituras', 'pessoas'] as const) {
    const loja = tx.objectStore(nome);
    const antes = new Map(local[nome].map((x) => [x.id, estavel(x)]));
    for (const x of novo[nome]) {
      if (antes.get(x.id) !== estavel(x)) faz(loja.put(x as never));
      antes.delete(x.id);
    }
    for (const id of antes.keys()) faz(loja.delete(id));
  }
  const tenho = { revisoes: new Set(revisoes.map(chaveRevisao)), escritas: new Set(escritas.map(chaveEscrita)) };
  for (const x of novo.revisoes) if (!tenho.revisoes.has(chaveRevisao(x))) faz(tx.objectStore('revisoes').add(x));
  for (const x of novo.escritas) if (!tenho.escritas.has(chaveEscrita(x))) faz(tx.objectStore('escritas').add(x));
  const respostas = new Map(enem.map((x) => [chaveEnem(x), x]));
  for (const x of novo.enem) {
    const meu = respostas.get(chaveEnem(x));
    if (!meu) faz(tx.objectStore('enem').add(x));
    else if (meu.motivo !== x.motivo) faz(tx.objectStore('enem').put({ ...x, id: meu.id }));
  }
  if (estavel(local.ajustes) !== estavel(novo.ajustes)) faz(tx.objectStore('ajustes').put(novo.ajustes, 'ajustes'));
  await Promise.all([...escritasFeitas, tx.done]);
  return { novo, mudou };
}

// ---- Sincronizar ----

const VERSAO = 1;
const embrulhar = (d: Dados) => JSON.stringify({ app: 'rascunho-sincronia', versao: VERSAO, ...d });
function desembrulhar(texto: string): Dados {
  const { app, versao, ...d } = comDatas(texto) as Dados & { app: string; versao: number };
  if (app !== 'rascunho-sincronia') throw new ErroSincronia('Os dados no GitHub não são do Rascunho.');
  if (versao > VERSAO) throw new ErroSincronia('O outro aparelho usa uma versão mais nova do app. Atualize este para sincronizar.');
  return d;
}

let emCurso: Promise<void> | null = null;

/** Uma sincronização por vez: quem chamar durante uma recebe a mesma. */
export function sincronizar(c = lerSincronia()): Promise<void> {
  if (!c) return Promise.resolve();
  emCurso ??= rodar(c).finally(() => { emCurso = null; });
  return emCurso;
}

async function rodar(c: Codigo) {
  await banco();
  if (soNaMemoria) throw new ErroSincronia('Este navegador não está guardando dados, então não dá para sincronizar aqui.');
  const gist = (await github(c.token, `/${c.gist}`)) as { files: Arquivos };
  const remoto = desembrulhar(await decifrar(dasPartes(gist.files), c.chave));
  const { novo, mudou } = await juntarNoBanco(remoto, await lerBase());
  // Avisa as telas antes de enviar: se o envio falhar, o que chegou já está aqui.
  if (mudou) window.dispatchEvent(new Event(SINCRONIZOU));
  if (!mesmosDados(novo, remoto)) {
    await github(c.token, `/${c.gist}`, { metodo: 'PATCH', dados: { files: emPartes(await cifrar(embrulhar(novo), c.chave), gist.files) } });
  }
  await (await bancoBase()).put('base', novo, 'base');
  localStorage.setItem(ULTIMA, new Date().toISOString());
}

/** Primeiro aparelho: cria o gist secreto com os dados daqui. */
export async function criarSincronia(token: string): Promise<Codigo> {
  await banco();
  if (soNaMemoria) throw new ErroSincronia('Este navegador não está guardando dados, então não dá para sincronizar aqui.');
  await esquecerBase();
  const chave = novaChave();
  const { novo } = await juntarNoBanco(null, null);
  const g = (await github(token.trim(), '', {
    metodo: 'POST',
    dados: { description: 'Rascunho: dados cifrados da sincronização. Não apague.', public: false, files: emPartes(await cifrar(embrulhar(novo), chave)) },
  })) as { id: string };
  const c = { token: token.trim(), gist: g.id, chave };
  localStorage.setItem(GUARDA, escreverCodigo(c));
  await (await bancoBase()).put('base', novo, 'base');
  localStorage.setItem(ULTIMA, new Date().toISOString());
  return c;
}

/** Outro aparelho: entra com o código. Só fica ligado se a primeira sincronização der certo. */
export async function entrarNaSincronia(c: Codigo) {
  await esquecerBase();
  await sincronizar(c);
  localStorage.setItem(GUARDA, escreverCodigo(c));
}

export async function desligarSincronia() {
  localStorage.removeItem(GUARDA);
  localStorage.removeItem(ULTIMA);
  await emCurso?.catch(() => {});
  await esquecerBase();
}

/** Sincroniza ao abrir, ao voltar para o app, ao sair dele e a cada 5 minutos de uso. */
export function iniciarSincronia() {
  let ultimaVez = 0;
  const tentar = (espera: number) => {
    if (!lerSincronia() || Date.now() - ultimaVez < espera) return;
    ultimaVez = Date.now();
    sincronizar().catch(() => { /* sem internet: tenta na próxima; o erro aparece em Ajustes */ });
  };
  tentar(0);
  document.addEventListener('visibilitychange', () => tentar(document.visibilityState === 'hidden' ? 5_000 : 60_000));
  window.addEventListener('online', () => tentar(0));
  setInterval(() => { if (document.visibilityState === 'visible') tentar(60_000); }, 5 * 60_000);
}
