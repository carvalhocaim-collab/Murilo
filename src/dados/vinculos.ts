import type { Pessoa } from './relacoes';

// Tipos de vínculo: cada relação pede uma abordagem diferente.
// Livros e pesquisas vêm com o nível de evidência, como no resto do app.

export type TipoVinculo = 'amor' | 'amizade' | 'pais' | 'irmaos' | 'familia' | 'outro';

export type Guia = {
  id: TipoVinculo;
  nome: string;
  plural: string;
  rotuloNovo: string;
  resumo: string;
  abordagem: { titulo: string; texto: string; fonte: string }[];
  livros: { autor: string; titulo: string; ideia: string; evidencia: string }[];
  perguntas: string[];
  cuidado: string;
};

export const GUIAS: Guia[] = [
  {
    id: 'amor', nome: 'Amor', plural: 'Amor', rotuloNovo: 'Namoro ou casamento',
    resumo: 'Uma relação de amor se sustenta em pequenos gestos diários, em como vocês brigam e em como fazem as pazes.',
    abordagem: [
      { titulo: 'Muito mais gestos bons do que ruins', texto: 'Casais estáveis tiveram cerca de cinco interações positivas para cada negativa durante conflitos.', fonte: 'Gottman e Levenson, 1992' },
      { titulo: 'Cuidado com os “quatro cavaleiros”', texto: 'Crítica ao caráter, desprezo, defensividade e silêncio de pedra previram separação. Reclame do fato, não da pessoa.', fonte: 'Gottman, 1994' },
      { titulo: 'Responda aos chamados', texto: 'Um “olha isso” é um pedido de atenção. Casais que se viravam para esses chamados ficaram mais juntos.', fonte: 'Driver e Gottman, 2004' },
      { titulo: 'Comemore as boas notícias', texto: 'Responder com interesse ativo quando o outro conta algo bom fortalece a relação.', fonte: 'Gable e colegas, 2004' },
      { titulo: 'Elogio que “cola”', texto: 'Para quem tem autoestima baixa, diga o que o gesto significa para você, não só o elogio solto.', fonte: 'Marigold, Holmes e Ross, 2007' },
      { titulo: 'Reparo depois da briga', texto: 'Uma piada, um toque ou “desculpa, exagerei” no meio do conflito evita que ele cresça.', fonte: 'Gottman, pesquisa sobre tentativas de reparo' },
    ],
    livros: [
      { autor: 'John Gottman e Nan Silver', titulo: 'Os sete princípios para o casamento dar certo (1999)', ideia: 'Mapas do amor, admiração, virar-se para o outro e lidar com conflitos que não têm solução.', evidencia: 'Baseado em décadas de pesquisa com casais; o livro simplifica alguns resultados.' },
      { autor: 'Sue Johnson', titulo: 'Hold Me Tight (2008)', ideia: 'Por trás de muitas brigas está a pergunta “você está aí por mim?”.', evidencia: 'Base da terapia focada nas emoções, que tem bons estudos clínicos.' },
      { autor: 'bell hooks', titulo: 'Tudo sobre o amor (2000)', ideia: 'Amor é uma prática de cuidado, respeito, confiança e responsabilidade, não só um sentimento.', evidencia: 'Ensaio filosófico, não pesquisa.' },
    ],
    perguntas: [
      'Como você gosta que eu mostre que te amo?',
      'O que eu faço que te faz sentir mais segura(o) com a gente?',
      'Tem algo que te chateou e você não falou?',
      'Qual foi o nosso melhor dia até agora? Por quê?',
    ],
    cuidado: 'Não use a ficha para “ganhar” discussões. Ela serve para entender melhor, não para cobrar.',
  },
  {
    id: 'amizade', nome: 'Amizade', plural: 'Amizades', rotuloNovo: 'Amigo ou amiga',
    resumo: 'Amizades crescem com tempo juntos, perguntas, respostas atentas e contato regular.',
    abordagem: [
      { titulo: 'Tempo junto', texto: 'Virar amigo próximo levou mais de 200 horas juntos, conversando e se divertindo.', fonte: 'Hall, 2019' },
      { titulo: 'Procure sem esperar motivo', texto: 'Quem recebe um “lembrei de você” gosta mais do que quem manda imagina.', fonte: 'Liu e colegas, 2022' },
      { titulo: 'Pergunte e continue o assunto', texto: 'Perguntas de continuação aumentam a simpatia.', fonte: 'Huang e colegas, 2017' },
      { titulo: 'Abra-se aos poucos', texto: 'A proximidade cresce quando os dois contam coisas pessoais, aos poucos.', fonte: 'Aron e colegas, 1997' },
    ],
    livros: [
      { autor: 'Robin Dunbar', titulo: 'Amigos (2021)', ideia: 'Temos poucos amigos próximos e eles esfriam sem contato.', evidencia: 'Escrito por pesquisador, com base em estudos.' },
      { autor: 'Marisa Franco', titulo: 'Platonic (2022)', ideia: 'Amizade adulta pede iniciativa: chamar, combinar, aparecer.', evidencia: 'Divulgação científica, com bastante pesquisa citada.' },
      { autor: 'Aristóteles', titulo: 'Ética a Nicômaco, livros VIII e IX', ideia: 'Amizades por utilidade, por prazer e pelo bem do outro.', evidencia: 'Filosofia, não pesquisa.' },
    ],
    perguntas: [
      'O que foi a melhor parte da sua semana?',
      'Tem alguma coisa que você quer muito fazer e ainda não fez?',
      'Como você gosta de ser apoiado quando está mal?',
      'O que a nossa amizade significa para você?',
    ],
    cuidado: 'Amigos não são projeto. Use o plano para lembrar de cuidar, não para medir a pessoa.',
  },
  {
    id: 'pais', nome: 'Mãe ou pai', plural: 'Mãe e pai', rotuloNovo: 'Mãe, pai ou quem te criou',
    resumo: 'Com pai e mãe, a relação muda quando o filho cresce: menos obediência, mais conversa entre adultos.',
    abordagem: [
      { titulo: 'Sentimentos misturados são normais', texto: 'Pais e filhos adultos costumam sentir amor e irritação ao mesmo tempo. Isso não quer dizer que a relação vai mal.', fonte: 'Fingerman e colegas, pesquisa sobre ambivalência entre gerações' },
      { titulo: 'Fale do que sente, não do que ela “é”', texto: 'Observação, sentimento, necessidade e pedido ajudam em conversas difíceis em família.', fonte: 'Rosenberg, Comunicação Não Violenta' },
      { titulo: 'Interesse pela vida dela', texto: 'Pergunte da história, da juventude e dos sonhos dela. Pais também são pessoas fora do papel de pais.', fonte: 'Princípio de responsividade (Reis e Shaver)' },
      { titulo: 'Pequenos rituais', texto: 'Um café, uma série juntos, uma ligação fixa na semana mantêm o laço sem grandes conversas.', fonte: 'Gottman, rituais de conexão' },
    ],
    livros: [
      { autor: 'Harriet Lerner', titulo: 'A dança da raiva (1985)', ideia: 'Como sair de brigas que se repetem em família mudando o seu próprio passo.', evidencia: 'Escrito por psicóloga clínica, com base em casos; pouca pesquisa direta.' },
      { autor: 'Marshall Rosenberg', titulo: 'Comunicação Não Violenta (1999)', ideia: 'Um roteiro para falar sem acusar e ouvir sem se defender.', evidencia: 'Útil na prática; poucos estudos, de qualidade variada.' },
      { autor: 'John Gottman e Joan DeClaire', titulo: 'The Relationship Cure (2001)', ideia: 'Os chamados de atenção também valem para pais e filhos.', evidencia: 'Baseado na pesquisa do autor.' },
    ],
    perguntas: [
      'Como você era quando tinha a minha idade?',
      'Qual foi a decisão mais difícil que você já tomou?',
      'Do que você mais se orgulha na sua vida?',
      'Tem alguma coisa que você gostaria que a gente fizesse mais juntos?',
    ],
    cuidado: 'Se houver violência ou abuso, o melhor caminho é buscar ajuda de um adulto de confiança ou de um profissional, não só ferramentas do app.',
  },
  {
    id: 'irmaos', nome: 'Irmão ou irmã', plural: 'Irmãos', rotuloNovo: 'Irmão ou irmã',
    resumo: 'Irmãos dividem história e às vezes rivalidade. Dá para virar amizade com tempo e respeito ao espaço de cada um.',
    abordagem: [
      { titulo: 'Diversão juntos', texto: 'Momentos divertidos em comum pesam muito na qualidade da relação entre irmãos.', fonte: 'Kramer, pesquisa sobre relações entre irmãos' },
      { titulo: 'Sem comparação', texto: 'Ser comparado com o irmão alimenta rivalidade. Valorize o que é só dele.', fonte: 'Faber e Mazlish; pesquisas sobre tratamento diferente pelos pais' },
      { titulo: 'Resolva a briga do jeito certo', texto: 'Ouvir o lado do outro e buscar uma solução juntos funciona melhor do que ganhar.', fonte: 'Kramer, programa Fun with Sisters and Brothers' },
    ],
    livros: [
      { autor: 'Adele Faber e Elaine Mazlish', titulo: 'Irmãos sem rivalidade (1987)', ideia: 'Escrito para pais, mas mostra de onde vem a rivalidade e como ela diminui.', evidencia: 'Prático, baseado em oficinas; pouca pesquisa formal.' },
      { autor: 'Jeffrey Kluger', titulo: 'The Sibling Effect (2011)', ideia: 'O que a ciência sabe sobre como irmãos moldam a vida um do outro.', evidencia: 'Jornalismo científico.' },
    ],
    perguntas: [
      'Qual é a sua memória favorita da gente quando era criança?',
      'O que você acha que eu não sei sobre você?',
      'Tem algo que eu fazia que te irritava e ainda irrita?',
    ],
    cuidado: 'Não precisa ser melhor amigo do seu irmão. O objetivo é respeito e alguma alegria juntos.',
  },
  {
    id: 'familia', nome: 'Família', plural: 'Outros familiares', rotuloNovo: 'Avós, tios, primos',
    resumo: 'Com outros familiares, contato regular e interesse pela história deles fazem a diferença.',
    abordagem: [
      { titulo: 'Pergunte da história', texto: 'Avós e tios guardam a história da família. Perguntar é um jeito fácil de aproximar.', fonte: 'Princípio de responsividade (Reis e Shaver)' },
      { titulo: 'Contato curto e frequente', texto: 'Uma mensagem ou ligação rápida mantém o laço melhor que visitas raras e longas.', fonte: 'Dunbar, 2021' },
      { titulo: 'Conhecer a história da família', texto: 'Jovens que sabiam mais histórias da família mostraram mais autoestima e resiliência.', fonte: 'Duke, Lazarus e Fivush, 2008' },
      { titulo: 'Avós e netos próximos', texto: 'Laços fortes entre avós e netos adultos foram ligados a menos sintomas de depressão nos dois lados.', fonte: 'Moorman e Stokes, 2016' },
    ],
    livros: [
      { autor: 'Bruce Feiler', titulo: 'The Secrets of Happy Families (2013)', ideia: 'Rituais, histórias da família contadas em voz alta e combinados simples.', evidencia: 'Jornalismo, que resume pesquisas como a de Duke e Fivush.' },
      { autor: 'Marshall Rosenberg', titulo: 'Comunicação Não Violenta (1999)', ideia: 'Falar sem acusar e ouvir sem se defender.', evidencia: 'Útil na prática; poucos estudos.' },
    ],
    perguntas: ['Como era a família quando você era jovem?', 'Qual conselho você daria para alguém da minha idade?', 'Como seus pais se conheceram?', 'Qual foi a época mais difícil da família e como vocês passaram por ela?'],
    cuidado: 'Cada família tem seu ritmo. Comece pequeno.',
  },
  {
    id: 'outro', nome: 'Outro', plural: 'Outras pessoas', rotuloNovo: 'Colega, professor, outro',
    resumo: 'Para colegas, professores e conhecidos: respeito, interesse real e combinados claros.',
    abordagem: [
      { titulo: 'Interesse real', texto: 'Perguntar e lembrar do que a pessoa contou mostra respeito.', fonte: 'Huang e colegas, 2017' },
      { titulo: 'Agradeça por escrito', texto: 'Quem recebe um agradecimento fica mais feliz do que quem escreve imagina.', fonte: 'Kumar e Epley, 2018' },
      { titulo: 'Peça ajuda sem medo', texto: 'As pessoas topam ajudar bem mais do que a gente prevê.', fonte: 'Flynn e Lake, 2008' },
    ],
    livros: [
      { autor: 'Douglas Stone, Bruce Patton e Sheila Heen', titulo: 'Conversas difíceis (1999)', ideia: 'Toda conversa difícil tem três partes: o que aconteceu, os sentimentos e o que ela diz sobre quem somos.', evidencia: 'Do Projeto de Negociação de Harvard; prático, pouca pesquisa formal.' },
      { autor: 'Dale Carnegie', titulo: 'Como Fazer Amigos e Influenciar Pessoas (1936)', ideia: 'Mostre interesse real e lembre o nome das pessoas.', evidencia: 'Autoajuda baseada em histórias.' },
    ],
    perguntas: ['O que te trouxe até aqui?', 'Em que você está trabalhando agora?'],
    cuidado: 'Nem toda relação precisa ser próxima.',
  },
];

export const guiaPorTipo = new Map(GUIAS.map((g) => [g.id, g]));
export const guiaDe = (tipo?: TipoVinculo) => guiaPorTipo.get(tipo ?? 'amizade')!;

/** Adivinha o tipo pelo texto do vínculo, para fichas antigas. Você pode trocar depois. */
export function tipoPeloVinculo(vinculo: string): TipoVinculo {
  const v = vinculo.toLowerCase();
  if (/\b(meu amor|namorad|esposa|marido|noiv|ficante|crush)/.test(v)) return 'amor';
  if (/\b(m[aã]e|pai|madrasta|padrasto)\b/.test(v)) return 'pais';
  if (/\b(irm[aã]o?s?|irm[aã])\b/.test(v)) return 'irmaos';
  if (/\b(av[oóô]|tio|tia|prim[oa]|sobrinh)/.test(v)) return 'familia';
  if (/\b(professor|chefe|colega de trabalho)/.test(v)) return 'outro';
  return 'amizade';
}

/** O tipo escolhido na ficha ou, se não houver, o adivinhado pelo vínculo. */
export const tipoDe = (p: Pick<Pessoa, 'tipo' | 'vinculo'>): TipoVinculo => p.tipo ?? tipoPeloVinculo(p.vinculo);
