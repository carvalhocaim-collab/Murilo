/**
 * Treino de redação do ENEM: as 5 competências, os motivos de nota zero e propostas de treino.
 * As competências seguem a Cartilha do Participante do INEP, em palavras nossas. Confira a
 * cartilha do ano da sua prova, porque detalhes podem mudar.
 * As propostas são originais, no formato do ENEM. Não são temas oficiais.
 */

export type Competencia = {
  n: 1 | 2 | 3 | 4 | 5;
  nome: string;
  oQueAvalia: string;
  paraTirar200: string[];
  errosComuns: string[];
  /** perguntas para conferir o próprio texto, quando a Coruja não está disponível */
  confira: string[];
};

export const COMPETENCIAS: Competencia[] = [
  {
    n: 1,
    nome: 'Norma padrão da língua escrita',
    oQueAvalia: 'Se você escreve no português formal: ortografia, acentuação, concordância, regência, pontuação, crase e construção das frases.',
    paraTirar200: [
      'No máximo uma ou duas falhas pequenas no texto inteiro.',
      'Frases completas, sem períodos enormes nem frases cortadas no meio.',
      'Nada de gírias, abreviações ou marcas de fala ("tipo", "né", "aí").',
    ],
    errosComuns: ['Vírgula entre sujeito e verbo.', 'Crase antes de palavra masculina ou de verbo.', '"Mas" no lugar de "mais", "a" no lugar de "há".', 'Frases sem verbo principal.'],
    confira: ['Li o texto em voz alta procurando frases que ficam sem fôlego?', 'Conferi a crase e a concordância em cada parágrafo?', 'Tirei toda marca de conversa informal?'],
  },
  {
    n: 2,
    nome: 'Tema, tipo de texto e repertório',
    oQueAvalia:
      'Se você entendeu o tema por completo, escreveu um texto dissertativo-argumentativo em prosa e usou conhecimentos de outras áreas (repertório) de forma produtiva, ligados à discussão.',
    paraTirar200: [
      'Tratar o tema inteiro, com todas as palavras-chave do recorte, e não só o assunto geral.',
      'Repertório legítimo (de fora dos textos motivadores), pertinente ao tema e usado para argumentar, não só citado.',
      'Estrutura completa: introdução com tese, desenvolvimento e conclusão.',
    ],
    errosComuns: ['Tangenciar: falar do assunto geral e esquecer o recorte.', 'Citação "de enfeite", sem ligação com o argumento.', 'Copiar trechos dos textos motivadores.'],
    confira: ['Minha tese responde exatamente ao tema, com o recorte inteiro?', 'Cada repertório ajuda a provar algo, ou só aparece?', 'Usei alguma ideia que não estava nos textos motivadores?'],
  },
  {
    n: 3,
    nome: 'Organização dos argumentos',
    oQueAvalia: 'Se você escolhe, organiza e desenvolve informações, fatos e opiniões para defender um ponto de vista, com um projeto de texto claro.',
    paraTirar200: [
      'Um projeto de texto visível: a tese anuncia os argumentos, e cada parágrafo desenvolve um deles.',
      'Argumentos explicados (causa, consequência, exemplo), não só afirmados.',
      'Autoria: o texto interpreta, não apenas lista informações.',
    ],
    errosComuns: ['Parágrafos que repetem a mesma ideia.', 'Informação solta, sem explicar por que ela prova a tese.', 'Contradição entre a introdução e a conclusão.'],
    confira: ['Dá para resumir cada parágrafo em uma frase diferente?', 'Cada argumento tem um "porque" e um "por isso"?', 'A conclusão retoma a tese da introdução?'],
  },
  {
    n: 4,
    nome: 'Coesão',
    oQueAvalia: 'Se você liga bem frases e parágrafos com conectivos, pronomes e retomadas, sem repetir palavras demais.',
    paraTirar200: [
      'Conectivos variados entre os parágrafos e dentro deles ("além disso", "nesse sentido", "portanto", "contudo").',
      'Retomadas com pronomes e sinônimos, em vez de repetir o mesmo nome.',
      'Poucas inadequações no uso dos conectivos.',
    ],
    errosComuns: ['Conectivo com sentido errado (usar "portanto" sem conclusão).', 'Repetir a mesma palavra várias vezes no parágrafo.', 'Parágrafos que começam sem nenhuma ligação com o anterior.'],
    confira: ['Cada parágrafo começa com uma ligação ao anterior?', 'Algum conectivo aparece mais de duas vezes?', 'Troquei repetições por pronomes ou sinônimos?'],
  },
  {
    n: 5,
    nome: 'Proposta de intervenção',
    oQueAvalia:
      'Se você propõe uma solução detalhada para o problema discutido, ligada aos seus argumentos e respeitando os direitos humanos.',
    paraTirar200: [
      'Os cinco elementos: agente (quem faz), ação (o que faz), modo ou meio (como faz), finalidade ou efeito (para quê) e detalhamento de um deles.',
      'Proposta ligada ao problema que você discutiu no desenvolvimento.',
      'Respeito aos direitos humanos: nada de violência, punição cruel ou exclusão de grupos.',
    ],
    errosComuns: ['Agente vago ("alguém", "a sociedade deve se conscientizar").', 'Proposta solta, que não resolve o problema discutido.', 'Esquecer o detalhamento.'],
    confira: ['Tem agente, ação, meio, finalidade e um detalhamento?', 'A proposta resolve o problema dos meus argumentos?', 'Ela respeita os direitos humanos?'],
  },
];

