// O que só existe no app Android (feito com Capacitor).

import { Capacitor, registerPlugin } from '@capacitor/core';

export const noAndroid = () => Capacitor.getPlatform() === 'android';

const arquivos = registerPlugin<{ guardar(o: { nome: string; texto: string; tipo: string }): Promise<{ guardado: boolean }> }>('Arquivos');

/** Abre a tela do Android para escolher onde guardar. Devolve false se a pessoa desistiu. */
export async function guardarNoAndroid(nome: string, texto: string, tipo: string) {
  return (await arquivos.guardar({ nome, texto, tipo })).guardado;
}
