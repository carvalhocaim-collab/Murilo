import type { Fonte } from '../conteudo';
import type { Escrita } from './db';
import { inicioDoDia } from './srs';

/** "Conferir antes de torcer": afirmações dos dois lados, com a prova. Mudou um fato? Mude aqui, e também a data em CONFERIDO. */
export const CONFERIDO = '2026-12-23';

export type Veredito = 'verdade' | 'engana' | 'falso';
export type Desejo = 'quero' | 'tanto' | 'naoquero';

export const VEREDITOS: Record<Veredito, { nome: string; texto: string }> = {
  verdade: { nome: 'Verdade', texto: 'Os registros confirmam a frase.' },
  engana: { nome: 'Engana', texto: 'Tem um pedaço verdadeiro, mas esconde algo que muda o sentido.' },
  falso: { nome: 'Falso', texto: 'Os registros desmentem a frase.' },
};

export const DESEJOS: Record<Desejo, string> = {
  quero: 'Quero que seja verdade',
  tanto: 'Tanto faz',
  naoquero: 'Não quero que seja verdade',
};

export type Afirmacao = {
  id: string;
  frase: string;
  veredito: Veredito;
  /** Que lado costuma gostar da frase. Serve para o teste conferir que os dois lados são tratados igual; não aparece na tela. */
  agrada: 'esquerda' | 'direita';
  quem: string;
  prova: string;
  falta: string;
  fontes: string[];
};

export const FONTES: Fonte[] = [
  { id: 'lula', nome: 'Aos Fatos, declarações de Lula sobre absolvições', url: 'https://www.aosfatos.org/noticias/o-que-e-falso-e-o-que-e-fato-em-declaracoes-de-lula-sobre-absolvicoes-na-onu-e-na-justica/' },
  { id: 'dilma', nome: 'Aos Fatos, Dilma e as pedaladas', url: 'https://www.aosfatos.org/noticias/lula-engana-ao-dizer-dilma-foi-absolvida-pedaladas/' },
  { id: 'urnas', nome: 'CNN Brasil, relatório de militares sobre as urnas', url: 'https://www.cnnbrasil.com.br/politica/relatorio-de-militares-nao-aponta-fraude-nas-eleicoes/' },
  { id: 'defesa', nome: 'Ministério da Defesa, nota de 10/11/2022', url: 'https://www.gov.br/defesa/pt-br/centrais-de-conteudo/relatorio-das-forcas-armadas-nao-excluiu-a-possibilidade-de-fraude-ou-inconsistencia-nas-urnas-eletronicas' },
  { id: 'blindagem', nome: 'InfoMoney, votos por partido na PEC da Blindagem', url: 'https://www.infomoney.com.br/politica/pec-da-blindagem-veja-como-votou-cada-partido/' },
  { id: 'pix', nome: 'BBC/O Povo, a regra do Pix', url: 'https://www.opovo.com.br/agencia/bbc/2025/01/21/governo-lula-revoga-nova-regra-do-pix-entenda.html' },
  { id: 'reclusao', nome: 'Ieprev, auxílio-reclusão em 2026', url: 'https://ieprev.com.br/beneficios/auxilio-reclusao-em-2026-entenda-as-regras' },
  { id: 'arcabouco', nome: 'Money Times, votos por partido no arcabouço fiscal', url: 'https://www.moneytimes.com.br/partido-de-bolsonaro-ajuda-lula-na-aprovacao-de-arcabouco-fiscal-enquanto-psol-faz-oposicao-veja-como-cada-partido-votou/' },
  { id: 'gini', nome: 'IBGE, rendimento de 2025', url: 'https://biblioteca.ibge.gov.br/visualizacao/livros/liv102275_informativo.pdf' },
  { id: 'conversa', nome: 'Broockman e Kalla, 2020', url: 'https://isps.yale.edu/research/publications/isps20-01' },
];

