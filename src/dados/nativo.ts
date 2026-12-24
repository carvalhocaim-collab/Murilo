// O que só existe no app Android (feito com Capacitor).

import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export const noAndroid = () => Capacitor.getPlatform() === 'android';

type Mensagens = {
  /** arquivo pequeno vem em base64; grande (vídeo) vem pelo caminho, e depois chama soltarArquivo */
  pegarArquivo(): Promise<{ dados?: string; caminho?: string }>;
  soltarArquivo(): Promise<void>;
  transcrever(o: { dados: string; extensao: string }): Promise<{ texto: string }>;
};
/** Prints e áudios: o que chega pelo Compartilhar e a transcrição feita no celular. */
export const mensagens = registerPlugin<Mensagens>('Mensagens');

export const arquivos = registerPlugin<{
  guardar(o: { nome: string; texto: string; tipo: string }): Promise<{ guardado: boolean }>;
  /** escolhe um arquivo uma vez e guarda a permissão de regravar nele */
  escolherDestino(o: { nome: string; tipo: string; texto?: string }): Promise<{ guardado: boolean; uri?: string; nome?: string }>;
  gravarEm(o: { uri: string; texto: string }): Promise<{ guardado: boolean }>;
}>('Arquivos');

/** Abre a tela do Android para escolher onde guardar. Devolve false se a pessoa desistiu. */
export async function guardarNoAndroid(nome: string, texto: string, tipo: string) {
  return (await arquivos.guardar({ nome, texto, tipo })).guardado;
}

type VozNativa = {
  listar(o: { linguas: string[] }): Promise<{ vozes: { nome: string; lang: string; rede: boolean }[]; linguas: string[] }>;
  falar(o: { leitura: number; itens: string[]; lang: string; taxa: number; voz?: string }): Promise<{ fim: 'terminou' | 'parou' }>;
  parar(): Promise<void>;
  instalar(): Promise<void>;
  addListener(evento: 'trecho', f: (e: { leitura: number; i: number }) => void): Promise<PluginListenerHandle>;
};
/** O leitor de texto do Android. Use pelas funções de voz.ts, que também servem o navegador. */
export const vozNativa = registerPlugin<VozNativa>('Voz');

type Ponte = {
  abrir(o: { texto: string; imagem?: string; esperar: boolean; /** abre o Claude sem a pergunta, para você ligar o chat anônimo e colar */ anonimo?: boolean }): Promise<void>;
  copiar(o: { texto: string }): Promise<void>;
  colar(): Promise<{ texto: string }>;
  encerrar(): Promise<void>;
  addListener(evento: 'resposta', f: (e: { texto: string }) => void): Promise<PluginListenerHandle>;
};
/** Leva a pergunta para o app do Claude e traz a resposta. Use pelas funções de ponteClaude.ts. */
export const ponte = registerPlugin<Ponte>('Ponte');
