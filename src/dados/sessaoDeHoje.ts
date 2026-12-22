/** Divide os minutos do plano entre os passos da sessão de hoje. A soma é sempre o total escolhido. */
export function dividirSessao(minutos: number, vencidas: number) {
  const treino = minutos >= 25 ? 5 : 3;
  // Matemática entra todo dia, com cerca de um quarto do tempo.
  const matematica = Math.min(15, Math.max(4, Math.round(minutos * 0.27)));
  const revisoes = Math.min(Math.round(minutos * 0.3), Math.max(vencidas ? 2 : 0, Math.ceil(vencidas * 0.75)));
  const resto = Math.max(2, minutos - treino - matematica - revisoes);
  const escrita = Math.max(1, Math.round(resto * 0.3));
  return { revisoes, matematica, treino, escrita, licao: Math.max(1, resto - escrita) };
}
