// Texto que chega de fora: pelo menu "Compartilhar" do celular (WhatsApp → Rascunho),
// no navegador ou no app Android. Vem na URL (?texto=…&de=…), é guardado só
// nesta sessão e a tela Responder com a Coruja o pega.

const CHAVE = 'rascunho.compartilhado';

export type Compartilhado = { texto: string; de?: string; /** tipo do print ou áudio que o app Android guardou, ou 'erro' */ arquivo?: string };

/** Chamado ao abrir o app. Se veio texto de fora, guarda e leva para Responder. */
export function receberCompartilhado(loc: Pick<Location, 'search' | 'hash' | 'pathname'> = location) {
  const q = new URLSearchParams(loc.search);
  const texto = [q.get('titulo'), q.get('texto'), q.get('link')].filter((x) => x && x.trim()).join('\n').trim();
  const arquivo = q.get('arquivo') || undefined;
  if (!texto && !arquivo) return false;
  const de = q.get('de')?.trim() || undefined;
  try { sessionStorage.setItem(CHAVE, JSON.stringify({ texto: texto.slice(0, 5000), de, arquivo })); } catch { /* sem armazenamento */ }
  history.replaceState(null, '', `${loc.pathname}#/responder`);
  return true;
}

/** Devolve o texto recebido uma única vez. */
export function pegarCompartilhado(): Compartilhado | null {
  try {
    const t = sessionStorage.getItem(CHAVE);
    if (!t) return null;
    sessionStorage.removeItem(CHAVE);
    return JSON.parse(t);
  } catch {
    return null;
  }
}
