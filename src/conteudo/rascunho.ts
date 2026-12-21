// Área "Filosofia do Rascunho": versões, conceitos, críticas e conexões.
// Os textos originais ficam em filosofia-do-rascunho/ e nunca são alterados por este app.
// Aqui ficam só os dados de estudo sobre eles: o que mudou, a situação de cada ideia,
// objeções e diálogos com outros autores.

import type { Selo } from '../dados/evidencia';

export const VERSAO_ATUAL = '0.5';
export const FRASE_GUIA = 'Pense dentro da alma, mas não feche os olhos para o mundo.';

// ---------------------------------------------------------------- Textos

export type IdTexto = 'v05' | 'livro' | 'salmos' | 'dia-util' | 'jogo' | 'indice';

export type InfoTexto = {
  id: IdTexto;
  titulo: string;
  tipo: string;
  data: string;
  resumo: string;
};

export const TEXTOS: InfoTexto[] = [
  {
    id: 'v05',
    titulo: 'Filosofia do Rascunho, versão 0.5',
    tipo: 'Documento geral',
    data: '11/12/2026',
    resumo: '“A lama, o tempo e a memória.” 25 capítulos em 8 partes, com princípios, conceitos e questões abertas.',
  },
  {
    id: 'livro',
    titulo: 'O Livro do Rascunho',
    tipo: 'Sentenças, exercícios e comentário',
    data: '14/12/2026',
    resumo: 'Sentenças curtas em 13 livros, oito exercícios práticos e um comentário que propõe imagens novas.',
  },
  {
    id: 'salmos',
    titulo: 'Salmos da Lama',
    tipo: 'Poesia e alegoria',
    data: '11/12/2026',
    resumo: '17 poemas que refazem a crítica do capítulo 10 com Bíblia, mitos, quadrinhos e videogames. Termina com uma chave de leitura.',
  },
  {
    id: 'dia-util',
    titulo: 'Dia Útil',
    tipo: 'Conto',
    data: '11/12/2026',
    resumo: 'Um dia de trabalho contado pelo relógio, das 04:40 às 23:31. Tempo confiscado e normalização vividos por dentro.',
  },
  {
    id: 'jogo',
    titulo: 'Sem respawn',
    tipo: 'Jogo de escolhas',
    data: '11/12/2026',
    resumo: 'Uma vida em oito turnos com origem sorteada. No fim, as mesmas escolhas são aplicadas às três origens e comparadas.',
  },
  {
    id: 'indice',
    titulo: 'Índice de versões',
    tipo: 'Catálogo',
    data: '19/12/2026',
    resumo: 'O levantamento de todos os textos, a linha do tempo e o que mudou de uma versão para outra.',
  },
];

export const textoPorId = new Map(TEXTOS.map((t) => [t.id, t]));

// ---------------------------------------------------------------- Versões

export type Versao = {
  id: string;
  nome: string;
  data: string;
  /** true quando o texto dessa versão não existe no repositório */
  semTexto?: boolean;
  mudou: string[];
  ideias: string[];
  textos?: IdTexto[];
};

export const VERSOES: Versao[] = [
  {
    id: 'ate-03',
    nome: 'Versões 0.1 a 0.3',
    data: 'antes da 0.4',
    semTexto: true,
    mudou: ['Não há registro dessas versões no repositório. Se você tiver esses textos guardados em outro lugar, vale trazê-los para cá: um rascunho só é honesto se guarda os erros.'],
    ideias: [],
  },
  {
    id: 'v04',
    nome: 'Versão 0.4',
    data: 'antes de 11/12/2026',
    semTexto: true,
    mudou: [
      'Documento geral com 23 capítulos e os princípios 1 a 16.',
      'Não está no repositório como arquivo. É conhecida pelo que a 0.5 diz sobre ela: o que veio “da versão 0.4” está marcado assim no próprio texto.',
    ],
    ideias: [
      'A imagem fundadora: um indivíduo caminhando na lama, procurando um Sol e construindo um Rascunho.',
      'O Rascunho é individual, mas as condições em que ele é construído não são.',
      'Não existe finalidade universal obrigatória, e o Rascunho precisa continuar aberto à revisão.',
      'Construção interior: dimensão biológica, dimensão psicológica (Proteção, Cegueira e Rascunho Central) e as Sombras Internas.',
      'Convicção e questionamento precisam coexistir; a meta é uma lucidez habitável.',
      'Liberdade condicionada, política sem bezerros de ouro, economia que amplia oportunidades e democracia global.',
    ],
  },
  {
    id: 'cap10-avulso',
    nome: 'Capítulo 10 avulso',
    data: '11/12/2026, 14:14',
    mudou: [
      'Primeira escrita de “A lama que invade o interior”, fora do documento geral, com conceitos, princípios (sugeridos como 17 a 20) e questões para incorporar.',
      'Ampliado às 14:45: honestidade ridicularizada e voto, trabalho informal e juros, a escada da fuga, drogas, fuga × ferida.',
      'Na mesma hora surgiram, ainda sem número, “O tempo que nos resta” e “A humanidade que sabe e não impede”.',
      'Os três arquivos avulsos foram apagados quando entraram na 0.5, mas continuam guardados no histórico do git.',
    ],
    ideias: ['A lama não fica do lado de fora: quando prolongada, ela passa a falar com a voz do próprio indivíduo.'],
  },
  {
    id: 'v05',
    nome: 'Versão 0.5: a lama, o tempo e a memória',
    data: '11/12/2026, 15:32',
    mudou: [
      'Capítulo 10 reescrito e ampliado, agora com uma tese central.',
      'Novo capítulo 12, “O tempo que nos resta”.',
      'Novo capítulo 13, “A humanidade que sabe e não impede”.',
      'Os capítulos 12 a 23 da 0.4 viraram 14 a 25.',
      'Princípios 17 a 26 propostos, aguardando sua aprovação.',
      'Nova convenção que separa formulação do autor de proposta do assistente ainda não aprovada.',
    ],
    ideias: [
      'A lama que invade o interior: normalização, trincheiras, bezerros de ouro, espetáculo da dor, sobreviver no lugar de viver.',
      'Tempo confiscado: a vida é curta, e parte dela é tomada pelo trabalho, pelo deslocamento e pelas dívidas.',
      'Consenso impotente: a humanidade sabe o que é errado e nem sempre consegue impedir.',
      'Memória traída: lembrar os mortos é uma forma de proteger os vivos.',
    ],
    textos: ['v05', 'salmos', 'jogo', 'dia-util'],
  },
  {
    id: 'livro',
    nome: 'O Livro do Rascunho (complemento da 0.5)',
    data: '14/12/2026',
    mudou: [
      'Não é uma versão nova: é a 0.5 em forma de sentenças, com exercícios e comentário.',
      'Propõe imagens que ainda não estão no documento geral, como a gramática do Rascunho e a Regra do Papel Alheio. Se você aprovar, são candidatas à 0.6.',
    ],
    ideias: [
      'Em vida, ninguém é passado a limpo.',
      'A sombra como prova do Sol: só existe sombra onde há luz.',
      'Escreva o seu Rascunho sem rasgar o dos outros.',
      'Se ela virar bezerro, derreta-a.',
    ],
    textos: ['livro'],
  },
];

