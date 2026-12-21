export type Rng = () => number;

/** Uma questão: de número (resposta digitada) ou de escolha (índice da opção certa). */
export type Questao = {
  id: string;
  habilidade: string;
  enunciado: string;
  tipo: 'numero' | 'escolha';
  opcoes?: string[];
  resposta: number;
  /** como mostrar a resposta certa, quando o número sozinho engana (por exemplo, uma fração) */
  respostaTexto?: string;
  explicacao: string;
};

export type Habilidade = {
  id: string;
  nome: string;
  resumo: string;
  /** a explicação, em parágrafos curtos */
  explica: string[];
  /** um exemplo resolvido */
  exemplo: string;
  /** cria uma questão nova (matemática) */
  gerar?: (r: Rng) => Questao;
  /** banco fixo de questões (português) */
  banco?: Questao[];
};
