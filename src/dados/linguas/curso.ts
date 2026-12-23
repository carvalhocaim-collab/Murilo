// O curso de cada língua: etapas em ordem, lições de gramática, guia de pronúncia e o método.
// Escrito pelo Claude em dezembro de 2026, ainda a revisar.
// No russo, o acento agudo (´) marca a sílaba tônica.
import type { IdLingua } from './conteudo';
import { LICOES_NOVAS } from './licoesNovas';

// ---- Lições de gramática ----

export type Exemplo = { alvo: string; pt: string };
export type Licao = {
  id: string;
  lingua: IdLingua;
  etapa: number;
  titulo: string;
  /** a ideia em uma frase */
  resumo: string;
  explicacao: string[];
  exemplos: Exemplo[];
  /** erro comum de quem fala português */
  cuidado?: string;
  /** frases para treinar: viram cartões (português → língua) */
  treino: Exemplo[];
};

const LICOES_BASE: Licao[] = [
  // ---------- Inglês (a etapa de cada lição está no campo "etapa") ----------
  {
    id: 'to-be', lingua: 'en', etapa: 1, titulo: 'O verbo "to be" (ser e estar)',
    resumo: 'Um verbo só para "ser" e "estar": am, is, are.',
    explicacao: [
      'Em inglês, "ser" e "estar" são o mesmo verbo: to be. No presente ele tem três formas: I am, he/she/it is, you/we/they are.',
      'Na fala, quase sempre se junta ao pronome: I\'m, you\'re, he\'s, it\'s, we\'re, they\'re.',
      'Para negar, ponha "not" depois: I\'m not, he isn\'t, they aren\'t. Para perguntar, inverta: Are you tired? Is she here?',
    ],
    exemplos: [
      { alvo: "I'm a student.", pt: 'Eu sou estudante.' },
      { alvo: "She's tired.", pt: 'Ela está cansada.' },
      { alvo: 'Are you from Brazil?', pt: 'Você é do Brasil?' },
      { alvo: "It isn't easy.", pt: 'Não é fácil.' },
    ],
    cuidado: 'Em inglês a frase sempre tem sujeito: "It is cold" (está frio), nunca só "Is cold".',
    treino: [
      { alvo: "I'm tired.", pt: 'Eu estou cansado.' },
      { alvo: 'We are students.', pt: 'Nós somos estudantes.' },
      { alvo: 'Is it easy?', pt: 'É fácil?' },
      { alvo: "They aren't here.", pt: 'Eles não estão aqui.' },
      { alvo: "It's cold.", pt: 'Está frio.' },
    ],
  },
  {
    id: 'artigos', lingua: 'en', etapa: 1, titulo: 'Artigos: a, an, the',
    resumo: '"A/an" = um, uma. "The" = o, a, os, as.',
    explicacao: [
      '"A" e "an" significam "um" ou "uma". Use "an" antes de som de vogal: an apple, an hour (o h não soa).',
      '"The" serve para o, a, os e as, no singular e no plural, sem mudar.',
      'Ao falar de algo em geral, o inglês não usa artigo: "Books are important" (os livros são importantes, em geral).',
    ],
    exemplos: [
      { alvo: 'a book', pt: 'um livro' },
      { alvo: 'an idea', pt: 'uma ideia' },
      { alvo: 'the books', pt: 'os livros' },
      { alvo: 'I like music.', pt: 'Eu gosto de música (em geral).' },
    ],
    cuidado: 'Não traduza o artigo do português quando se fala em geral: "Life is short", não "The life is short".',
    treino: [
      { alvo: 'an apple', pt: 'uma maçã' },
      { alvo: 'the teacher', pt: 'o professor' },
      { alvo: 'Life is short.', pt: 'A vida é curta.' },
      { alvo: 'I have a question.', pt: 'Eu tenho uma pergunta.' },
    ],
  },
  {
    id: 'plural-pronomes', lingua: 'en', etapa: 1, titulo: 'Pronomes, possessivos e plural',
    resumo: 'I, you, he, she, it, we, they; my, your, his, her; plural com -s.',
    explicacao: [
      'Pronomes: I (eu), you (você, vocês), he (ele), she (ela), it (para coisas e animais), we (nós), they (eles, elas).',
      'Possessivos vêm antes da coisa e não mudam com ela: my book, my books (meu livro, meus livros); his (dele), her (dela), our (nosso), their (deles).',
      'O plural quase sempre ganha -s: book, books. Alguns são irregulares: man → men, woman → women, child → children, person → people.',
    ],
    exemplos: [
      { alvo: 'my friends', pt: 'meus amigos' },
      { alvo: 'her book', pt: 'o livro dela' },
      { alvo: 'three children', pt: 'três crianças' },
      { alvo: 'Many people', pt: 'Muitas pessoas' },
    ],
    cuidado: 'O adjetivo não vai para o plural: "good books", nunca "goods books".',
    treino: [
      { alvo: 'our house', pt: 'a nossa casa' },
      { alvo: 'his name', pt: 'o nome dele' },
      { alvo: 'two women', pt: 'duas mulheres' },
      { alvo: 'good ideas', pt: 'boas ideias' },
    ],
  },
  {
    id: 'presente-simples', lingua: 'en', etapa: 2, titulo: 'Presente simples: hábitos e fatos',
    resumo: 'I work, she works: com he, she e it, o verbo ganha -s.',
    explicacao: [
      'O presente simples fala de hábitos, gostos e fatos: I read every day (leio todo dia).',
      'O verbo é igual para todos, menos he, she e it, que ganham -s: I live, she lives. Alguns mudam: go → goes, have → has, study → studies.',
    ],
    exemplos: [
      { alvo: 'I read every day.', pt: 'Eu leio todo dia.' },
      { alvo: 'She studies philosophy.', pt: 'Ela estuda filosofia.' },
      { alvo: 'He has a dog.', pt: 'Ele tem um cachorro.' },
    ],
    cuidado: 'O -s de "she works" é o erro mais comum de todos os níveis. Vale treinar até sair sem pensar.',
    treino: [
      { alvo: 'I study at night.', pt: 'Eu estudo à noite.' },
      { alvo: 'He works on Saturdays.', pt: 'Ele trabalha aos sábados.' },
      { alvo: 'She likes music.', pt: 'Ela gosta de música.' },
      { alvo: 'My brother goes to school.', pt: 'Meu irmão vai à escola.' },
    ],
  },
  {
    id: 'do-does', lingua: 'en', etapa: 2, titulo: 'Perguntas e negativas com do e does',
    resumo: 'Do you like…? I don\'t know. Does she…? She doesn\'t…',
    explicacao: [
      'Fora o verbo to be, perguntas e negativas no presente usam um ajudante: do (ou does, para he, she e it).',
      'Pergunta: Do you like coffee? Does he work here? Negativa: I don\'t like coffee. She doesn\'t work here.',
      'Quando o ajudante é "does", o verbo principal perde o -s: Does she live here? (não "lives").',
    ],
    exemplos: [
      { alvo: 'Do you speak English?', pt: 'Você fala inglês?' },
      { alvo: "I don't understand.", pt: 'Eu não entendo.' },
      { alvo: 'Does she like books?', pt: 'Ela gosta de livros?' },
      { alvo: "He doesn't know.", pt: 'Ele não sabe.' },
    ],
    treino: [
      { alvo: 'Do you like music?', pt: 'Você gosta de música?' },
      { alvo: "I don't have time.", pt: 'Eu não tenho tempo.' },
      { alvo: 'Where do you live?', pt: 'Onde você mora?' },
      { alvo: "She doesn't eat meat.", pt: 'Ela não come carne.' },
    ],
  },
  {
    id: 'can', lingua: 'en', etapa: 2, titulo: '"Can": poder e saber fazer',
    resumo: 'I can swim. Can you help me? Igual para todas as pessoas.',
    explicacao: [
      '"Can" indica capacidade, permissão e pedido. Não muda com a pessoa e o verbo seguinte vem sem "to": She can swim.',
      'Negativa: can\'t (cannot). Pergunta: Can you help me?',
    ],
    exemplos: [
      { alvo: 'I can read English.', pt: 'Eu consigo ler inglês.' },
      { alvo: 'Can I ask a question?', pt: 'Posso fazer uma pergunta?' },
      { alvo: "She can't come today.", pt: 'Ela não pode vir hoje.' },
    ],
    treino: [
      { alvo: 'Can you help me?', pt: 'Você pode me ajudar?' },
      { alvo: "I can't swim.", pt: 'Eu não sei nadar.' },
      { alvo: 'He can speak Russian.', pt: 'Ele sabe falar russo.' },
    ],
  },
  {
    id: 'there-is', lingua: 'en', etapa: 2, titulo: '"There is / there are": existir, ter',
    resumo: 'O "tem" de "tem um livro na mesa".',
    explicacao: [
      'Para dizer que algo existe num lugar, o português usa "tem" ou "há"; o inglês usa there is (singular) e there are (plural).',
      'Pergunta: Is there a bank near here? Negativa: There aren\'t any books.',
    ],
    exemplos: [
      { alvo: 'There is a book on the table.', pt: 'Tem um livro na mesa.' },
      { alvo: 'There are many questions.', pt: 'Há muitas perguntas.' },
      { alvo: 'Is there a problem?', pt: 'Tem algum problema?' },
    ],
    cuidado: 'Não use "have" para isso: "There is a park here", não "Have a park here".',
    treino: [
      { alvo: 'There is a cat in the house.', pt: 'Tem um gato na casa.' },
      { alvo: 'There are two books.', pt: 'Há dois livros.' },
      { alvo: 'Is there a bathroom here?', pt: 'Tem banheiro aqui?' },
    ],
  },
  {
    id: 'continuo', lingua: 'en', etapa: 3, titulo: 'Presente contínuo: o que está acontecendo',
    resumo: 'to be + verbo com -ing: I\'m reading.',
    explicacao: [
      'Para o que está acontecendo agora, use to be + verbo com -ing: I\'m reading (estou lendo).',
      'Também serve para planos já combinados: I\'m meeting her tomorrow.',
    ],
    exemplos: [
      { alvo: "I'm learning English.", pt: 'Estou aprendendo inglês.' },
      { alvo: 'What are you doing?', pt: 'O que você está fazendo?' },
      { alvo: "It's raining.", pt: 'Está chovendo.' },
    ],
    cuidado: 'Verbos de estado (like, know, want, understand) quase nunca vão para -ing: "I know", não "I\'m knowing".',
    treino: [
      { alvo: "I'm reading a book.", pt: 'Estou lendo um livro.' },
      { alvo: 'She is working now.', pt: 'Ela está trabalhando agora.' },
      { alvo: 'What are you thinking?', pt: 'O que você está pensando?' },
    ],
  },
  {
    id: 'passado', lingua: 'en', etapa: 3, titulo: 'Passado simples',
    resumo: 'Regulares com -ed (worked); os irregulares mais comuns se decoram.',
    explicacao: [
      'O passado simples conta o que aconteceu e terminou: I watched a video yesterday.',
      'Verbos regulares ganham -ed. O -ed tem três sons: /t/ depois de sons surdos (worked = "uârkt"), /d/ depois de sonoros (played = "pleid") e /ɪd/ só depois de t ou d (wanted = "uónt-id").',
      'Os irregulares mais usados: go → went, have → had, do → did, say → said, get → got, make → made, see → saw, think → thought, come → came, know → knew.',
      'Perguntas e negativas usam did, e o verbo volta ao normal: Did you see? I didn\'t see.',
    ],
    exemplos: [
      { alvo: 'I worked yesterday.', pt: 'Eu trabalhei ontem.' },
      { alvo: 'She went to Rome.', pt: 'Ela foi a Roma.' },
      { alvo: 'Did you read it?', pt: 'Você leu?' },
      { alvo: "I didn't know.", pt: 'Eu não sabia.' },
    ],
    cuidado: 'Não diga "work-ed" com o e: na maioria dos verbos o -ed não forma sílaba nova.',
    treino: [
      { alvo: 'I watched a movie.', pt: 'Eu assisti a um filme.' },
      { alvo: 'We went home.', pt: 'Nós fomos para casa.' },
      { alvo: 'Did you understand?', pt: 'Você entendeu?' },
      { alvo: 'He said no.', pt: 'Ele disse não.' },
      { alvo: 'I thought about it.', pt: 'Eu pensei sobre isso.' },
    ],
  },
  {
    id: 'futuro', lingua: 'en', etapa: 3, titulo: 'Futuro: going to e will',
    resumo: '"Going to" para planos; "will" para decisões na hora e previsões.',
    explicacao: [
      'Going to: algo já planejado ou que você vê que vai acontecer. I\'m going to study tonight.',
      'Will: decisão tomada na hora, promessa ou previsão. I\'ll help you. It will be fine.',
    ],
    exemplos: [
      { alvo: "I'm going to learn Russian.", pt: 'Eu vou aprender russo.' },
      { alvo: "I'll call you later.", pt: 'Eu te ligo mais tarde.' },
      { alvo: 'Will you come?', pt: 'Você vem?' },
    ],
    treino: [
      { alvo: "I'm going to read tonight.", pt: 'Vou ler hoje à noite.' },
      { alvo: "I'll help you.", pt: 'Eu te ajudo.' },
      { alvo: "It won't be easy.", pt: 'Não vai ser fácil.' },
    ],
  },
  {
    id: 'comparativo', lingua: 'en', etapa: 3, titulo: 'Comparar: bigger, more important, the best',
    resumo: 'Palavra curta ganha -er; longa ganha "more".',
    explicacao: [
      'Adjetivos curtos ganham -er e -est: big → bigger → the biggest.',
      'Adjetivos longos usam more e the most: important → more important → the most important.',
      'Irregulares: good → better → the best; bad → worse → the worst.',
    ],
    exemplos: [
      { alvo: 'Russian is harder than English.', pt: 'O russo é mais difícil que o inglês.' },
      { alvo: 'This book is more interesting.', pt: 'Este livro é mais interessante.' },
      { alvo: 'the best idea', pt: 'a melhor ideia' },
    ],
    treino: [
      { alvo: 'She is taller than me.', pt: 'Ela é mais alta que eu.' },
      { alvo: 'It is more difficult.', pt: 'É mais difícil.' },
      { alvo: 'This is the worst day.', pt: 'Este é o pior dia.' },
    ],
  },
  {
    id: 'present-perfect', lingua: 'en', etapa: 4, titulo: 'Present perfect: experiência e "até agora"',
    resumo: 'have + particípio: I have read it. Liga o passado ao agora.',
    explicacao: [
      'Use para experiências sem data (Have you ever been to Russia?), para algo que começou e continua (I have lived here for two years) e para resultado que importa agora (I\'ve lost my key).',
      'Se você diz quando foi (yesterday, in 2020), use o passado simples: I read it yesterday.',
      'For = há quanto tempo (for two years). Since = desde quando (since 2024).',
    ],
    exemplos: [
      { alvo: 'I have never been to Russia.', pt: 'Eu nunca fui à Rússia.' },
      { alvo: "She's lived here since 2020.", pt: 'Ela mora aqui desde 2020.' },
      { alvo: 'Have you finished?', pt: 'Você terminou?' },
    ],
    cuidado: 'Para "moro aqui há dois anos", o inglês não usa o presente simples: "I have lived here for two years".',
    treino: [
      { alvo: 'I have studied English for six months.', pt: 'Estudo inglês há seis meses.' },
      { alvo: 'Have you ever read Plato?', pt: 'Você já leu Platão?' },
      { alvo: "I haven't finished yet.", pt: 'Ainda não terminei.' },
    ],
  },
  {
    id: 'modais', lingua: 'en', etapa: 4, titulo: 'Modais: should, must, might, could',
    resumo: 'Conselho, obrigação e possibilidade, sem "to" depois.',
    explicacao: [
      'Should: conselho (You should sleep more). Must / have to: obrigação (I have to go). Might / may: talvez (It might rain). Could: possibilidade ou pedido educado (Could you repeat?).',
      'Como "can", não mudam com a pessoa e o verbo vem sem "to": She should go.',
    ],
    exemplos: [
      { alvo: 'You should read this.', pt: 'Você deveria ler isto.' },
      { alvo: 'I have to study.', pt: 'Eu tenho que estudar.' },
      { alvo: 'It might be true.', pt: 'Pode ser verdade.' },
    ],
    treino: [
      { alvo: 'You should rest.', pt: 'Você deveria descansar.' },
      { alvo: 'Could you help me?', pt: 'Você poderia me ajudar?' },
      { alvo: 'It might not work.', pt: 'Pode não funcionar.' },
    ],
  },
  {
    id: 'condicional', lingua: 'en', etapa: 5, titulo: 'Condicionais: if',
    resumo: 'If + presente, will (real). If + passado, would (imaginado).',
    explicacao: [
      'Situação real ou provável: If it rains, I will stay home.',
      'Situação imaginada: If I had more time, I would read more. Com "to be", o mais formal é "were" para todos: If I were you…',
    ],
    exemplos: [
      { alvo: "If you study, you'll learn.", pt: 'Se você estudar, vai aprender.' },
      { alvo: 'If I were rich, I would travel.', pt: 'Se eu fosse rico, viajaria.' },
    ],
    cuidado: 'Não use "will" depois de "if": "If it rains", não "If it will rain".',
    treino: [
      { alvo: 'If I have time, I will call you.', pt: 'Se eu tiver tempo, te ligo.' },
      { alvo: 'If I knew, I would tell you.', pt: 'Se eu soubesse, te contaria.' },
    ],
  },

  // ---------- Russo (a etapa 1 é o alfabeto) ----------
  {
    id: 'sem-ser', lingua: 'ru', etapa: 2, titulo: 'Sem o verbo "ser" no presente',
    resumo: 'Я студе́нт = Eu (sou) estudante.',
    explicacao: [
      'No presente, o russo não usa o verbo "ser": Я студе́нт (eu estudante). Na escrita, às vezes aparece um travessão entre dois substantivos: Москва́ — столи́ца (Moscou é a capital).',
      'Também não há artigos: кни́га pode ser "um livro" ou "o livro". O contexto decide.',
      'Para perguntar, basta mudar a entonação, subindo a voz na palavra principal: Ты студе́нт? (Você é estudante?).',
    ],
    exemplos: [
      { alvo: 'Я студе́нт.', pt: 'Eu sou estudante.' },
      { alvo: 'Э́то мой брат.', pt: 'Este é o meu irmão.' },
      { alvo: 'Он до́ма.', pt: 'Ele está em casa.' },
    ],
    treino: [
      { alvo: 'Я до́ма.', pt: 'Eu estou em casa.' },
      { alvo: 'Она́ врач.', pt: 'Ela é médica.' },
      { alvo: 'Ты студе́нт?', pt: 'Você é estudante?' },
    ],
  },
  {
    id: 'genero', lingua: 'ru', etapa: 2, titulo: 'O gênero das palavras',
    resumo: 'Pela última letra: consoante = masculino, -а/-я = feminino, -о/-е = neutro.',
    explicacao: [
      'Todo substantivo russo é masculino, feminino ou neutro, e quase sempre dá para saber pela última letra.',
      'Masculino: termina em consoante ou -й (дом, музе́й). Feminino: termina em -а ou -я (кни́га, неде́ля). Neutro: termina em -о ou -е (окно́, мо́ре).',
      'Os que terminam em -ь podem ser masculinos ou femininos (день é masculino, ночь é feminino): esses se decoram.',
      'O gênero importa porque adjetivos e o passado dos verbos concordam com ele: мой дом, моя́ кни́га, моё окно́.',
    ],
    exemplos: [
      { alvo: 'мой дом', pt: 'a minha casa (masc.)' },
      { alvo: 'моя́ кни́га', pt: 'o meu livro (fem.)' },
      { alvo: 'моё окно́', pt: 'a minha janela (neutro)' },
    ],
    cuidado: 'O gênero em russo não segue o português: кни́га (livro) é feminino; дом (casa) é masculino.',
    treino: [
      { alvo: 'моя́ сестра́', pt: 'a minha irmã' },
      { alvo: 'мой друг', pt: 'o meu amigo' },
      { alvo: 'моё сло́во', pt: 'a minha palavra' },
    ],
  },
  {
    id: 'pronomes-ru', lingua: 'ru', etapa: 2, titulo: 'Pronomes pessoais',
    resumo: 'я, ты, он, она́, оно́, мы, вы, они́.',
    explicacao: [
      'я (eu), ты (tu, você informal), он (ele), она́ (ela), оно́ (neutro), мы (nós), вы (vós, vocês, e também "o senhor/a senhora"), они́ (eles, elas).',
      'Use ты com amigos e família e вы com quem você não conhece ou mais velhos. Na dúvida, вы.',
    ],
    exemplos: [
      { alvo: 'Мы друзья́.', pt: 'Nós somos amigos.' },
      { alvo: 'Вы говори́те по-англи́йски?', pt: 'O senhor fala inglês?' },
      { alvo: 'Они́ здесь.', pt: 'Eles estão aqui.' },
    ],
    treino: [
      { alvo: 'Мы здесь.', pt: 'Nós estamos aqui.' },
      { alvo: 'Где вы?', pt: 'Onde vocês estão?' },
      { alvo: 'Она́ моя́ подру́га.', pt: 'Ela é minha amiga.' },
    ],
  },
  {
    id: 'conjugacao-1', lingua: 'ru', etapa: 2, titulo: 'Verbos no presente: 1ª conjugação (чита́ть)',
    resumo: 'чита́ю, чита́ешь, чита́ет, чита́ем, чита́ете, чита́ют.',
    explicacao: [
      'A maioria dos verbos terminados em -ать e -ять segue o modelo de чита́ть (ler): tira-se -ть e acrescenta-se a terminação.',
      'я чита́ю, ты чита́ешь, он/она́ чита́ет, мы чита́ем, вы чита́ете, они́ чита́ют.',
      'Como no português, o verbo já mostra a pessoa, mas em russo o pronome costuma ser dito mesmo assim.',
    ],
    exemplos: [
      { alvo: 'Я чита́ю кни́гу.', pt: 'Eu leio um livro.' },
      { alvo: 'Что ты де́лаешь?', pt: 'O que você está fazendo?' },
      { alvo: 'Они́ понима́ют.', pt: 'Eles entendem.' },
    ],
    cuidado: 'O russo usa o mesmo presente para "leio" e "estou lendo".',
    treino: [
      { alvo: 'Я зна́ю.', pt: 'Eu sei.' },
      { alvo: 'Ты понима́ешь?', pt: 'Você entende?' },
      { alvo: 'Мы чита́ем.', pt: 'Nós lemos.' },
      { alvo: 'Она́ рабо́тает.', pt: 'Ela trabalha.' },
    ],
  },
  {
    id: 'conjugacao-2', lingua: 'ru', etapa: 2, titulo: 'Verbos no presente: 2ª conjugação (говори́ть)',
    resumo: 'говорю́, говори́шь, говори́т, говори́м, говори́те, говоря́т.',
    explicacao: [
      'A maioria dos verbos em -ить segue говори́ть (falar): a vogal das terminações é и, e a de "eles" é -ят.',
      'я говорю́, ты говори́шь, он/она́ говори́т, мы говори́м, вы говори́те, они́ говоря́т.',
      'Outros do mesmo grupo: люби́ть (amar, gostar), учи́ть (estudar, aprender), смотре́ть (ver, assistir).',
    ],
    exemplos: [
      { alvo: 'Я говорю́ по-ру́сски.', pt: 'Eu falo russo.' },
      { alvo: 'Ты лю́бишь чита́ть?', pt: 'Você gosta de ler?' },
      { alvo: 'Мы смо́трим фильм.', pt: 'Nós assistimos a um filme.' },
    ],
    cuidado: 'Em люби́ть, aparece um л a mais na primeira pessoa: я люблю́.',
    treino: [
      { alvo: 'Я говорю́ по-португа́льски.', pt: 'Eu falo português.' },
      { alvo: 'Она́ у́чит ру́сский.', pt: 'Ela estuda russo.' },
      { alvo: 'Они́ говоря́т бы́стро.', pt: 'Eles falam rápido.' },
    ],
  },
  {
    id: 'preposicional', lingua: 'ru', etapa: 2, titulo: 'O primeiro caso: onde (в, на + -е)',
    resumo: 'в Москве́, на рабо́те: para dizer onde, a palavra ganha -е.',
    explicacao: [
      'Em russo, a palavra muda de final conforme a função na frase. Essas formas se chamam casos. O primeiro a aprender é o preposicional, que responde "onde?" (где?) e "sobre o quê?" (о чём?).',
      'Regra geral: troca-se a última vogal por -е, ou acrescenta-se -е depois de consoante: Москва́ → в Москве́, го́род → в го́роде, рабо́та → на рабо́те. Exceção útil: "em casa" é до́ма.',
      'Palavras terminadas em -ия ganham -ии: Росси́я → в Росси́и, Брази́лия → в Брази́лии.',
      'в = em, dentro de (в шко́ле). на = em, sobre, e também com eventos e alguns lugares abertos (на рабо́те, на у́лице).',
    ],
    exemplos: [
      { alvo: 'Я живу́ в Брази́лии.', pt: 'Eu moro no Brasil.' },
      { alvo: 'Она́ на рабо́те.', pt: 'Ela está no trabalho.' },
      { alvo: 'Мы говори́м о филосо́фии.', pt: 'Nós falamos sobre filosofia.' },
    ],
    treino: [
      { alvo: 'Я в шко́ле.', pt: 'Eu estou na escola.' },
      { alvo: 'Он живёт в Москве́.', pt: 'Ele mora em Moscou.' },
      { alvo: 'Кни́га на столе́.', pt: 'O livro está na mesa.' },
    ],
  },
  {
    id: 'acusativo', lingua: 'ru', etapa: 3, titulo: 'O objeto direto: кни́гу, во́ду',
    resumo: 'Palavras femininas em -а trocam para -у quando são o objeto.',
    explicacao: [
      'Quando a palavra recebe a ação (o objeto direto), ela vai para o caso acusativo.',
      'Femininos em -а trocam para -у, e em -я para -ю: кни́га → Я чита́ю кни́гу. неде́ля → ка́ждую неде́лю.',
      'Masculinos de coisas e neutros não mudam: Я ви́жу дом. Я ви́жу окно́.',
    ],
    exemplos: [
      { alvo: 'Я чита́ю кни́гу.', pt: 'Eu leio um livro.' },
      { alvo: 'Я пью во́ду.', pt: 'Eu bebo água.' },
      { alvo: 'Я люблю́ му́зыку.', pt: 'Eu amo música.' },
    ],
    treino: [
      { alvo: 'Я пью во́ду.', pt: 'Eu bebo água.' },
      { alvo: 'Она́ чита́ет газе́ту.', pt: 'Ela lê o jornal.' },
      { alvo: 'Я ви́жу дом.', pt: 'Eu vejo a casa.' },
    ],
  },
  {
    id: 'genitivo', lingua: 'ru', etapa: 3, titulo: 'Genitivo: "de" e "não tem"',
    resumo: 'нет вре́мени, кни́га бра́та: posse, falta e quantidade.',
    explicacao: [
      'O genitivo é o caso mais usado depois do nominativo. Ele marca posse (кни́га бра́та = o livro do irmão), falta (нет вре́мени = não tem tempo) e quantidade (мно́го книг = muitos livros).',
      'Femininos em -а trocam para -ы (ou -и depois de г, к, х, ж, ш, ч, щ): сестра́ → нет сестры́. Masculinos ganham -а: брат → нет бра́та.',
      'Depois de números: 1 + nominativo (оди́н час), 2 a 4 + genitivo singular (два часа́), 5 ou mais + genitivo plural (пять часо́в).',
    ],
    exemplos: [
      { alvo: 'У меня́ нет вре́мени.', pt: 'Eu não tenho tempo.' },
      { alvo: 'дом отца́', pt: 'a casa do pai' },
      { alvo: 'два бра́та', pt: 'dois irmãos' },
    ],
    treino: [
      { alvo: 'У меня́ нет бра́та.', pt: 'Eu não tenho irmão.' },
      { alvo: 'кни́га сестры́', pt: 'o livro da irmã' },
      { alvo: 'мно́го люде́й', pt: 'muitas pessoas' },
    ],
  },
  {
    id: 'ter-u-menya', lingua: 'ru', etapa: 3, titulo: '"Ter": у меня́ есть',
    resumo: 'Em russo não se "tem": "junto de mim há".',
    explicacao: [
      'Para "eu tenho", o russo diz у меня́ есть (junto de mim há). у тебя́ есть = você tem; у него́ есть = ele tem; у неё есть = ela tem.',
      'Na negativa, есть vira нет e a coisa vai para o genitivo: У меня́ нет вре́мени.',
    ],
    exemplos: [
      { alvo: 'У меня́ есть вопро́с.', pt: 'Eu tenho uma pergunta.' },
      { alvo: 'У тебя́ есть вре́мя?', pt: 'Você tem tempo?' },
    ],
    treino: [
      { alvo: 'У меня́ есть кни́га.', pt: 'Eu tenho um livro.' },
      { alvo: 'У неё есть брат.', pt: 'Ela tem um irmão.' },
    ],
  },
  {
    id: 'passado-ru', lingua: 'ru', etapa: 3, titulo: 'Passado: -л, -ла, -ло, -ли',
    resumo: 'O passado concorda com o gênero, não com a pessoa.',
    explicacao: [
      'Tira-se -ть do infinitivo e acrescenta-se -л (masc.), -ла (fem.), -ло (neutro) ou -ли (plural): чита́ть → чита́л, чита́ла, чита́ло, чита́ли.',
      'Por isso um homem diz я чита́л e uma mulher diz я чита́ла.',
      'Muitos verbos mudam a tônica no feminino: был, была́, бы́ли.',
    ],
    exemplos: [
      { alvo: 'Я чита́л э́ту кни́гу.', pt: 'Eu li este livro (homem falando).' },
      { alvo: 'Она́ была́ до́ма.', pt: 'Ela estava em casa.' },
      { alvo: 'Мы говори́ли о жи́зни.', pt: 'Nós falamos sobre a vida.' },
    ],
    treino: [
      { alvo: 'Я был в Москве́.', pt: 'Eu estive em Moscou (homem falando).' },
      { alvo: 'Она́ рабо́тала.', pt: 'Ela trabalhou.' },
      { alvo: 'Они́ зна́ли.', pt: 'Eles sabiam.' },
    ],
  },
  {
    id: 'dativo-gostar', lingua: 'ru', etapa: 4, titulo: '"Gostar" e "idade": o dativo de pessoa',
    resumo: 'мне нра́вится = a mim agrada; мне два́дцать лет = tenho vinte anos.',
    explicacao: [
      'Várias frases do dia a dia põem a pessoa no dativo (a quem?): мне (a mim), тебе́ (a você), ему́ (a ele), ей (a ela).',
      'Gostar: Мне нра́вится му́зыка (a mim agrada a música). Idade: Мне два́дцать лет. Precisar: Мне ну́жно учи́ться.',
    ],
    exemplos: [
      { alvo: 'Мне нра́вится э́тот фильм.', pt: 'Eu gosto deste filme.' },
      { alvo: 'Ско́лько тебе́ лет?', pt: 'Quantos anos você tem?' },
      { alvo: 'Мне ну́жно идти́.', pt: 'Eu preciso ir.' },
    ],
    treino: [
      { alvo: 'Мне нра́вится чита́ть.', pt: 'Eu gosto de ler.' },
      { alvo: 'Ей нра́вится му́зыка.', pt: 'Ela gosta de música.' },
      { alvo: 'Мне ну́жно рабо́тать.', pt: 'Eu preciso trabalhar.' },
    ],
  },
];