// ---------------------------------------------------------------- Conceitos e princípios

/** De quem é a ideia, segundo o próprio texto. */
export type Origem = 'autor' | 'assistente' | 'assistente-do-autor' | 'v04';

export const ORIGENS: Record<Origem, string> = {
  autor: 'Formulação sua',
  'assistente-do-autor': 'Proposta do assistente a partir de você',
  assistente: 'Proposta do assistente',
  v04: 'Da versão 0.4',
};

export type Conceito = {
  id: string;
  nome: string;
  tipo: 'conceito' | 'principio';
  onde: string;
  origem: Origem;
  versao: '0.4' | '0.5' | 'Livro';
  resumo: string;
};

const c = (
  id: string, nome: string, onde: string, origem: Origem, versao: Conceito['versao'], resumo: string,
): Conceito => ({ id, nome, tipo: 'conceito', onde, origem, versao, resumo });

const p = (n: number, texto: string): Conceito => ({
  id: `principio-${n}`, nome: `Princípio ${n}`, tipo: 'principio', onde: 'cap. 23', origem: 'assistente', versao: '0.5', resumo: texto,
});

export const CONCEITOS: Conceito[] = [
  // Da 0.4
  c('protecao', 'Proteção do Rascunho', '6.2', 'v04', '0.4', 'A ligação emocional com crenças faz a pessoa defendê-las quando são questionadas, porque o Rascunho participa de como ela se entende.'),
  c('distancia', 'Distância entre consciência e possibilidade', '4.2', 'v04', '0.4', 'Perceber que a vida precisa mudar e não ter condições para mudar.'),
  c('cegueira', 'Cegueira do Rascunho', '6.3', 'v04', '0.4', 'Apegar-se tanto a uma interpretação que se passa a ignorar ou distorcer o que a contraria.'),
  c('central', 'Rascunho Central', '6.4', 'v04', '0.4', 'A estrutura que sustenta grande parte da interpretação que a pessoa tem da própria vida.'),
  c('colapso', 'Colapso do Rascunho Central', '19', 'v04', '0.4', 'A perda da base que organizava a vida, com a reconstrução dependendo das condições disponíveis.'),
  c('diversificacao', 'Diversificação dos Rascunhos', '6.4, 19', 'v04', '0.4', 'Ter várias fontes de sentido reduz a dependência de uma só.'),
  c('heranca', 'Herança dos Rascunhos', '9.1', 'v04', '0.4', 'Recebemos conhecimentos, costumes e valores das gerações anteriores, e podemos aceitá-los, mudá-los ou rejeitá-los.'),
  c('lucidez', 'Lucidez habitável', '8.3', 'v04', '0.4', 'Reconhecer os limites do conhecimento e continuar vivendo sem fechar os olhos para a realidade.'),
  c('contrarrascunho', 'Contrarrascunho', '24', 'v04', '0.4', 'Aparece na lista de conceitos da 0.4, mas a 0.5 não traz uma definição. Vale escrever o que você quer dizer com ele.'),
  c('sombras', 'Sombras Internas', '7', 'v04', '0.4', 'Forças e conflitos interiores em três dimensões (instintiva, oculta e contrária), que nem sempre são inimigas.'),
  c('erosao', 'Erosão Existencial', '11', 'assistente', '0.4', 'Hipótese de que condições prolongadas de privação desgastam a relação da pessoa com a própria existência. Não é diagnóstico.'),
  c('deliberativa', 'Democracia deliberativa', '15.2', 'v04', '0.4', 'Participação baseada em discussão informada, e não só no voto.'),
  c('global', 'Democracia global em múltiplos níveis', '17', 'v04', '0.4', 'Decisões democráticas também acima dos países, para problemas que nenhum país resolve sozinho.'),
  c('economia', 'Economia voltada à ampliação de oportunidades', '16', 'v04', '0.4', 'Produção de riqueza acompanhada de oportunidades reais para mais pessoas.'),
  // Novos na 0.5
  c('voz-da-lama', 'A voz da lama', '10.8', 'assistente', '0.5', 'As condições exteriores, quando prolongadas, viram frases interiores: “nada vai mudar”, “o problema sou eu”.'),
  c('estranhar', 'Conhecer, acostumar-se, estranhar', '10.1', 'assistente', '0.5', 'Três relações possíveis com a lama: saber que ela existe, deixar de notá-la ou continuar achando-a inaceitável.'),
  c('estranhamento', 'Estranhamento preservado', '10.10', 'assistente', '0.5', 'Manter a capacidade de achar estranho o que foi normalizado, como forma de resistência.'),
  c('honestidade', 'Honestidade ridicularizada', '10.3', 'autor', '0.5', 'Quando ser honesto passa a ser visto como coisa de “otário”, e quem respeita a regra parece perder.'),
  c('devoto-cinico', 'O devoto e o cínico', '10.3', 'assistente', '0.5', 'Duas maneiras de abandonar o exame da realidade: acreditar em tudo do líder ou não acreditar em nada.'),
  c('indignacao', 'Indignação descartável', '10.4', 'assistente', '0.5', 'A revolta que se esgota no próprio ato de reagir e é esquecida com a próxima notícia.'),
  c('descanso-fuga', 'Descanso e fuga', '10.6', 'assistente', '0.5', 'O descanso devolve a pessoa à vida; a fuga a afasta dela.'),
  c('ato-bom', '“Não é porque é um ato bom que seja livremente bom”', '10.6', 'autor', '0.5', 'Um ato bom em si pode estar servindo de fuga.'),
  c('abstinencia', '“Tudo pode virar abstinência; só precisa da gota certa”', '10.6', 'autor', '0.5', 'Qualquer prazer pode virar dependência, dependendo da dor que ele está aliviando.'),
  c('escada', 'Escada da fuga', '10.6', 'assistente-do-autor', '0.5', 'Prazer, refúgio, fuga e dependência como degraus.'),
  c('fuga-ferida', 'Fuga e ferida', '10.6', 'assistente', '0.5', 'Olhar para a dor que a fuga alivia, e não só para a fuga.'),
  c('medo-nao-viver', 'Medo de morrer sem ter vivido', '12', 'autor', '0.5', 'O medo da morte como consciência de que a vida vale alguma coisa, e não como desejo de morrer.'),
  c('desigualdade-morte', 'Desigualdade da morte', '12.2', 'assistente', '0.5', 'Até o tempo de vida depende do lugar onde se nasce.'),
  c('tempo-confiscado', 'Tempo confiscado', '12.3', 'assistente', '0.5', 'A parte da vida tomada pelo trabalho, pelo deslocamento e pelas dívidas.'),
  c('desperdicio', 'Desperdício escolhido e desperdício imposto', '12.4', 'assistente', '0.5', 'Separar o tempo que a pessoa desperdiça do tempo que lhe é tirado.'),
  c('bussola', 'O medo da morte como bússola', '12.6', 'assistente', '0.5', 'Usar a consciência da finitude para escolher o que importa.'),
  c('consenso', 'Consenso impotente', '13.1', 'assistente-do-autor', '0.5', 'A distância entre o que a humanidade concorda que é errado e o que consegue impedir.'),
  c('memoria', 'Memória traída / os mortos como parte da coletividade', '13.2', 'autor', '0.5', 'Esquecer o que custou vidas para aprender é trair os mortos e expor os vivos.'),
  c('heranca-vidas', 'A herança paga com vidas', '13.2', 'assistente', '0.5', 'Parte do que sabemos foi aprendido ao preço de muitas mortes.'),
  c('cinismo-revolta', 'Cinismo e revolta', '13.3', 'assistente', '0.5', 'Diante do absurdo, o cínico desiste; a revolta diz “isso não deveria ser assim” e persiste.'),
  // Princípios propostos na 0.5
  p(17, 'Condições exteriores prolongadas podem se transformar em interpretações interiores; por isso, a crítica da sociedade e o cuidado com o indivíduo não podem ser separados.'),
  p(18, 'A condição em que uma pessoa vive não determina o seu valor.'),
  p(19, 'A responsabilidade individual não deve ser usada para transformar desigualdades estruturais em culpa pessoal, nem as desigualdades estruturais para negar toda responsabilidade individual.'),
  p(20, 'Reconhecer a lama é o primeiro passo para recusar que ela seja natural.'),
  p(21, 'O tempo de vida é limitado; por isso, o tempo tomado das pessoas pelas condições sociais é uma forma de injustiça.'),
  p(22, 'Não se deve culpar o indivíduo pelo tempo que lhe foi confiscado.'),
  p(23, 'A consciência da finitude não é o mesmo que o desejo de morrer; é uma das fontes da busca por sentido.'),
  p(24, 'Ideias que negam a outros seres humanos o direito de existir ultrapassam o limite do debate legítimo.'),
  p(25, 'A memória das vítimas faz parte da herança coletiva e merece proteção.'),
  p(26, 'Saber o que é errado não basta: uma sociedade também precisa de meios para impedir aquilo que condena.'),
  // Propostas do Livro do Rascunho
  c('gramatica', 'A gramática do Rascunho', 'Livro, comentário 2', 'assistente', 'Livro', 'Papel, papel molhado, lápis, rasura, corretivo, borracha, margem, passar a limpo: o vocabulário da escrita usado para falar da vida.'),
  c('rasura-corretivo', 'Rasura e corretivo', 'Livro, comentário 2', 'assistente', 'Livro', 'A rasura deixa o erro visível e por isso ensina; o corretivo esconde o erro e reescreve a história.'),
  c('sombra-sol', 'A sombra como prova do Sol', 'Livro, comentário 3', 'assistente', 'Livro', 'Só existe sombra onde há luz: sentir resistência muitas vezes é sinal de que existe uma direção.'),
  c('ceu', 'Constelação, noite, eclipse e Sol emprestado', 'Livro, comentário 4', 'assistente', 'Livro', 'Vários pontos de orientação, períodos sem Sol, crises que escondem a luz e direções que vêm de fora.'),
  c('papel-alheio', 'Regra do Papel Alheio', 'Livro, comentário 5', 'assistente', 'Livro', '“Escreva o seu Rascunho sem rasgar o dos outros”: molhar o papel, tomar o lápis, escrever por cima, rasgar o caderno e passar corretivo como formas de dano.'),
  c('pegadas', 'Pegadas e trilha', 'Livro, comentário 6', 'assistente', 'Livro', 'Quem atravessa a lama deixa marcas para quem vem depois; ninguém atravessa sozinho.'),
  c('derreta', '“Se ela virar bezerro, derreta-a”', 'Livro XIII.2', 'assistente', 'Livro', 'A filosofia como vacina contra a devoção a ela mesma e ao seu autor.'),
];

