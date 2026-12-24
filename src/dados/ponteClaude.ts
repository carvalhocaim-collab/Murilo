// A IA do app usa só o Claude que você já assina. Um app de fora não pode entrar na sua conta
// (regra da Anthropic), então a pergunta vai pronta para o app do Claude e você traz a resposta de volta.
// Quando o app está aberto dentro do Claude (a prévia), nada disto é preciso: veja iaDoClaude, em coruja.ts.

import { noAndroid, ponte } from './nativo';

export type Imagem = { tipo: 'image/jpeg'; dados: string };
type Msg = { role: 'user' | 'assistant'; content: string };
export type PedidoAoClaude = {
  id: number;
  texto: string;
  imagem?: Imagem;
  /** 'nada': a conversa continua no Claude, sem trazer a resposta */
  volta: 'texto' | 'json' | 'nada';
};

let contador = 0;
let atual: (PedidoAoClaude & { resolver: (t: string) => void; desistir: () => void }) | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

export const pedidoAtual = (): PedidoAoClaude | null => atual;
export function acompanharPedido(f: () => void) {
  ouvintes.add(f);
  return () => { ouvintes.delete(f); };
}

/** O chat do Claude começa do zero a cada pergunta: a conversa inteira vai num texto só. */
export function juntarConversa(msgs: Msg[]): string {
  if (msgs.length <= 1) return msgs[0]?.content ?? '';
  const resto = msgs.slice(1).map((m) => `${m.role === 'assistant' ? 'Você respondeu' : 'Ele escreveu'}:\n${m.content}`).join('\n\n');
  return `${msgs[0].content}\n\n---\nA conversa continuou assim:\n\n${resto}\n\n---\nResponda agora só à última mensagem.`;
}

/** Por que o texto colado não serve, ou null se serve. */
export function problemaDaResposta(resposta: string, p: Pick<PedidoAoClaude, 'texto' | 'volta'>): string | null {
  const limpo = (t: string) => t.replace(/\s+/g, ' ').trim();
  const r = limpo(resposta);
  if (!r) return 'Não achei nenhum texto copiado. No Claude, toque em copiar embaixo da resposta.';
  if (r === limpo(p.texto)) return 'O que está copiado ainda é a pergunta. No Claude, toque em copiar embaixo da resposta.';
  if (p.volta === 'json' && !/\{[\s\S]*\}/.test(resposta)) return 'Esse texto não é a resposta que o app espera. No Claude, copie a resposta inteira.';
  return null;
}

function abrirPedido(texto: string, volta: PedidoAoClaude['volta'], imagem?: Imagem, sinal?: AbortSignal): Promise<string> {
  atual?.desistir();
  return new Promise((ok, erro) => {
    const id = ++contador;
    const fechar = () => {
      sinal?.removeEventListener('abort', desistir);
      if (atual?.id === id) {
        atual = null;
        if (noAndroid()) void ponte.encerrar();
        avisar();
      }
    };
    const desistir = () => {
      fechar();
      erro(new DOMException('Você fechou antes de trazer a resposta.', 'AbortError'));
    };
    if (sinal?.aborted) return desistir();
    sinal?.addEventListener('abort', desistir);
    atual = { id, texto, volta, imagem, desistir, resolver: (t) => { fechar(); ok(t.trim()); } };
    avisar();
  });
}

/** Mostra o pedido na tela e espera a resposta colada. Desistir é um AbortError. */
export const perguntarNoClaude = (input: string | Msg[], o: { json?: boolean; imagem?: Imagem; signal?: AbortSignal } = {}) =>
  abrirPedido(typeof input === 'string' ? input : juntarConversa(input), o.json ? 'json' : 'texto', o.imagem, o.signal);

/** Leva um texto para continuar no Claude, sem volta. */
export const continuarNoClaude = (texto: string) => { abrirPedido(texto, 'nada').catch(() => { /* fechou a janela */ }); };

export const desistirDoPedido = () => atual?.desistir();

/** Entrega a resposta. Devolve o problema, se ela não servir. */
export function entregarResposta(texto: string): string | null {
  if (!atual) return null;
  const problema = problemaDaResposta(texto, atual);
  if (!problema) atual.resolver(texto);
  return problema;
}

const CHAVE_ANONIMO = 'ponte-anonimo';
/** Preferência: abrir o Claude pronto para um chat anônimo (que não fica no histórico). */
export const querAnonimo = () => { try { return localStorage.getItem(CHAVE_ANONIMO) === '1'; } catch { return false; } };
export const guardarAnonimo = (v: boolean) => { try { localStorage.setItem(CHAVE_ANONIMO, v ? '1' : '0'); } catch { /* sem armazenamento */ } };

/**
 * Copia a pergunta e abre o Claude com ela. No modo anônimo, o Claude abre sem a pergunta:
 * não há link documentado que abra um chat anônimo, então você toca no fantasma e cola.
 */
export async function abrirNoClaude(p: PedidoAoClaude, anonimo = false) {
  if (noAndroid()) return void (await ponte.abrir({ texto: p.texto, imagem: p.imagem?.dados, esperar: p.volta !== 'nada', anonimo: anonimo && !p.imagem }));
  // A janela abre antes da cópia terminar: depois de uma espera, o navegador a bloquearia.
  const copia = navigator.clipboard.writeText(p.texto);
  window.open('https://claude.ai/new', '_blank', 'noopener');
  await copia;
}

export async function copiarPergunta(texto: string) {
  if (noAndroid()) await ponte.copiar({ texto });
  else await navigator.clipboard.writeText(texto);
}

export const lerCopiado = async () => (noAndroid() ? (await ponte.colar()).texto : navigator.clipboard.readText());

/** No Android, a resposta também pode voltar pelo Compartilhar. */
export function ouvirCompartilhada(f: (texto: string) => void) {
  if (!noAndroid()) return () => {};
  const h = ponte.addListener('resposta', (e) => f(e.texto));
  return () => { void h.then((x) => x.remove()); };
}
