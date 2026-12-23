// A voz do aparelho, igual para o app inteiro: no Android, o leitor de texto do celular; no navegador, o speechSynthesis.

import { noAndroid, vozNativa } from './nativo';

export type Voz = { nome: string; lang: string; /** só fala com internet */ rede: boolean };
export type FimDaFala = 'terminou' | 'parou' | 'falhou';
type Opcoes = { taxa?: number; voz?: string; aoTrecho?: (i: number) => void };

const sintese = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined);
const raiz = (lang: string) => lang.slice(0, 2).toLowerCase();

export const temVoz = () => noAndroid() || !!sintese();

// ---- Texto pronto para ler ----

/** Tira as marcas que a voz leria errado: negrito, traço de lista e, no russo, o acento que mostra a sílaba tônica. */
export function limparFala(texto: string, lang: string) {
  const t = texto.replace(/\*\*/g, '').replace(/^- /gm, '');
  return raiz(lang) === 'ru' ? t.normalize('NFD').replace(/\u0301/g, '').normalize('NFC') : t;
}

/** Corta um texto longo em trechos de frases inteiras: as vozes têm limite de tamanho. */
export function dividirFala(texto: string, max = 350): string[] {
  const trechos: string[] = [];
  let atual = '';
  for (const frase of texto.split(/(?<=[.!?…;])\s+|\n+/)) {
    let resto = frase.trim();
    if (atual && atual.length + 1 + resto.length > max) {
      trechos.push(atual);
      atual = '';
    }
    while (resto.length > max) {
      const espaco = resto.lastIndexOf(' ', max);
      const corte = espaco > 0 ? espaco : max;
      trechos.push(resto.slice(0, corte));
      resto = resto.slice(corte).trim();
    }
    if (resto) atual = atual ? `${atual} ${resto}` : resto;
  }
  if (atual) trechos.push(atual);
  return trechos;
}

// ---- Vozes instaladas ----

const LINGUAS = ['en-US', 'ru-RU', 'pt-BR'];
let vozes: Voz[] | null = null;
let faladas = new Set<string>();
const falharam = new Set<string>();
const avisar = new Set<() => void>();
let ligado = false;

async function carregar() {
  if (noAndroid()) {
    const r = await vozNativa.listar({ linguas: LINGUAS }).catch(() => ({ vozes: [], linguas: [] }));
    // "en-US-language" é só um apelido da voz padrão
    vozes = r.vozes.filter((v) => !v.nome.endsWith('-language'));
    faladas = new Set(r.linguas.map(raiz));
  } else {
    const lista = sintese()?.getVoices() ?? [];
    // o navegador entrega a lista vazia até carregar
    if (!lista.length) return;
    vozes = lista.map((v) => ({ nome: v.name, lang: v.lang.replace('_', '-'), rede: !v.localService }));
    faladas = new Set(vozes.map((v) => raiz(v.lang)));
  }
  falharam.clear();
  avisar.forEach((f) => f());
}

/** Chama f quando a lista de vozes muda, como depois de instalar uma. */
export function acompanharVozes(f: () => void) {
  avisar.add(f);
  if (!ligado) {
    ligado = true;
    sintese()?.addEventListener?.('voiceschanged', () => void carregar());
    if (noAndroid()) document.addEventListener('visibilitychange', () => { if (!document.hidden) void carregar(); });
    void carregar();
  }
  return () => { avisar.delete(f); };
}

/** true/false quando o aparelho já disse se fala essa língua; undefined enquanto não sabe. */
export function falaLingua(lang: string): boolean | undefined {
  if (!temVoz()) return false;
  if (falharam.has(raiz(lang))) return false;
  return vozes ? faladas.has(raiz(lang)) : undefined;
}

/** As vozes de uma língua, de preferência as que funcionam sem internet. */
export function vozesDe(lang: string): Voz[] {
  const todas = (vozes ?? []).filter((v) => raiz(v.lang) === raiz(lang));
  const locais = todas.filter((v) => !v.rede);
  return locais.length ? locais : todas;
}

// ---- Falar ----

let leitura = 0;
let aoPararWeb: (() => void) | undefined;

/** Lê os itens em ordem. Uma leitura nova interrompe a anterior. */
export async function falarItens(itens: string[], lang: string, opcoes: Opcoes = {}): Promise<FimDaFala> {
  const lista = itens.map((t) => limparFala(t, lang).trim());
  if (!temVoz() || !lista.some(Boolean)) return 'falhou';
  const esta = ++leitura;
  const fim = await (noAndroid() ? falarNoAndroid(lista, lang, opcoes, esta) : falarNoNavegador(lista, lang, opcoes));
  const antes = falharam.size;
  if (fim === 'falhou') falharam.add(raiz(lang));
  if (fim === 'terminou') falharam.delete(raiz(lang));
  if (falharam.size !== antes) avisar.forEach((f) => f());
  return fim;
}

async function falarNoAndroid(itens: string[], lang: string, { taxa = 1, voz, aoTrecho }: Opcoes, esta: number): Promise<FimDaFala> {
  const escuta = aoTrecho && vozNativa.addListener('trecho', (e) => { if (e.leitura === esta) aoTrecho(e.i); });
  try {
    return (await vozNativa.falar({ leitura: esta, itens, lang, taxa, voz })).fim;
  } catch {
    return 'falhou';
  } finally {
    void escuta?.then((h) => h.remove());
  }
}

function falarNoNavegador(itens: string[], lang: string, { taxa = 1, voz, aoTrecho }: Opcoes): Promise<FimDaFala> {
  const s = sintese()!;
  parar();
  const lista = s.getVoices();
  const tag = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase();
  const escolhida = lista.find((v) => v.name === voz)
    ?? lista.find((v) => tag(v) === lang.toLowerCase())
    ?? lista.find((v) => raiz(tag(v)) === raiz(lang));
  return new Promise((resolver) => {
    // cancel() avisa a leitura antiga só depois que a nova começou: quem termina é a própria parada.
    const terminar = (fim: FimDaFala) => {
      if (aoPararWeb === interromper) aoPararWeb = undefined;
      resolver(fim);
    };
    const interromper = () => terminar('parou');
    aoPararWeb = interromper;
    itens.forEach((texto, i) => {
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = lang;
      u.rate = taxa;
      if (escolhida) u.voice = escolhida;
      u.onstart = () => { if (aoPararWeb === interromper) aoTrecho?.(i); };
      if (i === itens.length - 1) u.onend = () => terminar('terminou');
      u.onerror = (e) => {
        if (aoPararWeb !== interromper) return;
        s.cancel();
        terminar(e.error === 'canceled' || e.error === 'interrupted' || e.error === 'not-allowed' ? 'parou' : 'falhou');
      };
      s.speak(u);
    });
  });
}

/** Lê um texto em voz alta, devagar por padrão, para quem está aprendendo a língua. */
export function falar(texto: string, lang: string, taxa = 0.8) {
  return falarItens(dividirFala(texto), lang, { taxa });
}

export function parar() {
  if (noAndroid()) {
    void vozNativa.parar();
    return;
  }
  aoPararWeb?.();
  sintese()?.cancel();
}

/** Abre a tela do Android onde se baixam vozes. */
export const instalarVozes = () => vozNativa.instalar();
