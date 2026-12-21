// O app Android (feito com Capacitor) traz a leitura dos avisos do WhatsApp.
// No navegador, nada disso existe e as funções não fazem nada.

import { Capacitor, registerPlugin } from '@capacitor/core';

export type EstadoAvisos = { podeLer: boolean; podeAvisar: boolean; ligado: boolean; grupos: boolean };

type Plugin = {
  estado(): Promise<EstadoAvisos>;
  abrirPermissao(): Promise<void>;
  ligar(o: { ligado: boolean; grupos?: boolean }): Promise<EstadoAvisos>;
  definirPessoas(o: { nomes: string[] }): Promise<void>;
};

export const noAndroid = () => Capacitor.getPlatform() === 'android';

const plugin = registerPlugin<Plugin>('CorujaNotificacoes');

export const avisos = {
  estado: () => plugin.estado(),
  abrirPermissao: () => plugin.abrirPermissao(),
  ligar: (ligado: boolean, grupos?: boolean) => plugin.ligar({ ligado, grupos }),
};

/** Passa ao Android só os nomes das fichas, para ele saber de quem avisar. */
export function sincronizarNomes(nomes: string[]) {
  if (!noAndroid()) return;
  plugin.definirPessoas({ nomes }).catch(() => { /* app antigo sem o plugin */ });
}
