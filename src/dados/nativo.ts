// O que só existe no app Android (feito com Capacitor).

import { Capacitor, registerPlugin } from '@capacitor/core';

export const noAndroid = () => Capacitor.getPlatform() === 'android';

type Mensagens = {
  pegarArquivo(): Promise<{ dados?: string }>;
  transcrever(o: { dados: string; extensao: string }): Promise<{ texto: string }>;
};
/** Prints e áudios: o que chega pelo Compartilhar e a transcrição feita no celular. */
export const mensagens = registerPlugin<Mensagens>('Mensagens');

const arquivos = registerPlugin<{ guardar(o: { nome: string; texto: string; tipo: string }): Promise<{ guardado: boolean }> }>('Arquivos');

/** Abre a tela do Android para escolher onde guardar. Devolve false se a pessoa desistiu. */
export async function guardarNoAndroid(nome: string, texto: string, tipo: string) {
  return (await arquivos.guardar({ nome, texto, tipo })).guardado;
}