export const AFIRMACOES: Afirmacao[] = [
  {
    id: 'lula',
    frase: 'O STF absolveu Lula na Lava Jato.',
    veredito: 'falso',
    agrada: 'esquerda',
    quem: 'O próprio Lula e apoiadores já falaram em absolvição.',
    prova: 'Em 2021 o STF anulou as condenações. Decidiu que Curitiba não era o lugar certo para julgar e que o juiz Sergio Moro foi parcial. Não julgou se ele era culpado ou inocente.',
    falta: 'Anular não é absolver, mas também não é condenar: sem condenação válida, vale a presunção de inocência. Em alguns outros processos, ele foi de fato absolvido por outros juízes.',
    fontes: ['lula'],
  },
  {
    id: 'urnas',
    frase: 'O relatório dos militares provou fraude nas urnas em 2022.',
    veredito: 'falso',
    agrada: 'direita',
    quem: 'Circulou entre quem não aceitou o resultado da eleição.',
    prova: 'O relatório de 9 de novembro de 2022 não apontou fraude, e os totais que os militares conferiram bateram com os do TSE.',
    falta: 'No dia seguinte, o Ministério da Defesa disse que o relatório também não excluía a possibilidade de fraude. “Não excluir” é diferente de “provar”.',
    fontes: ['urnas', 'defesa'],
  },
  {
    id: 'blindagem',
    frase: 'Só a direita votou a favor da PEC da Blindagem.',
    veredito: 'engana',
    agrada: 'esquerda',
    quem: 'Frase comum em críticas à proposta que dificultava processar parlamentares.',
    prova: 'A Câmara aprovou por 353 a 134 em 16 de setembro de 2025. O PL deu 83 votos a favor e nenhum contra. Mas houve votos a favor no PT (12), no PSB (9) e no PDT (10).',
    falta: 'A maioria do PT votou contra: 51 votos. A frase acerta para onde pendeu cada lado e erra no “só”.',
    fontes: ['blindagem'],
  },
  {
    id: 'desigualdade',
    frase: 'A desigualdade de renda aumentou no Brasil em 2025.',
    veredito: 'verdade',
    agrada: 'direita',
    quem: 'É um dado do IBGE, usado em críticas ao governo Lula.',
    prova: 'O índice de Gini subiu de 0,504 para 0,511. Quanto mais perto de 1, mais desigual.',
    falta: 'A renda média por pessoa também subiu, de R$ 2.118 para R$ 2.264. As duas coisas são verdade. E um ano sozinho não mostra a causa.',
    fontes: ['gini'],
  },
  {
    id: 'pix',
    frase: 'O governo criou um imposto sobre o Pix em janeiro de 2025.',
    veredito: 'falso',
    agrada: 'direita',
    quem: 'Espalhou-se em vídeos nas redes, com críticas da oposição.',
    prova: 'A regra não criava imposto. Ela mandava bancos e fintechs informar à Receita quem movimentasse mais de R$ 5 mil por mês, no caso de pessoas, ou R$ 15 mil, no de empresas.',
    falta: 'O governo cancelou a regra em 15 de janeiro. Dava para ser contra ela por outro motivo, como a privacidade, sem inventar um imposto.',
    fontes: ['pix'],
  },
  {
    id: 'arcabouco',
    frase: 'Trinta deputados do PL, partido de Bolsonaro, votaram a favor do arcabouço fiscal do governo Lula.',
    veredito: 'verdade',
    agrada: 'esquerda',
    quem: 'Está no registro da votação de 23 de maio de 2023.',
    prova: 'O PL deu 30 votos a favor. A proposta passou por 372 a 108.',
    falta: 'Outros 60 deputados do PL votaram contra, o dobro. E o PSOL, aliado do governo, deu 12 votos contra. Nem sempre os lados votam em bloco.',
    fontes: ['arcabouco'],
  },
  {
    id: 'dilma',
    frase: 'A Justiça absolveu Dilma das pedaladas fiscais.',
    veredito: 'falso',
    agrada: 'esquerda',
    quem: 'Lula disse isso em 2023, depois de uma decisão do TRF-1.',
    prova: 'O tribunal manteve encerrada uma ação de improbidade sem julgar se ela era culpada. Encerrar sem julgar não é absolver.',
    falta: 'Também não houve condenação nessa ação. O impeachment de 2016 foi uma decisão do Senado, por 61 a 20, e continua valendo.',
    fontes: ['dilma'],
  },
  {
    id: 'reclusao',
    frase: 'Quem é preso ganha um salário mínimo do governo.',
    veredito: 'engana',
    agrada: 'direita',
    quem: 'Corrente antiga de redes sociais sobre o auxílio-reclusão.',
    prova: 'O auxílio existe e é de um salário mínimo, R$ 1.621 em 2026. Mas quem recebe é a família, e não o preso.',
    falta: 'Só vale se o preso contribuiu para o INSS por pelo menos 24 meses, tinha renda baixa e está em regime fechado. É um seguro pago antes, e não um prêmio pelo crime.',
    fontes: ['reclusao'],
  },
];

