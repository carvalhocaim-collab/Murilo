import { guardarNoAndroid, noAndroid } from './nativo';

/**
 * Entrega um arquivo ao usuário. No navegador, baixa. No app Android, que não sabe baixar,
 * abre a tela do aparelho para escolher onde guardar. Devolve false se a pessoa desistiu
 * e dá erro se o arquivo não foi gravado: quem chama só pode dizer "guardado" quando volta true.
 */
export async function salvarArquivo(nome: string, texto: string, tipo: string): Promise<boolean> {
  if (noAndroid()) return guardarNoAndroid(nome, texto, tipo);
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}