/** Todas as lições, em ordem de etapa dentro de cada língua (as novas entram depois das antigas da mesma etapa). */
export const LICOES: Licao[] = (['en', 'ru'] as IdLingua[]).flatMap((l) =>
  [...LICOES_BASE, ...LICOES_NOVAS].filter((x) => x.lingua === l).sort((a, b) => a.etapa - b.etapa));

export const licoesDe = (l: IdLingua) => LICOES.filter((x) => x.lingua === l);
export const licaoPorId = new Map(LICOES.map((x) => [`${x.lingua}.${x.id}`, x]));

// ---- Pronúncia ----

export type ParMinimo = [string, string];
export type TopicoPronuncia = {
  id: string;
  lingua: IdLingua;
  etapa: number;
  titulo: string;
  /** por que é difícil para quem fala português */
  porque: string;
  /** como fazer, passo a passo */
  como: string[];
  palavras: string[];
  /** pares que só se distinguem por esse som, para o treino de ouvido */
  pares?: ParMinimo[];
};

export const PRONUNCIA: TopicoPronuncia[] = [
  // ---------- Inglês ----------
  {
    id: 'th', lingua: 'en', etapa: 1, titulo: 'O "th": think e this',
    porque: 'O português não tem esse som. Quem fala português costuma trocar por t, f ou s ("tink", "fink", "sink"), e aí "think" vira "sink" (afundar).',
    como: [
      'Ponha a ponta da língua entre os dentes, ou logo atrás dos de cima.',
      'Sopre o ar por cima da língua, sem fechar a passagem: é um som contínuo, como um "s" com a língua para fora.',
      'Sem vibrar a garganta: think, three, thanks. Vibrando: this, the, they, mother.',
    ],
    palavras: ['think', 'three', 'thanks', 'this', 'the', 'mother', 'with'],
    pares: [['think', 'sink'], ['three', 'tree'], ['thank', 'tank'], ['mouth', 'mouse'], ['they', 'day'], ['then', 'den']],
  },
  {
    id: 'i-curto', lingua: 'en', etapa: 1, titulo: 'Vogal curta e longa: ship e sheep',
    porque: 'O português tem um só "i". O inglês tem dois: um longo e tenso (sheep) e um curto e relaxado, quase um "ê" fechado (ship). Trocar muda o sentido.',
    como: [
      'Longo, /iː/: sorria um pouco e estique o som: sheep, eat, leave.',
      'Curto, /ɪ/: relaxe a boca, fique entre "i" e "ê", e seja breve: ship, it, live.',
    ],
    palavras: ['sheep', 'ship', 'eat', 'it', 'leave', 'live'],
    pares: [['ship', 'sheep'], ['live', 'leave'], ['fill', 'feel'], ['bit', 'beat'], ['sit', 'seat'], ['hill', 'heel']],
  },
  {
    id: 'ae', lingua: 'en', etapa: 1, titulo: 'O "a" aberto: bad e bed',
    porque: 'O som /æ/ de "bad" fica entre o "a" e o "é" do português. Sem ele, "bad" (ruim) e "bed" (cama) soam iguais.',
    como: [
      'Abra bem a boca, como para "a", mas com a língua baixa e para a frente, puxando para o "é".',
      'Bed é um "é" normal, com a boca menos aberta.',
    ],
    palavras: ['bad', 'man', 'cat', 'have', 'apple'],
    pares: [['bad', 'bed'], ['man', 'men'], ['sad', 'said'], ['pan', 'pen'], ['had', 'head']],
  },
  {
    id: 'r-h', lingua: 'en', etapa: 1, titulo: 'O "r" do inglês e o "h"',
    porque: 'No começo da palavra, o "r" do português do Brasil soa como o "h" do inglês. Então "red" pode virar "head".',
    como: [
      'O "r" inglês não toca em nada: curve a ponta da língua um pouco para trás, sem encostar no céu da boca, e arredonde os lábios.',
      'O "h" é só um sopro, como o "rr" carioca suave: house, hello, head.',
    ],
    palavras: ['red', 'right', 'read', 'house', 'head', 'hello'],
    pares: [['red', 'head'], ['rat', 'hat'], ['rope', 'hope'], ['right', 'height'], ['row', 'hoe']],
  },
  {
    id: 'finais', lingua: 'en', etapa: 1, titulo: 'Sem "i" no fim: big, not "bigui"',
    porque: 'O português quase não termina palavras em consoantes como b, g, k, t, d. Por isso surge um "i" a mais: "bigui", "laiki", "Facebooki". Isso atrapalha a compreensão e o ritmo.',
    como: [
      'Faça a consoante e pare: a boca fecha e não sai vogal depois.',
      'Treine com a mão na frente da boca: big, like, good, stop, help.',
    ],
    palavras: ['big', 'like', 'good', 'stop', 'help', 'desk', 'book'],
  },
  {
    id: 's-inicial', lingua: 'en', etapa: 1, titulo: 'S no começo: school, não "eschool"',
    porque: 'Em português, nenhuma palavra começa com s + consoante, então aparece um "e" antes: "estudent", "Espain".',
    como: [
      'Comece direto pelo "s", como um sibilo: sssschool.',
      'Depois emende a consoante seguinte, sem vogal no meio: student, speak, stop, small.',
    ],
    palavras: ['school', 'student', 'speak', 'stop', 'small', 'Spain'],
  },
  {
    id: 'ti-di', lingua: 'en', etapa: 1, titulo: 'T e D sem "tch": tea, não "tchi"',
    porque: 'Em boa parte do Brasil, t e d antes de "i" viram "tch" e "dj" (tia = "tchia"). Em inglês isso não acontece: "tea" não é "tchi".',
    como: [
      'Encoste a ponta da língua atrás dos dentes de cima e solte com um pequeno sopro: tea, ticket, city.',
      'O mesmo com o d: did, dinner, idea.',
    ],
    palavras: ['tea', 'ticket', 'city', 'party', 'did', 'dinner'],
  },
  {
    id: 'm-n-final', lingua: 'en', etapa: 1, titulo: 'M e N no fim: feche a boca',
    porque: 'O português transforma m e n finais em nasal ("tem" = "tẽi"). Em inglês, time e team terminam fechando os lábios.',
    como: [
      'No m final, junte os lábios e deixe o som sair pelo nariz: time, team, some.',
      'No n final, encoste a língua atrás dos dentes: sun, teen, man.',
    ],
    palavras: ['time', 'team', 'some', 'sun', 'teen'],
    pares: [['team', 'teen'], ['some', 'sun'], ['came', 'cane']],
  },
  {
    id: 'ed', lingua: 'en', etapa: 2, titulo: 'O -ed do passado: t, d ou id',
    porque: 'É tentador ler "worked" como "uôr-ked". Na maioria dos verbos o -ed não forma sílaba nova.',
    como: [
      'Depois de sons surdos (p, k, s, ch, sh, f), soa /t/: worked, stopped, watched.',
      'Depois de sons sonoros e vogais, soa /d/: played, lived, called.',
      'Só depois de t ou d vira sílaba /ɪd/: wanted, needed, decided.',
    ],
    palavras: ['worked', 'watched', 'played', 'lived', 'wanted', 'needed'],
  },
  {
    id: 'tonica-en', lingua: 'en', etapa: 2, titulo: 'Sílaba forte e o schwa',
    porque: 'Em inglês, as sílabas fracas encolhem para um som neutro, o schwa /ə/ ("â" bem curto). Pronunciar todas as vogais cheias, como em português, deixa a fala difícil de entender.',
    como: [
      'Ache a sílaba forte e diga as outras bem rápido: PHO-to-graph, pho-TO-gra-pher.',
      'Nas fracas, use o schwa: about (â-BAUT), banana (bâ-NÉ-nâ), comfortable (CÂMF-târ-bâl).',
      'Palavras pequenas também enfraquecem na frase: "a cup of tea" = "â CÂP âv TI".',
    ],
    palavras: ['about', 'photograph', 'photographer', 'comfortable', 'banana'],
  },
  {
    id: 'fracas', lingua: 'en', etapa: 3, titulo: 'Palavras fracas: to, of, and, can',
    porque: 'O inglês é falado em batidas: as palavras importantes são fortes e as pequenas (to, of, and, a, can, for) ficam curtinhas, com a vogal neutra /ə/. Quem fala cada palavra com a mesma força soa robótico e, pior, não reconhece essas palavras quando um nativo fala.',
    como: [
      'Diga a frase batendo palmas só nas palavras importantes: I WANT to GO to the BEACH.',
      'As outras saem rápidas e fracas: to = "tâ", of = "âv", and = "ân", can = "kân".',
      'Na resposta curta, "can" volta a ser forte: Yes, I CAN.',
    ],
    palavras: ['a cup of tea', 'bread and butter', 'I want to go', 'I can swim', 'for you', 'from Brazil'],
  },
  {
    id: 'entonacao', lingua: 'en', etapa: 4, titulo: 'Entonação: perguntas e listas',
    porque: 'No português, quase toda pergunta sobe no fim. No inglês, perguntas com what, where e why costumam descer; só as de sim ou não sobem. Errar a melodia pode soar ríspido ou inseguro.',
    como: [
      'Sim ou não, a voz sobe: Are you OK? ↗',
      'Com wh-, a voz desce: Where do you live? ↘',
      'Em listas, sobe em cada item e desce no último: apples ↗, bananas ↗ and oranges ↘.',
    ],
    palavras: ['Are you ready?', 'Where are you from?', 'What time is it?', 'Do you like coffee?', 'red, green and blue'],
  },
  {
    id: 'fala-rapida', lingua: 'en', etapa: 5, titulo: 'Fala rápida: gonna, wanna, didja',
    porque: 'Na fala natural, as palavras se juntam e alguns sons somem. É por isso que dá para entender um texto escrito e não o mesmo texto falado. Reconhecer essas formas destrava séries e vídeos.',
    como: [
      'going to → "gonna"; want to → "wanna"; got to → "gotta".',
      'did you → "didja"; what do you → "whaddaya"; let me → "lemme".',
      'O t entre vogais, no inglês americano, vira um "r" rápido: water = "uó-rer", better = "bé-rer".',
      'Use essas formas para entender. Na escrita, continue usando as formas completas.',
    ],
    palavras: ["I'm going to study", 'I want to eat', 'Did you see it?', 'What do you want?', 'Let me see', 'water', 'better'],
  },
  // ---------- Russo ----------
  {
    id: 'tonica-ru', lingua: 'ru', etapa: 1, titulo: 'A sílaba tônica e o О que vira А',
    porque: 'Em russo, a sílaba tônica pode cair em qualquer lugar e não é escrita. Fora da tônica, o О soa como "a" (молоко́ = ma-la-KÓ). Ler as letras como estão escritas atrapalha a compreensão.',
    como: [
      'Aprenda toda palavra nova com a tônica marcada (é para isso que servem os acentos deste app).',
      'Fora da tônica, diga О como "a": хорошо́ = rra-ra-CHÓ, вода́ = va-DÁ.',
      'Fora da tônica, Е e Я ficam perto de "i": сестра́ = sis-TRÁ, язы́к = i-ZÍK.',
    ],
    palavras: ['молоко́', 'хорошо́', 'вода́', 'сестра́', 'язы́к', 'спаси́бо'],
  },
  {
    id: 'y-i', lingua: 'ru', etapa: 1, titulo: 'Ы e И',
    porque: 'O Ы não existe em português. Trocar Ы por И muda palavras: был (foi) e бил (bateu).',
    como: [
      'Diga "u" e, sem mexer a língua, estique os lábios como num sorriso: sai o Ы.',
      'A língua fica puxada para trás e alta. Já o И tem a língua para a frente, como o "i" do português.',
    ],
    palavras: ['мы', 'ты', 'вы', 'сыр', 'был'],
    pares: [['был', 'бил'], ['мыл', 'мил'], ['мыло', 'мило']],
  },
  {
    id: 'moles', lingua: 'ru', etapa: 1, titulo: 'Consoantes duras e moles',
    porque: 'Quase toda consoante russa tem duas versões: dura e mole (palatalizada). O Ь e as vogais е, ё, и, ю, я deixam a consoante de antes mole. Trocar muda o sentido: мат e мать (mãe).',
    como: [
      'Para a mole, encoste o meio da língua no céu da boca enquanto faz a consoante, como se fosse dizer um "i" junto: мать soa quase "matʲ", com um "i" escondido no fim.',
      'Para a dura, a língua fica baixa e para trás.',
    ],
    palavras: ['мать', 'брать', 'день', 'конь', 'весь'],
    pares: [['брат', 'брать'], ['мат', 'мать'], ['вес', 'весь'], ['угол', 'уголь']],
  },
  {
    id: 'surdas-finais', lingua: 'ru', etapa: 1, titulo: 'Consoantes finais ensurdecem',
    porque: 'No fim da palavra, б, в, г, д, ж, з perdem a vibração e soam como п, ф, к, т, ш, с. Ler como está escrito soa estranho.',
    como: [
      'хлеб soa "rrliép"; год soa "got"; нож soa "noch"; друг soa "druk".',
      'O mesmo acontece antes de uma consoante surda: ло́жка soa "LÓCH-ka".',
    ],
    palavras: ['хлеб', 'год', 'нож', 'друг', 'глаз'],
  },
  {
    id: 'r-ru', lingua: 'ru', etapa: 1, titulo: 'O Р vibrado e o Х',
    porque: 'O Р russo é sempre vibrado com a ponta da língua, mesmo no começo da palavra, onde o português do Brasil usa um som de garganta. E o Х é um som de garganta raspado, que não é o "r" carioca suave.',
    como: [
      'Р: a ponta da língua bate uma ou mais vezes atrás dos dentes de cima, como no "r" de "caro", com mais força: рука́, ры́ба, ру́сский.',
      'Х: aproxime o fundo da língua do céu da boca e sopre com atrito: хлеб, хорошо́, му́ха.',
    ],
    palavras: ['рука́', 'ры́ба', 'ру́сский', 'хлеб', 'хорошо́'],
    pares: [['рак', 'лак'], ['рот', 'лот']],
  },
  {
    id: 'sh-zh', lingua: 'ru', etapa: 2, titulo: 'Ш, Щ, Ж e Ч',
    porque: 'São quatro sons parecidos com o "ch" e o "j" do português, mas o Ш e o Ж russos são mais "escuros" (língua para trás) e o Щ é mais "claro" e longo.',
    como: [
      'Ш: como "ch", com a língua mais para trás e os lábios um pouco arredondados: шко́ла.',
      'Ж: o mesmo, vibrando: жена́, журна́л.',
      'Щ: um "ch" longo e macio, com o meio da língua alto: щи, борщ, ещё.',
      'Ч: sempre "tch" mole: чай, час.',
    ],
    palavras: ['шко́ла', 'жена́', 'щи', 'ещё', 'чай'],
    pares: [['шить', 'жить']],
  },
  {
    id: 'grupos-ru', lingua: 'ru', etapa: 4, titulo: 'Grupos de consoantes: здра́вствуйте',
    porque: 'O russo junta muitas consoantes (вств, взгл, здр). Quem fala português tende a pôr um "i" entre elas ou a pular uma. Algumas letras escritas nem se pronunciam: o primeiro в de здра́вствуйте é mudo.',
    como: [
      'Fale devagar, sem vogal entre as consoantes: здр, não "zidr".',
      'Em здра́вствуйте, diga "zdrástvuite": o primeiro в não soa.',
      'Treine de trás para a frente: -те, -уйте, -ствуйте, здра́вствуйте.',
    ],
    palavras: ['здра́вствуйте', 'встре́ча', 'взгляд', 'чу́вство', 'пра́здник', 'мгнове́ние'],
  },
  {
    id: 'entonacao-ru', lingua: 'ru', etapa: 5, titulo: 'Perguntar só com a voz',
    porque: 'Perguntas de sim ou não não têm palavra interrogativa: a frase é igual à afirmação. A diferença está num pico de voz alto e rápido na palavra que é o foco da pergunta, e depois a voz cai.',
    como: [
      'Afirmação: Ты до́ма. (a voz desce no fim)',
      'Pergunta: Ты до́ма? (a voz sobe forte em до́ма e cai logo depois)',
      'Mude o foco mudando o pico: ТЫ до́ма? = é você que está em casa?',
    ],
    palavras: ['Ты до́ма?', 'Э́то твоя́ кни́га?', 'Ты говори́шь по-ру́сски?', 'Он врач?'],
  },
];

