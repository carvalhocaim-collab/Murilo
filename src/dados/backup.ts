import { openDB } from 'idb';
import { salvarArquivo } from './arquivo';
import { exportar } from './db';

/**
 * Cópias de segurança sem servidor:
 * - pede ao navegador para não apagar os dados do app sozinho (armazenamento persistente);
 * - lembra a data da última cópia e avisa quando passa de uma semana;
 * - no celular, "Guardar cópia" abre o menu de compartilhar (Google Drive, WhatsApp, e-mail);
 * - no computador (Chrome e Edge), dá para escolher um arquivo uma vez, e o app regrava
 *   a cópia nele sozinho sempre que você sai do app.
 */

const ULTIMA = 'rascunho.copia.ultima';
export const DIAS_PARA_AVISAR = 7;

export function ultimaCopia(): Date | null {
  try {
    const t = localStorage.getItem(ULTIMA);
    return t ? new Date(t) : null;
  } catch {
    return null;
  }
}

function marcarCopia(d = new Date()) {
  try {
    localStorage.setItem(ULTIMA, d.toISOString());
  } catch {
    /* sem armazenamento: segue */
  }
}

export function diasSemCopia(agora = new Date()): number | null {
  const u = ultimaCopia();
  return u ? Math.floor((agora.getTime() - u.getTime()) / 86400000) : null;
}

/** Pede armazenamento persistente. Devolve true se o navegador garantiu. */
export async function pedirPersistencia(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted?.()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

const nomeArquivo = () => `rascunho-copia-${new Date().toISOString().slice(0, 10)}.json`;

/** Baixa a cópia como arquivo. Devolve false se a pessoa desistiu; só marca a data quando a cópia saiu. */
export async function baixarCopia(): Promise<boolean> {
  const guardada = await salvarArquivo(nomeArquivo(), await exportar(), 'application/json');
  if (guardada) marcarCopia();
  return guardada;
}

/**
 * Guarda a cópia do jeito mais fácil do aparelho: no celular, abre o menu de compartilhar
 * (para mandar ao Drive, ao WhatsApp ou ao e-mail); onde não dá, baixa o arquivo.
 */
export async function guardarCopia(): Promise<'compartilhada' | 'baixada' | 'cancelada'> {
  const texto = await exportar();
  const arquivo = new File([texto], nomeArquivo(), { type: 'application/json' });
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
  if (nav.canShare?.({ files: [arquivo] }) && nav.share) {
    try {
      await nav.share({ files: [arquivo], title: 'Cópia do Centro de Estudos' });
      marcarCopia();
      return 'compartilhada';
    } catch (e) {
      if ((e as { name?: string })?.name === 'AbortError') return 'cancelada';
    }
  }
  return (await baixarCopia()) ? 'baixada' : 'cancelada';
}

// ---- Cópia automática num arquivo (File System Access API, computador) ----

type Permissao = 'granted' | 'denied' | 'prompt';
type Alca = FileSystemFileHandle & {
  queryPermission?: (o: { mode: 'readwrite' }) => Promise<Permissao>;
  requestPermission?: (o: { mode: 'readwrite' }) => Promise<Permissao>;
};
type JanelaComArquivo = Window & {
  showSaveFilePicker?: (o: { suggestedName: string; types: { description: string; accept: Record<string, string[]> }[] }) => Promise<Alca>;
};

export const temCopiaAutomatica = () => typeof (window as JanelaComArquivo).showSaveFilePicker === 'function';

const bancoAlca = () =>
  openDB('rascunho-copia', 1, {
    upgrade(db) {
      db.createObjectStore('alca');
    },
  });

export async function arquivoAutomatico(): Promise<Alca | null> {
  try {
    return ((await (await bancoAlca()).get('alca', 'arquivo')) as Alca | undefined) ?? null;
  } catch {
    return null;
  }
}

async function gravar(alca: Alca) {
  const w = await alca.createWritable();
  await w.write(await exportar());
  await w.close();
  marcarCopia();
}

/** Escolhe o arquivo da cópia automática e já grava a primeira cópia nele. */
export async function escolherArquivoAutomatico(): Promise<string | null> {
  const j = window as JanelaComArquivo;
  if (!j.showSaveFilePicker) return null;
  try {
    const alca = await j.showSaveFilePicker({
      suggestedName: 'rascunho-copia-automatica.json',
      types: [{ description: 'Cópia do Centro de Estudos', accept: { 'application/json': ['.json'] } }],
    });
    await (await bancoAlca()).put('alca', alca, 'arquivo');
    await gravar(alca);
    return alca.name;
  } catch {
    return null;
  }
}

export async function desligarArquivoAutomatico() {
  await (await bancoAlca()).delete('alca', 'arquivo');
}

let ultimaGravacao = 0;
/**
 * Regrava a cópia automática, no máximo a cada 5 minutos, se o navegador ainda
 * der permissão (ele pode pedir de novo depois de reiniciar).
 */
export async function copiaAutomatica(forcar = false): Promise<boolean> {
  if (!forcar && Date.now() - ultimaGravacao < 5 * 60000) return false;
  const alca = await arquivoAutomatico();
  if (!alca) return false;
  try {
    const p = (await alca.queryPermission?.({ mode: 'readwrite' })) ?? 'granted';
    if (p !== 'granted') return false;
    await gravar(alca);
    ultimaGravacao = Date.now();
    return true;
  } catch {
    return false;
  }
}

/** Pede de novo a permissão do arquivo (precisa de um toque do usuário). */
export async function reativarArquivoAutomatico(): Promise<boolean> {
  const alca = await arquivoAutomatico();
  if (!alca?.requestPermission) return false;
  try {
    return (await alca.requestPermission({ mode: 'readwrite' })) === 'granted' && (await copiaAutomatica(true));
  } catch {
    return false;
  }
}

/** Liga a cópia automática: grava ao sair do app (trocar de aba, minimizar, fechar). */
export function iniciarCopiaAutomatica() {
  pedirPersistencia();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') copiaAutomatica();
  });
}