export const conceitoPorId = new Map(CONCEITOS.map((x) => [x.id, x]));

// ---------------------------------------------------------------- Decisões

export type Situacao = 'aprovado' | 'modificar' | 'pensando' | 'descartado';

export const SITUACOES: { id: Situacao; nome: string }[] = [
  { id: 'aprovado', nome: 'Aprovo' },
  { id: 'modificar', nome: 'Quero modificar' },
  { id: 'pensando', nome: 'Ainda pensando' },
  { id: 'descartado', nome: 'Descarto' },
];

export type Decisao = { situacao: Situacao; nota: string };

/** Lugar (campo "modulo") em que as escritas da área ficam guardadas. */
export const LUGAR = {
  decisao: (id: string) => `rascunho:conceito:${id}`,
  critica: (id: string) => `rascunho:critica:${id}`,
  caderno: 'rascunho:caderno',
};

export function lerDecisao(texto: string | undefined): Decisao | null {
  if (!texto) return null;
  try {
    const d = JSON.parse(texto) as Partial<Decisao>;
    if (!d.situacao || !SITUACOES.some((s) => s.id === d.situacao)) return null;
    return { situacao: d.situacao, nota: typeof d.nota === 'string' ? d.nota : '' };
  } catch {
    return null;
  }
}

/** Uma ideia está pendente quando não é sua e você ainda não decidiu (ou marcou que está pensando). */
export function pendente(conceito: Conceito, decisao: Decisao | null) {
  if (conceito.origem === 'autor') return false;
  return !decisao || decisao.situacao === 'pensando';
}