export const pronunciaDe = (l: IdLingua) => PRONUNCIA.filter((p) => p.lingua === l);

/** Palavras russas para treinar a sílaba tônica (sem homógrafos). */
export const PALAVRAS_TONICA_RU = [
  'молоко́', 'хорошо́', 'спаси́бо', 'пожа́луйста', 'вода́', 'го́род', 'рука́', 'у́тро', 'шко́ла', 'кни́га', 'сестра́',
  'язы́к', 'ру́сский', 'фило́соф', 'филосо́фия', 'газе́та', 'му́зыка', 'Брази́лия', 'Москва́', 'неде́ля', 'вопро́с',
  'рабо́та', 'учи́тель', 'хо́лодно', 'краси́вый', 'интере́сно', 'по́мнить', 'говори́ть', 'де́вушка', 'ма́ма',
];

// ---- Etapas ----

export type Etapa = {
  numero: number;
  nome: string;
  nivel: string;
  quando: string;
  objetivo: string;
  vocabulario: string;
  /** horas de input da etapa (acumuladas) para seguir adiante */
  horas: number;
  habilidades: string[];
  pronto: string[];
};

export const ETAPAS: Record<IdLingua, Etapa[]> = {
  en: [
    {
      numero: 1, nome: 'Primeiros sons', nivel: 'Pré-A1', quando: 'Mês 1',
      objetivo: 'Ouvir os sons do inglês que não existem no português e dizer frases curtas sobre você.',
      vocabulario: 'As primeiras 150 palavras, sempre dentro de frases.', horas: 15,
      habilidades: ['To be, artigos, pronomes e plural, números e horas, this e that', 'Pronúncia: th, i curto e longo, a aberto, r e h, sem "i" no fim', 'Vídeos para iniciantes absolutos'],
      pronto: ['Fez as lições da etapa 1', '15 horas de escuta', 'Acerta 80% nos pares mínimos de th e i'],
    },
    {
      numero: 2, nome: 'Dia a dia', nivel: 'A1', quando: 'Meses 2 a 3',
      objetivo: 'Falar da rotina, pedir comida, comprar algo e fazer perguntas simples.',
      vocabulario: 'Cerca de 500 palavras.', horas: 60,
      habilidades: ['Presente simples, do e does, can, there is, perguntas com wh-', 'In, on, at; some e any; imperativo', 'Pronúncia: o -s final e a sílaba forte', 'Missões: pedir um café, conhecer alguém'],
      pronto: ['Fez as lições da etapa 2', '60 horas de escuta', 'Teste de nível: A1'],
    },
    {
      numero: 3, nome: 'Passado e planos', nivel: 'A2', quando: 'Meses 4 a 6',
      objetivo: 'Contar o que fez ontem e combinar um programa.',
      vocabulario: 'Cerca de 1.000 palavras: as que cobrem a maior parte das conversas comuns.', horas: 150,
      habilidades: ['Passado e as perguntas com did, futuro, presente contínuo, comparações, pronomes de objeto', 'Pronúncia: -ed e palavras fracas (to, of, and)', 'Uma conversa de 30 minutos por semana', 'Textos curtos e notícias em inglês simplificado'],
      pronto: ['Fez as lições da etapa 3', '150 horas de escuta', 'Teste de nível: A2 em ouvir e ler'],
    },
    {
      numero: 4, nome: 'Contar histórias', nivel: 'A2+', quando: 'Meses 7 a 9',
      objetivo: 'Contar uma história com começo, meio e fim e dar uma opinião simples.',
      vocabulario: 'Cerca de 1.600 palavras.', horas: 250,
      habilidades: ['Present perfect, already e yet, used to, modais, phrasal verbs', 'Pronúncia: entonação de pergunta e de lista', 'Escrever um parágrafo por semana no diário', 'Ler livros graduados de nível 2 e 3'],
      pronto: ['Fez as lições da etapa 4', '250 horas de escuta', 'Nota 7 ou mais nas missões da etapa 4'],
    },
    {
      numero: 5, nome: 'Conversar de verdade', nivel: 'B1', quando: 'Meses 10 a 14',
      objetivo: 'Acompanhar uma série com legenda em inglês e se virar numa viagem.',
      vocabulario: 'Cerca de 2.300 palavras, perto das 2.000 famílias que cobrem 89% de uma conversa (Nation, 2006).', horas: 400,
      habilidades: ['Condicionais, voz passiva, discurso indireto, orações com who e which', 'Pronúncia: fala rápida (gonna, wanna, sons que somem)', 'Conteúdo do seu interesse: filosofia, história e ciência em inglês'],
      pronto: ['Fez as lições da etapa 5', '400 horas de escuta', 'Teste de nível: B1'],
    },
    {
      numero: 6, nome: 'Independente', nivel: 'B1+ → B2', quando: 'Meses 15 a 24',
      objetivo: 'Ver vídeos sem legenda sobre temas conhecidos, ler livros graduados de nível 4 e debater.',
      vocabulario: '2.800 palavras ou mais. Para ler sem dicionário, com 98% das palavras conhecidas, a estimativa é de 8.000 a 9.000 famílias (Nation, 2006).', horas: 600,
      habilidades: ['Conectores (however, although) e os erros comuns de quem fala português', 'Sotaques diferentes: americano, britânico e outros', 'Ler um livro de filosofia em inglês', 'Conversa semanal sobre temas complexos'],
      pronto: ['Fez as lições da etapa 6', '600 horas de escuta', 'Teste externo B2 (por exemplo, EF SET)'],
    },
  ],
  ru: [
    {
      numero: 1, nome: 'Alfabeto e sons', nivel: 'Pré-A1', quando: 'Meses 1 e 2',
      objetivo: 'Ler cirílico em voz alta sem travar e ouvir a diferença dos sons novos.',
      vocabulario: 'Cerca de 80 palavras: as dos exemplos do alfabeto e das primeiras frases.', horas: 10,
      habilidades: ['Os 18 cartões do alfabeto', 'Pronúncia: tônica e redução do О, Ы e И, duras e moles, finais surdas, Р e Х', 'Treino da sílaba tônica', 'Vídeos do alfabeto, só para acostumar o ouvido'],
      pronto: ['Viu todos os cartões do alfabeto', 'Acerta 80% no treino da tônica', '10 horas de escuta'],
    },
    {
      numero: 2, nome: 'Primeiras frases', nivel: 'A1', quando: 'Meses 3 a 6',
      objetivo: 'Se apresentar, dizer onde mora e trabalha e fazer perguntas simples.',
      vocabulario: 'Cerca de 380 palavras.', horas: 50,
      habilidades: ['Sem o verbo ser, gênero, pronomes e possessivos, as duas conjugações', 'Perguntas com что, где, как; o caso preposicional (onde)', 'Pronúncia: Ш, Щ, Ж e Ч', 'Vídeos para iniciantes com legenda em russo'],
      pronto: ['Fez as lições da etapa 2', '50 horas de escuta', 'Teste de nível: A1'],
    },
    {
      numero: 3, nome: 'Os casos', nivel: 'A1+', quando: 'Meses 7 a 10',
      objetivo: 'Pedir coisas, dizer o que tem e o que não tem e contar o que fez.',
      vocabulario: 'Cerca de 780 palavras.', horas: 130,
      habilidades: ['Acusativo, genitivo, "ter" (у меня́ есть), passado, plural', 'Primeira conversa semanal (troca de idiomas)', 'Ler textos graduados'],
      pronto: ['Fez as lições da etapa 3', '130 horas de escuta', 'Teste de nível: A2 em ler'],
    },
    {
      numero: 4, nome: 'Movimento e aspecto', nivel: 'A2', quando: 'Meses 11 a 16',
      objetivo: 'Falar do dia, de viagens e marcar encontros.',
      vocabulario: 'Cerca de 1.280 palavras.', horas: 250,
      habilidades: ['Dativo, instrumental, verbos de movimento (идти́/ходи́ть, е́хать/е́здить), aspecto', 'Pronúncia: grupos de consoantes', 'Conversas sobre o dia e sobre viagens'],
      pronto: ['Fez as lições da etapa 4', '250 horas de escuta', 'Teste de nível: A2'],
    },
    {
      numero: 5, nome: 'Histórias', nivel: 'A2+', quando: 'Meses 17 a 24',
      objetivo: 'Ler contos adaptados e entender vídeos lentos para estudantes.',
      vocabulario: 'Cerca de 2.000 palavras.', horas: 400,
      habilidades: ['Futuro, imperativo e os seis casos no plural', 'Pronúncia: entonação de pergunta sem palavra interrogativa', 'Ler contos adaptados de Tchekhov e Tolstói'],
      pronto: ['Fez as lições da etapa 5', '400 horas de escuta', 'Teste de nível: B1 em ler'],
    },
  ],
};

