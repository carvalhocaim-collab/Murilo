// Cópia de segurança cifrada com uma senha sua. Sem a senha, o arquivo não abre:
// serve para guardar a cópia fora do celular (Google Drive, e-mail) sem expor as fichas.
import { deBase64, paraBase64, passar } from './sincronia';

export const APP = 'centro-de-estudos-do-rascunho';
const ITERACOES = 310_000;
export const SENHA_MINIMA = 8;

export type ChaveCopia = { chave: string; sal: string; iteracoes: number };

async function derivar(senha: string, sal: Uint8Array<ArrayBuffer>, iteracoes: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteracoes }, base, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

/** Cria a chave da cópia a partir da senha. A chave fica no aparelho, para a cópia automática não pedir a senha toda vez. */
export async function chaveDaSenha(senha: string, iteracoes = ITERACOES): Promise<ChaveCopia> {
  if (senha.length < SENHA_MINIMA) throw new Error(`A senha precisa de pelo menos ${SENHA_MINIMA} caracteres.`);
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const k = await derivar(senha, sal, iteracoes);
  return { chave: paraBase64(new Uint8Array(await crypto.subtle.exportKey('raw', k))), sal: paraBase64(sal), iteracoes };
}

/** Cifra o texto da cópia (o JSON de exportar()). */
export async function cifrarCopia(texto: string, c: ChaveCopia, exportadoEm = new Date()): Promise<string> {
  const k = await crypto.subtle.importKey('raw', deBase64(c.chave), 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const claro = await passar(new TextEncoder().encode(texto), new CompressionStream('gzip'));
  const dados = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, claro));
  return JSON.stringify({ app: APP, cifrada: 1, exportadoEm, kdf: { nome: 'PBKDF2-SHA256', sal: c.sal, iteracoes: c.iteracoes }, iv: paraBase64(iv), dados: paraBase64(dados) });
}

export function ehCopiaCifrada(texto: string): boolean {
  try {
    const d = JSON.parse(texto);
    return d?.app === APP && d?.cifrada === 1;
  } catch {
    return false;
  }
}

/** Abre a cópia com a senha. Senha errada dá erro claro, e nada no aparelho muda. */
export async function decifrarCopia(texto: string, senha: string): Promise<string> {
  const d = JSON.parse(texto);
  const k = await derivar(senha, deBase64(d.kdf.sal), d.kdf.iteracoes);
  let claro: ArrayBuffer;
  try {
    claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deBase64(d.iv) }, k, deBase64(d.dados));
  } catch {
    throw new Error('Senha errada: a cópia não abriu. Nada foi mudado neste aparelho.');
  }
  return new TextDecoder().decode(await passar(new Uint8Array(claro), new DecompressionStream('gzip')));
}

const CHAVE = 'rascunho.copia.chave';

export function lerChaveCopia(): ChaveCopia | null {
  try {
    const c = JSON.parse(localStorage.getItem(CHAVE) ?? 'null');
    return c?.chave && c?.sal ? c : null;
  } catch {
    return null;
  }
}

export function guardarChaveCopia(c: ChaveCopia | null) {
  try {
    if (c) localStorage.setItem(CHAVE, JSON.stringify(c));
    else localStorage.removeItem(CHAVE);
  } catch { /* sem armazenamento */ }
}