export const NOTA_ZERO = [
  'Fuga total ao tema.',
  'Não obedecer ao tipo dissertativo-argumentativo (por exemplo, escrever um poema ou uma narrativa).',
  'Texto com até 7 linhas escritas.',
  'Parte do texto desconectada do tema de propósito, ou impropérios e desenhos.',
  'Cópia dos textos motivadores sem texto próprio suficiente.',
  'Folha em branco, ou texto em língua estrangeira.',
];

export type Proposta = {
  id: string;
  tema: string;
  textos: { texto: string; fonte: string }[];
  /** aulas do app que dão repertório para este tema */
  aulas: string[];
  dicaRecorte: string;
};

export const PROPOSTAS: Proposta[] = [
  {
    id: 'desinformacao',
    tema: 'Desafios para combater a desinformação nas redes sociais no Brasil',
    textos: [
      { texto: 'Notícias falsas costumam se espalhar mais depressa que as verdadeiras, porque despertam emoções fortes, como medo e indignação, e são compartilhadas antes de qualquer checagem.', fonte: 'Texto de apoio do app, com base em estudos sobre circulação de notícias nas redes.' },
      { texto: 'Os algoritmos das plataformas mostram mais o que prende a atenção de cada pessoa. Isso pode fechar o usuário numa bolha em que ele só encontra opiniões parecidas com as suas.', fonte: 'Texto de apoio do app.' },
      { texto: 'Agências de checagem e projetos de educação midiática ensinam a conferir a fonte, a data e o autor de uma informação antes de compartilhar.', fonte: 'Texto de apoio do app.' },
    ],
    aulas: ['kahneman', 'arendt', 'popper'],
    dicaRecorte: 'O recorte é "desafios" e "redes sociais no Brasil". Não basta falar de mentira em geral: explique por que é difícil combatê-la nas redes, aqui.',
  },
  {
    id: 'saude-mental-jovens',
    tema: 'Caminhos para valorizar a saúde mental dos jovens brasileiros',
    textos: [
      { texto: 'Ansiedade e depressão aparecem cedo: muitos transtornos mentais começam antes dos 25 anos, segundo a Organização Mundial da Saúde.', fonte: 'OMS, materiais sobre saúde mental de adolescentes.' },
      { texto: 'Os Centros de Atenção Psicossocial (CAPS), criados a partir da reforma psiquiátrica e da Lei 10.216/2001, atendem pessoas com sofrimento psíquico grave em serviços abertos, perto da comunidade.', fonte: 'Lei 10.216/2001; Ministério da Saúde.' },
      { texto: 'Falar sobre sofrimento ainda é visto por muitos como fraqueza, o que atrasa a procura por ajuda.', fonte: 'Texto de apoio do app.' },
    ],
    aulas: ['frankl', 'freud', 'durkheim'],
    dicaRecorte: 'O recorte é "jovens" e "valorizar". Fale do preconceito com o tema e do acesso ao cuidado, e não só de doenças.',
  },
  {
    id: 'desperdicio-alimentos',
    tema: 'O desafio de reduzir o desperdício de alimentos no Brasil',
    textos: [
      { texto: 'A FAO estima que cerca de um terço dos alimentos produzidos no mundo se perde ou é desperdiçado entre a colheita e o prato.', fonte: 'FAO, Global food losses and food waste (2011), estimativa.' },
      { texto: 'Ao mesmo tempo, milhões de brasileiros convivem com a insegurança alimentar, sem a certeza de ter comida suficiente todos os dias.', fonte: 'Texto de apoio do app, com base nos inquéritos sobre insegurança alimentar.' },
      { texto: 'Bancos de alimentos recolhem produtos que seriam descartados por defeitos de aparência e os entregam a instituições sociais.', fonte: 'Texto de apoio do app.' },
    ],
    aulas: ['sen', 'smith', 'ostrom'],
    dicaRecorte: 'Ligue desperdício e fome: o problema não é só produzir mais, mas fazer o alimento chegar a quem precisa.',
  },
  {
    id: 'celular-escola',
    tema: 'Os impactos do uso excessivo do celular na aprendizagem dos estudantes',
    textos: [
      { texto: 'Em janeiro de 2025 foi sancionada a Lei 15.100, que restringe o uso de celulares pelos alunos nas escolas de educação básica, com exceções para fins pedagógicos e de acessibilidade.', fonte: 'Lei 15.100/2025.' },
      { texto: 'Notificações constantes interrompem a concentração. Voltar ao que se fazia depois de cada interrupção custa tempo e esforço.', fonte: 'Texto de apoio do app, com base em pesquisas sobre atenção.' },
      { texto: 'O celular também pode ser ferramenta de estudo: dicionários, videoaulas e aplicativos de revisão cabem no bolso.', fonte: 'Texto de apoio do app.' },
    ],
    aulas: ['kahneman', 'skinner', 'vigotski'],
    dicaRecorte: 'O tema fala de "uso excessivo", não do celular em si. Discuta o excesso e como transformar a ferramenta em aliada.',
  },
  {
    id: 'acessibilidade',
    tema: 'Desafios para garantir a acessibilidade das pessoas com deficiência no Brasil',
    textos: [
      { texto: 'A Lei Brasileira de Inclusão (Lei 13.146/2015) afirma que a deficiência resulta do encontro entre impedimentos da pessoa e barreiras do ambiente e da sociedade.', fonte: 'Lei 13.146/2015, Estatuto da Pessoa com Deficiência.' },
      { texto: 'Calçadas quebradas, ônibus sem elevador e sites sem descrição de imagens são barreiras do dia a dia.', fonte: 'Texto de apoio do app.' },
      { texto: 'A Libras é reconhecida como meio legal de comunicação e expressão no Brasil pela Lei 10.436/2002.', fonte: 'Lei 10.436/2002.' },
    ],
    aulas: ['goffman', 'rawls', 'sen'],
    dicaRecorte: 'Use a ideia de barreira: o problema está mais no ambiente e nas atitudes do que na pessoa.',
  },
  {
    id: 'memoria-escravidao',
    tema: 'A importância de preservar a memória da escravidão na sociedade brasileira',
    textos: [
      { texto: 'O Brasil recebeu cerca de 4,8 milhões de africanos escravizados pelo tráfico atlântico, mais que qualquer outro lugar das Américas, e foi o último país do continente a abolir a escravidão, em 1888.', fonte: 'Slave Voyages (banco de dados do tráfico); Lei Áurea, 1888.' },
      { texto: 'A Lei 10.639/2003 tornou obrigatório o ensino de história e cultura afro-brasileira nas escolas.', fonte: 'Lei 10.639/2003.' },
      { texto: 'O Cais do Valongo, no Rio de Janeiro, por onde desembarcaram centenas de milhares de africanos, foi reconhecido como Patrimônio Mundial pela UNESCO em 2017.', fonte: 'UNESCO, 2017.' },
    ],
    aulas: ['florestan', 'sergio-buarque', 'bloch'],
    dicaRecorte: 'O recorte é "memória": por que lembrar importa hoje, e como o esquecimento ajuda a manter desigualdades.',
  },
  {
    id: 'leitura',
    tema: 'Caminhos para ampliar o acesso à leitura no Brasil',
    textos: [
      { texto: 'Muitos municípios brasileiros têm poucas bibliotecas públicas, e algumas funcionam em horários que não combinam com quem trabalha ou estuda.', fonte: 'Texto de apoio do app.' },
      { texto: 'O hábito de ler costuma passar de uma geração para outra: crianças que veem adultos lendo tendem a ler mais.', fonte: 'Texto de apoio do app, com base em pesquisas sobre hábitos de leitura.' },
      { texto: 'Livros digitais, audiolivros e clubes de leitura nas redes abrem novas portas, mas dependem de internet e de aparelhos.', fonte: 'Texto de apoio do app.' },
    ],
    aulas: ['bourdieu', 'vigotski', 'sen'],
    dicaRecorte: 'Separe "acesso" (ter livros por perto) de "hábito" (querer ler). Uma boa redação trata dos dois.',
  },
  {
    id: 'clima-cidades',
    tema: 'Desafios para enfrentar os efeitos das mudanças climáticas nas cidades brasileiras',
    textos: [
      { texto: 'Em 2024, chuvas extremas causaram uma enchente histórica no Rio Grande do Sul, que atingiu centenas de municípios e desalojou milhares de pessoas.', fonte: 'Texto de apoio do app, com base na cobertura das enchentes de 2024.' },
      { texto: 'Ruas asfaltadas e poucas áreas verdes deixam a água da chuva sem lugar para escoar e tornam os bairros mais quentes.', fonte: 'Texto de apoio do app.' },
      { texto: 'As famílias mais pobres costumam morar em encostas e margens de rios, as áreas de maior risco.', fonte: 'Texto de apoio do app.' },
    ],
    aulas: ['ostrom', 'furtado', 'sagan'],
    dicaRecorte: 'O foco são as cidades e os efeitos. Ligue clima e desigualdade: quem sofre mais e por quê.',
  },
];

export const propostaPorId = new Map(PROPOSTAS.map((p) => [p.id, p]));

/** Estimativa de linhas na folha do ENEM (cerca de 70 caracteres por linha manuscrita). */
export function contarTexto(texto: string) {
  const limpo = texto.trim();
  const palavras = limpo ? limpo.split(/\s+/).length : 0;
  const paragrafos = limpo ? limpo.split(/\n\s*\n|\n/).filter((p) => p.trim()).length : 0;
  const linhas = limpo
    ? limpo.split(/\n/).filter((p) => p.trim()).reduce((s, p) => s + Math.max(1, Math.ceil(p.trim().length / 70)), 0)
    : 0;
  return { palavras, paragrafos, linhas };
}