// ---- Por que funciona ----

export type Principio = { titulo: string; texto: string; noApp: string; fonte: string; link: string };

export const PRINCIPIOS: Principio[] = [
  {
    titulo: 'Lembrar sem olhar, em intervalos crescentes',
    texto: 'Tentar lembrar fixa mais que reler, e espaçar as revisões rende bem mais que revisar tudo de uma vez.',
    noApp: 'Cartões de frases, gramática e escuta, agendados pelo FSRS.',
    fonte: 'Latimier, Peyre e Ramus (2021), meta-análise, Educational Psychology Review',
    link: 'https://link.springer.com/10.1007/s10648-020-09572-8',
  },
  {
    titulo: 'Muito input que você quase entende',
    texto: 'Assistir vídeos na língua teve efeito grande em vocabulário, gramática, pronúncia, fala e escuta. Vídeos educativos renderam mais que séries.',
    noApp: 'Trilha de vídeos por nível e registro das horas.',
    fonte: 'Sutton e Webb (2026), meta-análise de 56 experimentos, Studies in Second Language Acquisition',
    link: 'https://www.cambridge.org/core/product/9B61BAEF14F110F01148E398D171634A',
  },
  {
    titulo: 'Legenda na própria língua',
    texto: 'Legendas na língua que você aprende ajudam mais o vocabulário que legendas em português.',
    noApp: 'O player liga a legenda em inglês ou russo.',
    fonte: 'Wei e Fan (2022), revisão, Frontiers in Psychology',
    link: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9136233',
  },
  {
    titulo: 'Conversar e ser corrigido',
    texto: 'Interagir, negociar sentido e receber correção tem efeitos grandes, que aparecem ainda mais semanas depois.',
    noApp: 'Parceiro de conversa com IA e a meta de uma conversa por semana a partir da etapa 2.',
    fonte: 'Loewen e Sato (2018), revisão de meta-análises',
    link: 'https://www.cambridge.org/core/product/78A156EE200F744F5978F99BFB073DBE',
  },
  {
    titulo: 'Treinar o ouvido com muitas vozes',
    texto: 'Treinar a distinção de sons parecidos ouvindo várias vozes (treino fonético de alta variabilidade) melhora a percepção e tem efeito de pequeno a médio na pronúncia, maior quando vem com explicação de como fazer o som e em sessões curtas.',
    noApp: 'Treino de pares mínimos, que troca a voz a cada palavra, e o guia de como fazer cada som.',
    fonte: 'Meta-análise sobre treino fonético de alta variabilidade e produção (2024), Applied Psycholinguistics',
    link: 'https://www.cambridge.org/core/product/E38D8F5CE65DC708137B0E95F97C6BC7',
  },
  {
    titulo: 'As palavras mais frequentes primeiro',
    texto: 'As 2.000 famílias de palavras mais comuns cobrem cerca de 89% de uma conversa. Para ler sem dicionário são precisas 8.000 a 9.000.',
    noApp: 'As etapas dão metas de vocabulário; o baralho começa pelas palavras e frases mais usadas.',
    fonte: 'Nation (2006), Canadian Modern Language Review',
    link: 'https://www.wgtn.ac.nz/__data/assets/pdf_file/0018/1626120/2006-How-large-a-vocab.pdf',
  },
  {
    titulo: 'Atenção à forma, junto com o sentido',
    texto: 'Só input não basta para tudo: explicar regras e apontar erros ajuda, principalmente em pontos que diferem do português (o -s de "she works", os casos do russo).',
    noApp: 'Lições curtas de gramática em ordem, cada uma com "cuidado" para o erro típico de quem fala português.',
    fonte: 'Loewen e Sato (2018), revisão',
    link: 'https://www.cambridge.org/core/product/78A156EE200F744F5978F99BFB073DBE',
  },
];

export const FONTES_PRONUNCIA = [
  { titulo: 'Madureira (2020), encontros consonantais do inglês e do português, DELTA', link: 'https://scielo.br/j/delta/a/jymFYFqvVkGy3mFj5FNKC8v/?lang=en' },
  { titulo: 'Hamada (2019), revisão sobre shadowing, RELC Journal', link: 'https://journals.sagepub.com/doi/10.1177/0033688218771380' },
];