export type RespostaConferir = { desejo: Desejo; palpite: Veredito };
const GRAU: Record<Veredito, number> = { falso: 0, engana: 1, verdade: 2 };

/** Acertos separados pelo que a pessoa queria, e quantos erros caíram para o lado do desejo. */
export function resultado(respostas: Record<string, RespostaConferir>) {
  const grupos: Record<Desejo, { acertos: number; total: number }> = {
    quero: { acertos: 0, total: 0 },
    tanto: { acertos: 0, total: 0 },
    naoquero: { acertos: 0, total: 0 },
  };
  let acertos = 0;
  let puxados = 0;
  for (const a of AFIRMACOES) {
    const r = respostas[a.id];
    if (!r) continue;
    grupos[r.desejo].total++;
    if (r.palpite === a.veredito) {
      acertos++;
      grupos[r.desejo].acertos++;
      continue;
    }
    const maisVerdade = GRAU[r.palpite] > GRAU[a.veredito];
    if ((r.desejo === 'quero' && maisVerdade) || (r.desejo === 'naoquero' && !maisVerdade)) puxados++;
  }
  return { acertos, puxados, grupos };
}

/** Onde ficam as ideias de "O que me faria mudar de ideia": abertura = ideia, exercicio = prova, fechamento = releitura. */
export const MODULO_MUDAR = 'direito:mudar';
export const DIAS_PARA_RELER = 90;

export type Ideia = { indice: number; ideia: string; desde: Date; relida?: Date; diasParaReler: number };

/** As ideias guardadas, da que espera há mais tempo para a mais nova. Reler recomeça a contagem. */
export function ideiasGuardadas(escritas: Escrita[], agora: Date): Ideia[] {
  const por = new Map<number, Escrita[]>();
  for (const e of escritas) if (e.modulo === MODULO_MUDAR) por.set(e.indice, [...(por.get(e.indice) ?? []), e]);
  const hoje = inicioDoDia(agora).getTime();
  return [...por].flatMap(([indice, lista]) => {
    const ordem = [...lista].sort((a, b) => a.em.getTime() - b.em.getTime());
    const ideias = ordem.filter((e) => e.tipo === 'abertura');
    if (!ideias.length) return [];
    const relida = ordem.filter((e) => e.tipo === 'fechamento').at(-1)?.em;
    const passados = Math.round((hoje - inicioDoDia(relida ?? ideias[0].em).getTime()) / 864e5);
    return [{ indice, ideia: ideias.at(-1)!.texto, desde: ideias[0].em, relida, diasParaReler: Math.max(0, DIAS_PARA_RELER - passados) }];
  }).sort((a, b) => a.diasParaReler - b.diasParaReler || a.indice - b.indice);
}