// ---------------------------------------------------------------- Críticas

export type Critica = {
  id: string;
  titulo: string;
  /** a tese da filosofia que está sendo questionada */
  alvo: string;
  onde: string;
  objecao: string[];
  quem: string;
  selo: Selo;
  resposta: string;
  pergunta: string;
};

export const CRITICAS: Critica[] = [
  {
    id: 'relativismo',
    titulo: 'Se cada um constrói o seu Sol, com que direito se critica um Sol?',
    alvo: 'Não existe finalidade universal obrigatória; cada pessoa constrói seus sentidos.',
    onde: 'caps. 3 e 20; princípio 14',
    objecao: [
      'Se o sentido é construído por cada um, fica difícil dizer que um Rascunho é pior que outro. Mas a própria filosofia faz isso o tempo todo: critica o bezerro de ouro, a Cegueira do Rascunho e as ideias de extermínio.',
      'Para criticar, ela precisa de algum critério que não dependa só da escolha de cada pessoa. Qual é ele, e de onde vem?',
    ],
    quem: 'Thomas Nagel (A Última Palavra, 1997) argumenta contra o subjetivismo. Susan Wolf (Meaning in Life and Why It Matters, 2010) defende que o sentido exige atração subjetiva e também valor objetivo.',
    selo: 'reflexao',
    resposta: 'A filosofia já diz que “não significa que todas as interpretações sejam equivalentes” (cap. 20) e usa as consequências como critério (cap. 18, princípio 12). Falta explicitar esse critério e defendê-lo.',
    pergunta: 'Qual é o critério mínimo que vale para todos os Rascunhos, e por que ele não é só mais um Sol entre outros?',
  },
  {
    id: 'responsabilidade',
    titulo: 'As condições explicam tudo? Onde fica a escolha?',
    alvo: 'Pessoas em condições diferentes não devem ser avaliadas como se tivessem as mesmas oportunidades.',
    onde: '4.2, 14.1; princípios 13 e 19',
    objecao: [
      'Se as condições pesam tanto, corre-se o risco de tratar as pessoas como produtos do ambiente, tirando delas a autoria da própria vida, que é justamente o que o Rascunho quer afirmar.',
      'Sartre chamaria de má-fé usar as circunstâncias como desculpa para não escolher. Ao mesmo tempo, o debate sobre “igualitarismo da sorte” mostra como é difícil separar na prática o que foi escolha do que foi sorte.',
    ],
    quem: 'Jean-Paul Sartre (O Ser e o Nada, 1943) sobre a má-fé. Ronald Dworkin separa sorte bruta de sorte assumida. Elizabeth Anderson (“What is the Point of Equality?”, 1999) critica esse caminho por exigir que o Estado julgue a vida de cada pessoa.',
    selo: 'reflexao',
    resposta: 'O princípio 19 tenta o equilíbrio, mas não diz como reconhecer, num caso concreto, onde termina a condição e começa a escolha.',
    pergunta: 'Num caso concreto da sua vida, o que foi lama e o que foi escolha? Como você sabe?',
  },
  {
    id: 'voz-da-lama',
    titulo: 'A “voz da lama” já tem nome na psicologia, e a evidência é mista',
    alvo: 'Condições prolongadas viram frases interiores (“nada vai mudar”); Erosão Existencial.',
    onde: '10.5, 10.8, 11; princípio 17',
    objecao: [
      'A ideia parece com o desamparo aprendido de Seligman. Mas o próprio Seligman revisou a teoria em 2016: a passividade seria a reação padrão, e o que se aprende é o controle. Isso muda a história.',
      'A tese de que a escassez “captura a atenção” (Mullainathan e Shafir) teve resultados que não se repetiram em todos os estudos.',
      'Há também um risco político: descrever a mente de quem é pobre como “erodida” pode reforçar o estigma que a filosofia quer combater.',
    ],
    quem: 'Maier e Seligman, “Learned helplessness at fifty” (Psychological Review, 2016). Mani e outros (Science, 2013) a favor do efeito da escassez; Carvalho, Meier e Wang (American Economic Review, 2016) não encontraram o efeito. Jon Elster e Martha Nussbaum falam em “preferências adaptativas”.',
    selo: 'media',
    resposta: 'O capítulo 11 já diz que a Erosão Existencial é uma hipótese e não um diagnóstico. Fica mais forte se disser exatamente o que acrescenta aos conceitos que já existem e como poderia ser verificada.',
    pergunta: 'O que a Erosão Existencial explica que o desamparo aprendido e as preferências adaptativas não explicam?',
  },
  {
    id: 'sombras-jung',
    titulo: 'Sombras Internas: o nome já tem dono, e o terreno é pouco testado',
    alvo: 'As Sombras Internas (instintiva, oculta e contrária).',
    onde: 'cap. 7',
    objecao: [
      '“Sombra” é um conceito central de Jung, com sentido próprio. Quem conhece Jung vai ler a filosofia através dele, mesmo sem querer.',
      'As três sombras não têm critérios claros para separar uma da outra, e os conceitos junguianos foram pouco testados de forma empírica.',
      'O modelo dos dois sistemas de pensamento, usado no capítulo 6, também é discutido: há pesquisadores que o consideram uma simplificação.',
    ],
    quem: 'Carl Jung, sobre a sombra. Melnikoff e Bargh, “The mythical number two” (Trends in Cognitive Sciences, 2018), criticam o modelo dos dois sistemas.',
    selo: 'fraca',
    resposta: 'O próprio capítulo 7.6 reconhece que falta distinguir impulsos, hábitos, emoções e conflitos. Comparar com Jung e com a psicologia dos hábitos pode dar mais precisão às três sombras, ou mostrar que uma delas sobra.',
    pergunta: 'Que exemplo seu cabe só na sombra oculta e não nas outras duas?',
  },
  {
    id: 'bezerro',
    titulo: 'E se o eleitor nunca tiver votado em ideias?',
    alvo: 'Nenhum representante deve substituir o julgamento do cidadão; os bezerros de ouro políticos.',
    onde: '10.3, 15.3; princípio 11',
    objecao: [
      'Pesquisas de ciência política sugerem que a maioria das pessoas vota por identidade de grupo, e não depois de examinar propostas. Se for assim, o “bezerro” não é um desvio: é o funcionamento normal.',
      'Daí saem duas saídas opostas: dar mais poder a quem sabe mais (epistocracia), o que fere a igualdade política, ou mudar as instituições em vez de cobrar mais virtude de cada eleitor.',
    ],
    quem: 'Anthony Downs (Uma Teoria Econômica da Democracia, 1957) e a “ignorância racional”. Achen e Bartels (Democracy for Realists, 2016). Jason Brennan (Against Democracy, 2016) defende a epistocracia; muitos críticos respondem a ele.',
    selo: 'media',
    resposta: 'A democracia deliberativa (15.2) é uma resposta possível, e há experiências reais com assembleias de cidadãos sorteados. A filosofia precisa dizer se aposta mais em virtude individual ou em desenho institucional.',
    pergunta: 'O princípio 11 é uma descrição, uma meta ou uma exigência? E se poucos conseguirem cumpri-lo?',
  },
  {
    id: 'democracia-global',
    titulo: 'Democracia global: remédio ou risco?',
    alvo: 'Uma democracia global em múltiplos níveis.',
    onde: 'cap. 17',
    objecao: [
      'Kant, que defendia a paz entre as nações, recusava um Estado mundial: temia que virasse um despotismo sem alma, longe demais das pessoas para ser controlado. Preferia uma federação de Estados livres.',
      'Quanto maior a escala, menor o peso de cada cidadão e maior a distância entre quem decide e quem sofre a decisão. Isso entra em tensão com o princípio 11.',
    ],
    quem: 'Immanuel Kant (À Paz Perpétua, 1795). John Rawls (O Direito dos Povos, 1999) também recusa um governo mundial.',
    selo: 'reflexao',
    resposta: 'O “múltiplos níveis” do capítulo 17 se aproxima da federação de Kant. Vale deixar claro o que fica com cada nível e quem fiscaliza o nível mais alto.',
    pergunta: 'Que decisão concreta só um nível global poderia tomar, e como as pessoas controlariam esse nível?',
  },
  {
    id: 'tempo',
    titulo: 'Todo tempo de trabalho é tempo confiscado?',
    alvo: 'O tempo confiscado e o desperdício imposto.',
    onde: '12.3, 12.4; princípios 21 e 22',
    objecao: [
      'Para muita gente, o trabalho também é fonte de sentido, de vínculo e de orgulho. Tratar todo o tempo de trabalho como perda pode apagar isso.',
      'Medir o tempo confiscado exige separar o trabalho necessário do excessivo, o deslocamento inevitável do evitável. Sem um critério, o conceito explica tudo e por isso explica pouco.',
    ],
    quem: 'Marx distingue o trabalho como realização do trabalho alienado. E. P. Thompson (“Tempo, disciplina de trabalho e capitalismo industrial”, 1967) mostra como o relógio passou a governar a vida operária. Sêneca (Sobre a Brevidade da Vida) culpa o indivíduo pelo desperdício, e a 0.5 discute o limite dessa resposta.',
    selo: 'reflexao',
    resposta: 'O próprio capítulo 12 pergunta “onde termina o desperdício escolhido e começa o imposto”. Um bom passo é propor um jeito de medir, mesmo imperfeito: horas de deslocamento, de dívida, de trabalho além do necessário.',
    pergunta: 'Na sua semana, quantas horas você chamaria de confiscadas, e com que critério?',
  },
  {
    id: 'tolerancia',
    titulo: 'Quem decide o que “nega o direito de existir”?',
    alvo: 'Ideias que negam a outros o direito de existir ultrapassam o limite do debate legítimo.',
    onde: '13.2; princípio 24',
    objecao: [
      'O princípio parece óbvio nos casos extremos, mas a linha é difícil de traçar. Quem decide, e como impedir que esse poder seja usado contra adversários comuns?',
      'A tradição liberal teme que a censura de hoje sirva aos censores de amanhã. A tradição da “democracia militante” responde que uma democracia que tolera tudo pode ser destruída por dentro.',
    ],
    quem: 'Karl Popper e o paradoxo da tolerância (A Sociedade Aberta e Seus Inimigos, 1945). John Stuart Mill e o princípio do dano (Sobre a Liberdade, 1859). Karl Loewenstein e a “democracia militante” (1937).',
    selo: 'reflexao',
    resposta: 'A 0.5 já deixa essa pergunta em aberto no capítulo 25 (“Quem decide?”). O princípio fica mais defensável se disser qual instituição decide e com que garantias.',
    pergunta: 'Dê um exemplo que está claramente fora do limite e outro que está na zona cinzenta. O que os separa?',
  },
  {
    id: 'originalidade',
    titulo: 'Conceitos novos ou nomes novos para conceitos antigos?',
    alvo: 'A originalidade da Filosofia do Rascunho.',
    onde: 'cap. 21',
    objecao: [
      '“Nascer num mundo que não escolheu” é o que Heidegger chamou de “estar lançado”. O Rascunho lembra o projeto de Sartre. A lama interiorizada lembra o habitus de Bourdieu e o “opressor hospedado” de Paulo Freire.',
      'Uma filosofia nova não precisa ter ideias que ninguém teve. Mas, se não disser o que a diferencia dessas, um leitor treinado vai achar que é a mesma coisa com outro nome.',
    ],
    quem: 'Martin Heidegger (Ser e Tempo, 1927), Jean-Paul Sartre (O Existencialismo é um Humanismo, 1946), Pierre Bourdieu, Paulo Freire (Pedagogia do Oprimido, 1968).',
    selo: 'reflexao',
    resposta: 'O capítulo 21 promete reconhecer e estudar as aproximações. A aba Conexões é um começo. A originalidade pode estar na combinação: juntar existência individual, condição social e linguagem da escrita numa só imagem.',
    pergunta: 'Escolha um conceito seu e escreva, em três linhas, o que ele diz que o autor mais próximo não diz.',
  },
  {
    id: 'aforismo',
    titulo: 'Sentenças não são argumentos',
    alvo: 'A forma de “Bíblia”: sentenças curtas, salmos, livros numerados.',
    onde: 'O Livro do Rascunho; Salmos da Lama',
    objecao: [
      'Frases curtas são fáceis de lembrar, mas escondem as premissas. “Ninguém escreve bem em papel molhado” convence pela imagem, não pelo raciocínio.',
      'Textos em forma de escritura tendem a ser lidos com reverência, e não com exame. Isso choca com o princípio 8 (convicção e questionamento precisam coexistir).',
    ],
    quem: 'É uma crítica antiga à filosofia por aforismos, feita por exemplo a Nietzsche. O próprio Livro do Rascunho reconhece a tensão no comentário 7.',
    selo: 'reflexao',
    resposta: 'A sentença XIII.2 (“Se ela virar bezerro, derreta-a”) é a vacina. Ela funciona melhor se cada sentença importante tiver, em algum lugar, o argumento por extenso.',
    pergunta: 'Escolha uma sentença do Livro e escreva as premissas que ela esconde. Alguma é falsa?',
  },
  {
    id: 'autoria',
    titulo: 'De quem é esta filosofia?',
    alvo: 'Propostas do assistente misturadas às suas formulações.',
    onde: 'caps. 23 e 24 da 0.5; o Livro inteiro',
    objecao: [
      'Na 0.5, a maioria dos conceitos novos e todos os princípios 17 a 26 são propostas do assistente. No Livro, todo o comentário também.',
      'Se essas propostas forem entrando sem decisão sua, a filosofia vai mudando de autor aos poucos, sem ninguém perceber.',
    ],
    quem: 'Não é uma crítica de um autor: é um cuidado deste projeto, que o próprio texto já anuncia na convenção “Proposta do assistente, ainda não aprovada”.',
    selo: 'reflexao',
    resposta: 'A aba Conceitos existe para isso: cada proposta espera uma decisão sua, com data. A versão 0.6 pode incorporar só o que você aprovou.',
    pergunta: 'Quais das propostas você reconhece como suas, e quais soam como de outra pessoa?',
  },
];

