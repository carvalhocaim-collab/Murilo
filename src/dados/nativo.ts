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

const arquivos = registerPlugin<{ guardar(o: { nome: string; texto: string; tipo: string }): Promise<{ guardado: boolean }> }>('Arquivos');

/** Abre a tela do Android para escolher onde guardar. Devolve false se a pessoa desistiu. */
export async function guardarNoAndroid(nome: string, texto: string, tipo: string) {
  return (await arquivos.guardar({ nome, texto, tipo })).guardado;
}

/** Passa ao Android só os nomes das fichas, para ele saber de quem avisar. */
export function sincronizarNomes(nomes: string[]) {
  if (!noAndroid()) return;
  plugin.definirPessoas({ nomes }).catch(() => { /* app antigo sem o plugin */ });
}
