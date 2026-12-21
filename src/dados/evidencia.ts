// Selo de evidência: o quanto uma ideia se apoia em pesquisa.
// Fica num arquivo à parte, com os selos indicados pelo título de cada dica ou livro,
// para não precisar mexer nos textos das Relações.

export type Selo = 'forte' | 'media' | 'fraca' | 'mito' | 'reflexao';

export const SELOS: Record<Selo, { nome: string; explica: string }> = {
  forte: { nome: 'Evidência forte', explica: 'Muitos estudos, de grupos diferentes, que se confirmam.' },
  media: { nome: 'Evidência média', explica: 'Há bons estudos, mas o efeito é pequeno, depende do contexto ou vem de poucos grupos.' },
  fraca: { nome: 'Evidência fraca', explica: 'Poucos estudos, ou só livros, casos e experiência clínica.' },
  mito: { nome: 'Mito', explica: 'Foi testado e não se confirmou, ou nunca foi testado e é vendido como fato.' },
  reflexao: { nome: 'Reflexão', explica: 'Filosofia ou ensaio: serve para pensar, não é pesquisa e não se mede como ela.' },
};

export const ORDEM_SELOS: Selo[] = ['forte', 'media', 'fraca', 'mito', 'reflexao'];

/** Selos das dicas e livros que já existiam nas Relações, pelo título. */
const POR_TITULO: Record<string, Selo> = {
  // Dicas por tipo de vínculo
  'Muito mais gestos bons do que ruins': 'media',
  'Cuidado com os “quatro cavaleiros”': 'media',
  'Responda aos chamados': 'media',
  'Comemore as boas notícias': 'forte',
  'Elogio que “cola”': 'media',
  'Reparo depois da briga': 'media',
  'Tempo junto': 'media',
  'Procure sem esperar motivo': 'media',
  'Pergunte e continue o assunto': 'media',
  'Abra-se aos poucos': 'forte',
  'Sentimentos misturados são normais': 'media',
  'Fale do que sente, não do que ela “é”': 'fraca',
  'Interesse pela vida dela': 'forte',
  'Pequenos rituais': 'fraca',
  'Diversão juntos': 'media',
  'Sem comparação': 'media',
  'Resolva a briga do jeito certo': 'media',
  'Pergunte da história': 'media',
  'Contato curto e frequente': 'media',
  'Conhecer a história da família': 'fraca',
  'Avós e netos próximos': 'media',
  'Interesse real': 'media',
  'Agradeça por escrito': 'media',
  'Peça ajuda sem medo': 'media',
  // Dicas gerais
  'Pergunte em vez de adivinhar': 'forte',
  'Mostre que entendeu': 'forte',
  'Mande a mensagem': 'media',
  'Elogie de verdade': 'media',
  'Amizade é tempo junto': 'media',
  'Continue o assunto do outro': 'media',
  'Presente: o gesto vale mais que o preço': 'media',
  // Livros
  'Os sete princípios para o casamento dar certo (1999)': 'media',
  'Hold Me Tight (2008)': 'media',
  'Tudo sobre o amor (2000)': 'reflexao',
  'Amigos (2021)': 'media',
  'Platonic (2022)': 'media',
  'Ética a Nicômaco, livros VIII e IX': 'reflexao',
  'A dança da raiva (1985)': 'fraca',
  'Comunicação Não Violenta (1999)': 'fraca',
  'The Relationship Cure (2001)': 'media',
  'Irmãos sem rivalidade (1987)': 'fraca',
  'The Sibling Effect (2011)': 'media',
  'The Secrets of Happy Families (2013)': 'fraca',
  'Conversas difíceis (1999)': 'fraca',
  'Como Fazer Amigos e Influenciar Pessoas (1936)': 'fraca',
  'Tornar-se Pessoa (1961)': 'media',
};

/** Observações para quando o selo sozinho engana. */
const NOTAS: Record<string, string> = {
  'Muito mais gestos bons do que ruins': 'A ideia geral vale; o número exato “5 para 1” não é uma lei.',
};

export const seloDe = (titulo: string): Selo | undefined => POR_TITULO[titulo];
export const notaDoSelo = (titulo: string): string | undefined => NOTAS[titulo];
/** Todos os títulos com selo, para os testes conferirem que nada ficou sem. */
export const titulosComSelo = () => Object.keys(POR_TITULO);
