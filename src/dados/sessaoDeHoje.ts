/** Divide os minutos do plano entre os passos da sessão de hoje. A soma é sempre o total escolhido. */
export function dividirSessao(minutos: number, vencidas: number) {
  const treino = minutos >= 25 ? 5 : 3;
  // Matemática e inglês entram todo dia; o inglês é curto, para caber no mesmo tempo.
  const matematica = Math.min(15, Math.max(3, Math.round(minutos * 0.23)));
  const ingles = Math.min(8, Math.max(2, Math.round(minutos * 0.13)));
  const revisoes = Math.min(Math.round(minutos * 0.26), Math.max(vencidas ? 2 : 0, Math.ceil(vencidas * 0.75)));
  const resto = Math.max(2, minutos - treino - matematica - ingles - revisoes);
  const escrita = Math.max(1, Math.round(resto * 0.3));
  return { revisoes, matematica, ingles, treino, escrita, licao: Math.max(1, resto - escrita) };
}