export const criticaPorId = new Map(CRITICAS.map((x) => [x.id, x]));

// ---------------------------------------------------------------- Conexões

export type Conexao = {
  autor: string;
  obra: string;
  /** id da aula do app, quando existir */
  aula?: string;
  parecido: string;
  diferente: string;
};

export type Tema = { id: string; tema: string; ideia: string; conexoes: Conexao[] };

export const CONEXOES: Tema[] = [
  {
    id: 'mundo-nao-escolhido',
    tema: 'Nascer num mundo que não escolheu',
    ideia: 'Ideia central (cap. 1) e Livro I, “Do Papel”.',
    conexoes: [
      {
        autor: 'Martin Heidegger', obra: 'Ser e Tempo (1927)',
        parecido: 'O ser humano está “lançado” (Geworfenheit) num mundo, numa época e numa língua que não escolheu.',
        diferente: 'Heidegger fala da condição humana em geral; a filosofia insiste que o papel é desigual: uns nascem em papel seco, outros em papel molhado.',
      },
      {
        autor: 'John Rawls', obra: 'Uma Teoria da Justiça (1971)', aula: 'rawls',
        parecido: 'A “loteria natural e social” não é mérito de ninguém, e por isso a justiça deve corrigir seus efeitos.',
        diferente: 'Rawls desenha instituições a partir do véu da ignorância; a filosofia parte da experiência de quem está dentro da lama.',
      },
      {
        autor: 'Karl Marx', obra: 'O 18 de Brumário de Luís Bonaparte (1852)', aula: 'marx',
        parecido: '“Os homens fazem a sua própria história, mas não a fazem como querem”: escolhemos dentro de condições herdadas.',
        diferente: 'Marx explica pela luta de classes; a filosofia dá o mesmo peso à interioridade (Sombras, Sol, sentido).',
      },
    ],
  },
  {
    id: 'rascunho-sentido',
    tema: 'O Rascunho: construir sentido sem finalidade pronta',
    ideia: 'Caps. 2, 3 e 20; Livro II, “Do Rascunho”.',
    conexoes: [
      {
        autor: 'Jean-Paul Sartre', obra: 'O Existencialismo é um Humanismo (1946)',
        parecido: '“A existência precede a essência”: não há natureza humana pronta, cada um se faz pelo que escolhe.',
        diferente: 'Sartre afirma a liberdade quase total; a filosofia fala em liberdade condicionada (cap. 14).',
      },
      {
        autor: 'Simone de Beauvoir', obra: 'Por uma Moral da Ambiguidade (1947)', aula: 'beauvoir',
        parecido: 'A liberdade sempre acontece numa situação concreta, e a liberdade de um depende da dos outros.',
        diferente: 'Beauvoir parte da opressão das mulheres; a filosofia parte da lama social brasileira. As duas leituras podem se completar.',
      },
      {
        autor: 'Albert Camus', obra: 'O Mito de Sísifo (1942) e O Homem Revoltado (1951)', aula: 'camus',
        parecido: 'Viver sem resposta final e mesmo assim seguir; a revolta como recusa que persiste (13.3).',
        diferente: 'Camus pede viver “sem apelo”; a filosofia aceita que alguém encontre seu Sol na fé (8.2).',
      },
      {
        autor: 'Viktor Frankl', obra: 'Em Busca de Sentido (1946)', aula: 'frankl',
        parecido: 'O sentido como o que sustenta a vida mesmo no sofrimento extremo.',
        diferente: 'Frankl acredita que sempre há um sentido a descobrir; a filosofia fala em construir, e admite que as condições podem roubar esse espaço.',
      },
      {
        autor: 'Aristóteles', obra: 'Ética a Nicômaco', aula: 'aristoteles',
        parecido: 'A vida boa exige condições: Aristóteles admite que a felicidade precisa de bens externos.',
        diferente: 'Para Aristóteles existe uma finalidade própria do ser humano (o telos); a filosofia recusa uma finalidade universal (princípio 14). É uma tensão para estudar.',
      },
    ],
  },
  {
    id: 'lama-interior',
    tema: 'A lama que invade o interior',
    ideia: 'Cap. 10, Erosão Existencial (11), princípio 17.',
    conexoes: [
      {
        autor: 'Paulo Freire', obra: 'Pedagogia do Oprimido (1968)',
        parecido: 'O oprimido “hospeda” o opressor dentro de si e passa a se ver pelos olhos dele. É muito próximo da voz da lama.',
        diferente: 'Freire propõe um método, a conscientização pela educação dialógica; a filosofia ainda não tem um caminho coletivo equivalente.',
      },
      {
        autor: 'Pierre Bourdieu', obra: 'A Distinção (1979)', aula: 'bourdieu',
        parecido: 'O habitus: as condições sociais viram gostos, jeitos e expectativas que parecem naturais.',
        diferente: 'Para Bourdieu isso quase sempre opera sem consciência; a filosofia aposta no estranhamento como saída.',
      },
      {
        autor: 'C. Wright Mills', obra: 'A Imaginação Sociológica (1959)', aula: 'mills',
        parecido: 'Ligar “problemas pessoais” a “questões públicas” é exatamente o que diz o princípio 17.',
        diferente: 'Mills fala ao cientista social; a filosofia fala a quem está vivendo o problema.',
      },
      {
        autor: 'Émile Durkheim', obra: 'O Suicídio (1897)', aula: 'durkheim',
        parecido: 'Mostrou que um sofrimento que parece individual tem taxas sociais e varia com a integração e as regras da sociedade.',
        diferente: 'Durkheim mede de fora, com estatísticas; a filosofia descreve de dentro.',
      },
      {
        autor: 'Martin Seligman e Steven Maier', obra: '“Learned helplessness at fifty” (2016)',
        parecido: 'O desamparo aprendido parece com “nada vai mudar”.',
        diferente: 'A revisão de 2016 diz que o que se aprende é o controle, não a passividade. Veja a crítica “A voz da lama”.',
      },
    ],
  },
  {
    id: 'cegueira',
    tema: 'Proteção e Cegueira do Rascunho',
    ideia: 'Caps. 6.2, 6.3 e 8.',
    conexoes: [
      {
        autor: 'Daniel Kahneman', obra: 'Rápido e Devagar (2011)', aula: 'kahneman',
        parecido: 'O pensamento rápido produz certezas confortáveis que raramente checamos.',
        diferente: 'Alguns estudos citados no livro não se repetiram; use-o com cuidado (veja a crítica das Sombras).',
      },
      {
        autor: 'Leon Festinger', obra: 'Teoria da Dissonância Cognitiva (1957)',
        parecido: 'Quando uma crença importante é contrariada, tendemos a ajustar a interpretação dos fatos, e não a crença.',
        diferente: 'Festinger descreve o mecanismo; a filosofia distingue também quem nunca teve acesso à informação de quem discorda com razões (6.3).',
      },
      {
        autor: 'David Hume', obra: 'Tratado da Natureza Humana (1739)', aula: 'hume',
        parecido: 'Depois do ceticismo mais radical, Hume vai jantar e jogar gamão: dá para viver sem certeza. É uma forma de lucidez habitável.',
        diferente: 'Hume deixa a vida comum dissolver a dúvida; a filosofia pede para não fechar os olhos.',
      },
    ],
  },
  {
    id: 'sombras',
    tema: 'Sombras Internas e a batalha interna',
    ideia: 'Cap. 7; Livro V, “Das Sombras”.',
    conexoes: [
      {
        autor: 'Platão', obra: 'Fedro e A República', aula: 'platao',
        parecido: 'A alma dividida, com o cocheiro e os dois cavalos: um conflito interno organizado em partes.',
        diferente: 'Para Platão a razão deve governar; a filosofia diz que a sombra pode trazer um aviso legítimo (7.4).',
      },
      {
        autor: 'Sigmund Freud', obra: 'O Eu e o Id (1923)', aula: 'freud',
        parecido: 'Forças inconscientes que contrariam o que a pessoa quer conscientemente.',
        diferente: 'Freud tem uma teoria das origens (pulsões, infância); as três sombras ainda não têm.',
      },
      {
        autor: 'Carl Jung', obra: 'Aion (1951)',
        parecido: 'A “sombra” como a parte de si que a pessoa não reconhece.',
        diferente: 'Mesmo nome, outra teoria. Veja a crítica sobre o nome.',
      },
      {
        autor: 'Epicteto', obra: 'Manual', aula: 'epicteto',
        parecido: 'Separar o que depende de nós do que não depende: o passo de reconhecimento da batalha interna (7.5).',
        diferente: 'O estoico quer dominar as paixões; a filosofia quer primeiro entendê-las.',
      },
    ],
  },
  {
    id: 'bezerros',
    tema: 'Bezerros de ouro, honestidade ridicularizada e trincheiras',
    ideia: 'Caps. 10.2, 10.3 e 15.3.',
    conexoes: [
      {
        autor: 'Max Weber', obra: 'Economia e Sociedade (1922)', aula: 'weber',
        parecido: 'A dominação carismática: obedecer a alguém por suas qualidades extraordinárias, não por regras.',
        diferente: 'Weber descreve sem condenar; a filosofia trata a entrega da consciência como um problema.',
      },
      {
        autor: 'Sérgio Buarque de Holanda', obra: 'Raízes do Brasil (1936)', aula: 'sergio-buarque',
        parecido: 'O personalismo e o “homem cordial”: no Brasil, o pessoal costuma valer mais que a regra impessoal.',
        diferente: 'Sérgio Buarque explica a formação histórica; a filosofia olha o efeito sobre a consciência de cada um.',
      },
      {
        autor: 'Roberto DaMatta', obra: 'Carnavais, Malandros e Heróis (1979)',
        parecido: 'O “sabe com quem está falando?” e o jeitinho ajudam a entender por que a honestidade vira coisa de “otário”.',
        diferente: 'DaMatta descreve o dilema entre pessoa e indivíduo; a filosofia o julga.',
      },
      {
        autor: 'Hannah Arendt', obra: 'Origens do Totalitarismo (1951)', aula: 'arendt',
        parecido: 'Pessoas isoladas e sem pertencimento ficam disponíveis para movimentos que oferecem certeza e inimigos.',
        diferente: 'Arendt estuda regimes extremos; a filosofia aplica a intuição à política comum.',
      },
      {
        autor: 'Alexis de Tocqueville', obra: 'A Democracia na América (1835)', aula: 'tocqueville',
        parecido: 'A tirania da maioria e a pressão do grupo sobre o pensamento individual.',
        diferente: 'Tocqueville teme a uniformidade; a filosofia teme também a trincheira, onde cada grupo vira inimigo do outro.',
      },
    ],
  },
  {
    id: 'tempo',
    tema: 'O tempo que nos resta',
    ideia: 'Cap. 12; Livro X, “Do Tempo”.',
    conexoes: [
      {
        autor: 'Sêneca', obra: 'Sobre a Brevidade da Vida', aula: 'seneca',
        parecido: 'A vida não é curta, nós é que a desperdiçamos. O capítulo 12 parte dele.',
        diferente: 'Sêneca escrevia para quem tinha tempo livre e culpava o indivíduo; a filosofia separa o desperdício escolhido do imposto (12.4).',
      },
      {
        autor: 'E. P. Thompson', obra: '“Tempo, disciplina de trabalho e capitalismo industrial” (1967)', aula: 'thompson',
        parecido: 'Mostra como o relógio da fábrica passou a governar a vida e o tempo virou dinheiro.',
        diferente: 'Thompson faz história; a filosofia transforma isso num princípio de justiça (21).',
      },
      {
        autor: 'Epicuro', obra: 'Carta a Meneceu',
        parecido: 'Pensar a morte para viver melhor.',
        diferente: 'Epicuro diz que a morte “nada é para nós”; a filosofia leva a sério o medo de morrer sem ter vivido.',
      },
      {
        autor: 'Liev Tolstói', obra: 'A Morte de Ivan Ilitch (1886)',
        parecido: 'Diante da morte, a pergunta “e se eu vivi errado?”. Aparece no salmo XVI.',
        diferente: 'Ivan Ilitch viveu errado por escolha e conformismo; a filosofia pergunta também pelo tempo que foi tirado.',
      },
    ],
  },
  {
    id: 'memoria',
    tema: 'Memória traída e consenso impotente',
    ideia: 'Cap. 13; Livro XI, “Da Memória”.',
    conexoes: [
      {
        autor: 'Primo Levi', obra: 'Os Afogados e os Sobreviventes (1986)',
        parecido: '“Aconteceu, logo pode acontecer de novo”: a epígrafe do capítulo 13.',
        diferente: 'Levi fala como testemunha; a filosofia pergunta como manter a memória quando as testemunhas morrem.',
      },
      {
        autor: 'Walter Benjamin', obra: 'Sobre o Conceito de História (1940)',
        parecido: 'Nem os mortos estarão seguros se o inimigo vencer: a memória como luta do presente.',
        diferente: 'Benjamin escreve com uma esperança messiânica; a filosofia fica na revolta que persiste.',
      },
      {
        autor: 'Marc Bloch', obra: 'Apologia da História (1949)', aula: 'bloch',
        parecido: 'A incompreensão do presente nasce da ignorância do passado.',
        diferente: 'Bloch defende o método do historiador; a filosofia defende o dever de lembrar.',
      },
    ],
  },
  {
    id: 'politica',
    tema: 'Democracia, Estado e economia',
    ideia: 'Caps. 14 a 17.',
    conexoes: [
      {
        autor: 'Amartya Sen', obra: 'Desenvolvimento como Liberdade (1999)', aula: 'sen',
        parecido: 'Liberdade como capacidades reais de fazer e ser. É a base da “liberdade condicionada”.',
        diferente: 'Sen se recusa a fazer uma lista fechada de capacidades; a filosofia ainda não decidiu se quer uma.',
      },
      {
        autor: 'Jean-Jacques Rousseau', obra: 'Do Contrato Social (1762)', aula: 'rousseau',
        parecido: 'Desconfia da representação: a soberania não pode ser representada. Parecido com o princípio 11.',
        diferente: 'Rousseau pensa em cidades pequenas; a filosofia propõe uma democracia até em escala global.',
      },
      {
        autor: 'Norberto Bobbio', obra: 'O Futuro da Democracia (1984)', aula: 'bobbio',
        parecido: 'As “promessas não cumpridas” da democracia, como a educação do cidadão e o fim dos poderes invisíveis.',
        diferente: 'Bobbio defende uma definição mínima, pelas regras do jogo; a filosofia pede mais da democracia.',
      },
      {
        autor: 'Friedrich Hayek', obra: 'O Caminho da Servidão (1944)', aula: 'hayek',
        parecido: 'Também teme o poder concentrado.',
        diferente: 'É o melhor crítico da ideia de que o Estado deve garantir uma base para todos. Ler Hayek testa os caps. 15 e 16.',
      },
      {
        autor: 'Elinor Ostrom', obra: 'Governando os Comuns (1990)', aula: 'ostrom',
        parecido: 'Comunidades conseguem gerir recursos em comum sem depender só do Estado ou do mercado.',
        diferente: 'Ostrom parte de casos medidos; a filosofia ainda está no nível dos princípios.',
      },
      {
        autor: 'Celso Furtado', obra: 'Formação Econômica do Brasil (1959)', aula: 'furtado',
        parecido: 'O subdesenvolvimento como estrutura, e não como atraso individual.',
        diferente: 'Furtado propõe um projeto nacional de desenvolvimento; a filosofia ainda não escolheu um modelo econômico (cap. 25).',
      },
    ],
  },
  {
    id: 'outro',
    tema: 'O outro e o limite: a Regra do Papel Alheio',
    ideia: 'Cap. 9.2, princípio 24; Livro VII, “Do Outro”.',
    conexoes: [
      {
        autor: 'Immanuel Kant', obra: 'Fundamentação da Metafísica dos Costumes (1785)', aula: 'kant',
        parecido: 'Tratar a humanidade sempre também como fim, nunca só como meio; o que tem dignidade não tem preço (salmo XII).',
        diferente: 'Kant deduz da razão; a filosofia parte da imagem do papel e do lápis.',
      },
      {
        autor: 'John Stuart Mill', obra: 'Sobre a Liberdade (1859)',
        parecido: 'O princípio do dano: a liberdade vai até onde começa o dano ao outro. É quase a Regra do Papel Alheio.',
        diferente: 'Mill é muito mais tolerante com ideias, mesmo as odiosas, do que o princípio 24.',
      },
      {
        autor: 'Friedrich Nietzsche', obra: 'Assim Falou Zaratustra (1883)', aula: 'nietzsche',
        parecido: 'Criar os próprios valores em vez de herdá-los prontos; “derreta o bezerro” lembra a desconfiança dele com os ídolos.',
        diferente: 'Nietzsche despreza a compaixão como valor de rebanho; a filosofia coloca o cuidado com o outro no centro.',
      },
    ],
  },
];
