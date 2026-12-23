// Lições novas de gramática (fase 2 do projeto de línguas): inglês até o B1+ e russo até o A2+.
// Escrito pelo Claude em dezembro de 2026, ainda a revisar. No russo, o acento agudo (´) marca a sílaba tônica.
import type { Licao } from './curso';

export const LICOES_NOVAS: Licao[] = [
  // ================= Inglês =================
  // ---- Etapa 1: primeiros sons ----
  {
    id: 'numeros', lingua: 'en', etapa: 1, titulo: 'Números, idade e horas',
    resumo: 'one, two, three… e "I am 20", "It is 3 o\'clock".',
    explicacao: [
      'De 13 a 19 termina em -teen, com a força no fim: thirTEEN, fourTEEN. As dezenas terminam em -ty, com a força no começo: THIRty, FORty. Por isso 13 e 30 soam diferentes.',
      'Idade usa o verbo "to be", não "have": I am twenty (years old). "I have 20 years" é o erro mais comum de quem fala português.',
      'Horas: It is three o\'clock (3h em ponto), It is half past three (3h30), It is a quarter to four (15 para as 4). Em conversas, também se diz só os números: It is three thirty.',
    ],
    exemplos: [
      { alvo: 'I am twenty years old.', pt: 'Eu tenho vinte anos.' },
      { alvo: 'It is seven o\'clock.', pt: 'São sete horas.' },
      { alvo: 'The class starts at half past eight.', pt: 'A aula começa às oito e meia.' },
    ],
    cuidado: 'Idade é com "to be": "I am 20", nunca "I have 20 years".',
    treino: [
      { alvo: 'How old are you?', pt: 'Quantos anos você tem?' },
      { alvo: 'She is thirty years old.', pt: 'Ela tem trinta anos.' },
      { alvo: 'What time is it?', pt: 'Que horas são?' },
      { alvo: 'It is half past ten.', pt: 'São dez e meia.' },
    ],
  },
  {
    id: 'this-that', lingua: 'en', etapa: 1, titulo: 'This, that, these, those',
    resumo: 'Perto: this (isto), these (estes). Longe: that (aquilo), those (aqueles).',
    explicacao: [
      'This e these são para o que está perto de quem fala; that e those, para o que está longe.',
      'This e that são singulares; these e those, plurais: this book, these books; that car, those cars.',
      'That também serve para retomar algo que alguém disse: That is true (Isso é verdade).',
    ],
    exemplos: [
      { alvo: 'This is my phone.', pt: 'Este é o meu celular.' },
      { alvo: 'Those people are my friends.', pt: 'Aquelas pessoas são minhas amigas.' },
      { alvo: 'That is a good idea.', pt: 'Essa é uma boa ideia.' },
    ],
    cuidado: 'O "i" de "this" é curto e o de "these" é longo: this /ðɪs/, these /ðiːz/.',
    treino: [
      { alvo: 'This is my brother.', pt: 'Este é o meu irmão.' },
      { alvo: 'These books are new.', pt: 'Estes livros são novos.' },
      { alvo: 'That house is big.', pt: 'Aquela casa é grande.' },
    ],
  },

  // ---- Etapa 2: dia a dia ----
  {
    id: 'wh-perguntas', lingua: 'en', etapa: 2, titulo: 'Perguntas com what, where, when, who, why, how',
    resumo: 'Palavra de pergunta + do/does (ou o verbo to be) + pessoa + verbo.',
    explicacao: [
      'A ordem é: palavra de pergunta, depois do/does, depois a pessoa e o verbo: Where do you live? What does she do?',
      'Com o verbo "to be", não entra do/does; o verbo vem antes da pessoa: Where are you? Who is he?',
      'As principais: what (o que, qual), where (onde), when (quando), who (quem), why (por que), how (como), how much / how many (quanto, quantos).',
    ],
    exemplos: [
      { alvo: 'Where do you live?', pt: 'Onde você mora?' },
      { alvo: 'What does he study?', pt: 'O que ele estuda?' },
      { alvo: 'Why are you sad?', pt: 'Por que você está triste?' },
    ],
    cuidado: 'Não esqueça o "do/does": "Where you live?" está errado; o certo é "Where do you live?".',
    treino: [
      { alvo: 'What do you do?', pt: 'O que você faz (de trabalho)?' },
      { alvo: 'Where does she work?', pt: 'Onde ela trabalha?' },
      { alvo: 'How are you?', pt: 'Como você está?' },
      { alvo: 'Why do you study English?', pt: 'Por que você estuda inglês?' },
    ],
  },
  {
    id: 'frequencia', lingua: 'en', etapa: 2, titulo: 'Always, usually, sometimes, never',
    resumo: 'Com que frequência: a palavra vai antes do verbo principal.',
    explicacao: [
      'Do mais ao menos frequente: always (sempre), usually (normalmente), often (com frequência), sometimes (às vezes), rarely (raramente), never (nunca).',
      'Elas vão antes do verbo principal (I always drink coffee) e depois do verbo "to be" (She is always late).',
      'Para perguntar: How often do you…? (Com que frequência você…?). Para responder com números: once a week (uma vez por semana), twice a day (duas vezes por dia).',
    ],
    exemplos: [
      { alvo: 'I usually study at night.', pt: 'Eu normalmente estudo à noite.' },
      { alvo: 'He is never late.', pt: 'Ele nunca se atrasa.' },
      { alvo: 'How often do you read?', pt: 'Com que frequência você lê?' },
    ],
    cuidado: 'Com "never" a frase já é negativa: "I never eat meat", não "I don\'t never eat meat".',
    treino: [
      { alvo: 'I always drink water.', pt: 'Eu sempre bebo água.' },
      { alvo: 'She sometimes reads at night.', pt: 'Ela às vezes lê à noite.' },
      { alvo: 'We never watch TV.', pt: 'Nós nunca assistimos TV.' },
    ],
  },
  {
    id: 'preposicoes', lingua: 'en', etapa: 2, titulo: 'In, on, at: lugar e tempo',
    resumo: 'Do maior ao menor: in (mês, cidade), on (dia, superfície), at (hora, ponto).',
    explicacao: [
      'Tempo: in para meses, anos e partes do dia (in May, in 2026, in the morning); on para dias e datas (on Monday, on May 5th); at para horas e momentos (at 3 pm, at night).',
      'Lugar: in para dentro de algo (in the box, in Brazil); on para em cima de uma superfície (on the table, on the wall); at para um ponto ou endereço (at home, at school, at the bus stop).',
      'Há expressões fixas que é melhor decorar: on the bus, at work, in bed.',
    ],
    exemplos: [
      { alvo: 'I was born in 2005.', pt: 'Eu nasci em 2005.' },
      { alvo: 'The book is on the table.', pt: 'O livro está em cima da mesa.' },
      { alvo: 'See you at eight.', pt: 'Te vejo às oito.' },
    ],
    cuidado: 'O português usa "em" para tudo; o inglês não. "On Monday", e não "in Monday"; "at night", e não "in the night".',
    treino: [
      { alvo: 'My birthday is in May.', pt: 'Meu aniversário é em maio.' },
      { alvo: 'I study on Mondays.', pt: 'Eu estudo às segundas.' },
      { alvo: 'She is at home.', pt: 'Ela está em casa.' },
      { alvo: 'The keys are in my bag.', pt: 'As chaves estão na minha bolsa.' },
    ],
  },
  {
    id: 'imperativo', lingua: 'en', etapa: 2, titulo: 'Imperativo e "let\'s"',
    resumo: 'Para pedir e mandar: o verbo sozinho. Para convidar: let\'s.',
    explicacao: [
      'O imperativo é o verbo na forma básica, sem pessoa: Open the door. Sit down. Listen.',
      'Para proibir, use don\'t: Don\'t worry. Don\'t touch.',
      'Para convidar ou sugerir fazer algo juntos, use let\'s: Let\'s go! Let\'s study together. Com "please", o pedido fica educado: Please wait.',
    ],
    exemplos: [
      { alvo: 'Close the window, please.', pt: 'Feche a janela, por favor.' },
      { alvo: 'Don\'t worry.', pt: 'Não se preocupe.' },
      { alvo: 'Let\'s eat!', pt: 'Vamos comer!' },
    ],
    treino: [
      { alvo: 'Please sit down.', pt: 'Sente-se, por favor.' },
      { alvo: 'Don\'t be late.', pt: 'Não se atrase.' },
      { alvo: 'Let\'s go to the park.', pt: 'Vamos ao parque.' },
    ],
  },
  {
    id: 'some-any', lingua: 'en', etapa: 2, titulo: 'Some, any, much, many',
    resumo: 'Contáveis (books) usam many; incontáveis (water) usam much.',
    explicacao: [
      'Coisas que se contam têm plural: one book, two books. Coisas que não se contam não têm: water, money, time, information, advice.',
      'Some é para frases afirmativas (I have some money); any, para perguntas e negativas (Do you have any money? I don\'t have any money).',
      'Many vai com contáveis (many books) e much com incontáveis (much time), principalmente em perguntas e negativas. Na afirmativa, o mais natural é a lot of: I have a lot of friends.',
    ],
    exemplos: [
      { alvo: 'There is some coffee.', pt: 'Tem um pouco de café.' },
      { alvo: 'I don\'t have any time.', pt: 'Eu não tenho tempo nenhum.' },
      { alvo: 'How many books do you have?', pt: 'Quantos livros você tem?' },
    ],
    cuidado: '"Information" e "advice" não têm plural em inglês: "some information", e não "some informations".',
    treino: [
      { alvo: 'I need some water.', pt: 'Eu preciso de um pouco de água.' },
      { alvo: 'Do you have any questions?', pt: 'Você tem alguma pergunta?' },
      { alvo: 'How much is it?', pt: 'Quanto custa?' },
      { alvo: 'She has a lot of friends.', pt: 'Ela tem muitos amigos.' },
    ],
  },

  // ---- Etapa 3: passado e planos ----
  {
    id: 'objeto', lingua: 'en', etapa: 3, titulo: 'Me, you, him, her: pronomes depois do verbo',
    resumo: 'Depois do verbo ou da preposição, "I" vira me, "he" vira him, "she" vira her.',
    explicacao: [
      'Como sujeito: I, you, he, she, it, we, they. Depois do verbo ou de uma preposição: me, you, him, her, it, us, them.',
      'She loves him. He calls me. Come with us. Look at them.',
      'Em português às vezes se diz "eu vi ele"; em inglês é sempre a forma de objeto: I saw him.',
    ],
    exemplos: [
      { alvo: 'Can you help me?', pt: 'Você pode me ajudar?' },
      { alvo: 'I know her.', pt: 'Eu conheço ela.' },
      { alvo: 'This is for them.', pt: 'Isto é para eles.' },
    ],
    treino: [
      { alvo: 'Call me tomorrow.', pt: 'Me liga amanhã.' },
      { alvo: 'I saw him yesterday.', pt: 'Eu vi ele ontem.' },
      { alvo: 'Come with us.', pt: 'Venha com a gente.' },
    ],
  },
  {
    id: 'passado-perguntas', lingua: 'en', etapa: 3, titulo: 'Perguntas e negativas no passado: did',
    resumo: 'Did + pessoa + verbo na forma básica: Did you go? I didn\'t go.',
    explicacao: [
      'No passado, o "do/does" vira "did" para todas as pessoas. E o verbo principal volta para a forma básica, porque o "did" já mostra que é passado.',
      'Pergunta: Did you see the film? Where did she go? Negativa: I didn\'t see it. He didn\'t come.',
      'O verbo "to be" não usa did: Were you at home? I wasn\'t tired.',
    ],
    exemplos: [
      { alvo: 'Did you sleep well?', pt: 'Você dormiu bem?' },
      { alvo: 'What did you do yesterday?', pt: 'O que você fez ontem?' },
      { alvo: 'I didn\'t understand.', pt: 'Eu não entendi.' },
    ],
    cuidado: 'Depois de "did", o verbo fica na forma básica: "Did you go?", e não "Did you went?".',
    treino: [
      { alvo: 'Did you eat?', pt: 'Você comeu?' },
      { alvo: 'Where did you go?', pt: 'Aonde você foi?' },
      { alvo: 'She didn\'t call me.', pt: 'Ela não me ligou.' },
      { alvo: 'Were you tired?', pt: 'Você estava cansado?' },
    ],
  },

  // ---- Etapa 4: contar histórias ----
  {
    id: 'phrasal-verbs', lingua: 'en', etapa: 4, titulo: 'Verbos com partícula: get up, look for, give up',
    resumo: 'Verbo + uma palavrinha (up, out, for…) muda o sentido: give up = desistir.',
    explicacao: [
      'Os phrasal verbs são verbos com uma partícula: wake up (acordar), get up (levantar), look for (procurar), find out (descobrir), give up (desistir), turn on/off (ligar/desligar).',
      'O sentido nem sempre dá para adivinhar pelas partes. Aprenda cada um dentro de uma frase, como uma palavra nova.',
      'Eles são muito comuns na fala. Em textos formais aparecem os sinônimos de origem latina: find out = discover, give up = abandon.',
    ],
    exemplos: [
      { alvo: 'I get up at seven.', pt: 'Eu me levanto às sete.' },
      { alvo: 'I am looking for my keys.', pt: 'Estou procurando minhas chaves.' },
      { alvo: 'Don\'t give up!', pt: 'Não desista!' },
    ],
    treino: [
      { alvo: 'Turn off the light, please.', pt: 'Desligue a luz, por favor.' },
      { alvo: 'I found out the truth.', pt: 'Eu descobri a verdade.' },
      { alvo: 'She gave up smoking.', pt: 'Ela parou de fumar.' },
    ],
  },
  {
    id: 'used-to', lingua: 'en', etapa: 4, titulo: '"Used to": o que você fazia antes',
    resumo: 'I used to play football = eu jogava futebol (e não jogo mais).',
    explicacao: [
      'Used to + verbo fala de hábitos e estados do passado que acabaram: I used to live in São Paulo (eu morava em São Paulo).',
      'É o jeito mais natural de traduzir o pretérito imperfeito de hábito do português ("eu jogava", "eu morava").',
      'Pergunta e negativa usam did e "use to", sem o -d: Did you use to read? I didn\'t use to like coffee.',
    ],
    exemplos: [
      { alvo: 'I used to play football.', pt: 'Eu jogava futebol.' },
      { alvo: 'She used to live here.', pt: 'Ela morava aqui.' },
      { alvo: 'I didn\'t use to like coffee.', pt: 'Eu não gostava de café.' },
    ],
    treino: [
      { alvo: 'We used to study together.', pt: 'Nós estudávamos juntos.' },
      { alvo: 'He used to be shy.', pt: 'Ele era tímido.' },
      { alvo: 'Did you use to read a lot?', pt: 'Você lia muito?' },
    ],
  },
  {
    id: 'already-yet', lingua: 'en', etapa: 4, titulo: 'Already, yet, just',
    resumo: 'Com o present perfect: já (already), ainda não (not yet), acabei de (just).',
    explicacao: [
      'Already = já, em frases afirmativas: I have already eaten. Yet = já (em perguntas) ou ainda (em negativas), no fim da frase: Have you finished yet? I haven\'t finished yet.',
      'Just = acabei de: I have just arrived (acabei de chegar).',
      'No inglês americano do dia a dia também se ouve o passado simples com essas palavras: I already ate. As duas formas são entendidas.',
    ],
    exemplos: [
      { alvo: 'I have already read this book.', pt: 'Eu já li este livro.' },
      { alvo: 'Have you eaten yet?', pt: 'Você já comeu?' },
      { alvo: 'She has just left.', pt: 'Ela acabou de sair.' },
    ],
    treino: [
      { alvo: 'I haven\'t finished yet.', pt: 'Eu ainda não terminei.' },
      { alvo: 'He has just arrived.', pt: 'Ele acabou de chegar.' },
      { alvo: 'Have you seen this film yet?', pt: 'Você já viu este filme?' },
    ],
  },

  // ---- Etapa 5: conversar de verdade ----
  {
    id: 'passiva', lingua: 'en', etapa: 5, titulo: 'Voz passiva: was written, is made',
    resumo: 'Quando importa o que foi feito, não quem fez: to be + particípio.',
    explicacao: [
      'A passiva é o verbo "to be" no tempo certo + o particípio: English is spoken here. The book was written in 1859.',
      'Para dizer quem fez, use by: The theory was created by Darwin.',
      'É muito comum em ciência, história e notícias. O "se" do português também costuma virar passiva: "vende-se" = for sale; "fala-se inglês" = English is spoken.',
    ],
    exemplos: [
      { alvo: 'This house was built in 1900.', pt: 'Esta casa foi construída em 1900.' },
      { alvo: 'Coffee is grown in Brazil.', pt: 'Café é cultivado no Brasil.' },
      { alvo: 'The letter was written by my grandmother.', pt: 'A carta foi escrita pela minha avó.' },
    ],
    treino: [
      { alvo: 'The book was written in Russia.', pt: 'O livro foi escrito na Rússia.' },
      { alvo: 'English is spoken here.', pt: 'Fala-se inglês aqui.' },
      { alvo: 'The window was broken.', pt: 'A janela estava quebrada.' },
    ],
  },
  {
    id: 'discurso-indireto', lingua: 'en', etapa: 5, titulo: 'Contar o que alguém disse: said, told, asked',
    resumo: 'He said (that) he was tired: o verbo costuma recuar um tempo.',
    explicacao: [
      'Para contar o que alguém disse, use said (disse) ou told + pessoa (disse a alguém): She said she was busy. She told me she was busy.',
      'Normalmente o verbo "volta" um tempo: "I am tired" → He said he was tired; "I will call" → She said she would call.',
      'Para perguntas, use asked e a ordem normal da frase, sem do/did: He asked where I lived (e não "where did I live").',
    ],
    exemplos: [
      { alvo: 'She said she was tired.', pt: 'Ela disse que estava cansada.' },
      { alvo: 'He told me he would come.', pt: 'Ele me disse que viria.' },
      { alvo: 'They asked where I lived.', pt: 'Eles perguntaram onde eu morava.' },
    ],
    cuidado: '"Say" não leva a pessoa direto: "He said me" está errado. Use "He told me" ou "He said to me".',
    treino: [
      { alvo: 'He said he was hungry.', pt: 'Ele disse que estava com fome.' },
      { alvo: 'She told me the truth.', pt: 'Ela me contou a verdade.' },
      { alvo: 'I asked what time it was.', pt: 'Eu perguntei que horas eram.' },
    ],
  },
  {
    id: 'relativas', lingua: 'en', etapa: 5, titulo: 'Who, which, that: "que" ligando frases',
    resumo: 'Who para pessoas, which para coisas, that para as duas.',
    explicacao: [
      'Para ligar duas ideias sobre a mesma coisa: The man who lives here is a doctor. The book which (ou that) I read was great.',
      'Who é para pessoas; which, para coisas e animais; that serve para os dois na fala do dia a dia.',
      'Quando o "que" é objeto do verbo seguinte, dá para tirar: The book (that) I read = O livro que eu li. Where = onde: the city where I was born.',
    ],
    exemplos: [
      { alvo: 'She is the teacher who helped me.', pt: 'Ela é a professora que me ajudou.' },
      { alvo: 'This is the film that I told you about.', pt: 'Este é o filme de que te falei.' },
      { alvo: 'That is the city where I was born.', pt: 'Aquela é a cidade onde eu nasci.' },
    ],
    treino: [
      { alvo: 'I have a friend who speaks Russian.', pt: 'Eu tenho um amigo que fala russo.' },
      { alvo: 'The book I read was good.', pt: 'O livro que eu li era bom.' },
      { alvo: 'This is the house where I live.', pt: 'Esta é a casa onde eu moro.' },
    ],
  },

  // ---- Etapa 6: independente ----
  {
    id: 'conectores', lingua: 'en', etapa: 6, titulo: 'Ligar ideias: however, although, so, because',
    resumo: 'Palavras que mostram contraste, causa e consequência num texto ou numa opinião.',
    explicacao: [
      'Causa: because (porque), because of (por causa de), since (já que). Consequência: so (então), therefore (portanto, mais formal).',
      'Contraste: but (mas), although (embora), however (no entanto). However costuma começar uma frase, seguido de vírgula: It was hard. However, I finished.',
      'Para somar ideias: also (também), besides (além disso), moreover (além disso, formal). Usar essas palavras é o que mais faz um texto parecer de nível B1 ou B2.',
    ],
    exemplos: [
      { alvo: 'Although it was late, we kept talking.', pt: 'Embora fosse tarde, continuamos conversando.' },
      { alvo: 'It was raining, so I stayed home.', pt: 'Estava chovendo, então fiquei em casa.' },
      { alvo: 'The plan is good. However, it is expensive.', pt: 'O plano é bom. No entanto, é caro.' },
    ],
    cuidado: '"Although" já significa "embora": não use "but" junto ("Although it was hard, I finished", e não "Although it was hard, but…").',
    treino: [
      { alvo: 'I was tired, so I went to bed.', pt: 'Eu estava cansado, então fui dormir.' },
      { alvo: 'Although I like coffee, I drink tea.', pt: 'Embora eu goste de café, eu bebo chá.' },
      { alvo: 'It is hard. However, it is possible.', pt: 'É difícil. No entanto, é possível.' },
    ],
  },
  {
    id: 'erros-brasileiros', lingua: 'en', etapa: 6, titulo: 'Erros comuns de quem fala português',
    resumo: 'Os deslizes que mais aparecem, e a forma certa de cada um.',
    explicacao: [
      'Falsos amigos: actually = na verdade (não "atualmente", que é currently); pretend = fingir (não "pretender", que é intend); push = empurrar; library = biblioteca (livraria é bookstore); parents = pais (parentes são relatives).',
      'Estruturas: "I am agree" → I agree; "It has a problem" (para "há") → There is a problem; "make a question" → ask a question; "explain me" → explain to me.',
      'Detalhes: "people is" → people are; "the life is hard" (sentido geral) → life is hard; "depend of" → depend on.',
    ],
    exemplos: [
      { alvo: 'Actually, I agree with you.', pt: 'Na verdade, eu concordo com você.' },
      { alvo: 'There is a problem with my phone.', pt: 'Tem um problema com o meu celular.' },
      { alvo: 'Can I ask a question?', pt: 'Posso fazer uma pergunta?' },
    ],
    cuidado: 'Para "há/tem" no sentido de existir, use "there is/are", nunca "it has".',
    treino: [
      { alvo: 'I agree with you.', pt: 'Eu concordo com você.' },
      { alvo: 'Could you explain it to me?', pt: 'Você poderia me explicar isso?' },
      { alvo: 'It depends on the weather.', pt: 'Depende do tempo.' },
      { alvo: 'People are tired.', pt: 'As pessoas estão cansadas.' },
    ],
  },

  // ================= Russo =================
  // ---- Etapa 2: primeiras frases ----
  {
    id: 'perguntas-ru', lingua: 'ru', etapa: 2, titulo: 'Perguntar: что, кто, где, как',
    resumo: 'Palavra de pergunta no começo, sem mudar a ordem: Где ты живёшь?',
    explicacao: [
      'As principais: что (o que, soa "chtô"), кто (quem), где (onde), когда́ (quando), как (como), почему́ (por quê), ско́лько (quanto).',
      'A ordem da frase não muda: a palavra de pergunta vem no começo e o resto fica igual. Где ты живёшь? (Onde você mora?)',
      'Para perguntas de sim ou não não há palavra nenhuma: só a voz sobe na palavra principal. Ты рабо́таешь? (Você trabalha?)',
    ],
    exemplos: [
      { alvo: 'Что э́то?', pt: 'O que é isto?' },
      { alvo: 'Кто он?', pt: 'Quem é ele?' },
      { alvo: 'Как тебя́ зову́т?', pt: 'Como você se chama?' },
    ],
    cuidado: 'Em что, o ч soa como "ch" de chá: "chtô".',
    treino: [
      { alvo: 'Где ты?', pt: 'Onde você está?' },
      { alvo: 'Что ты де́лаешь?', pt: 'O que você está fazendo?' },
      { alvo: 'Когда́ ты рабо́таешь?', pt: 'Quando você trabalha?' },
      { alvo: 'Ско́лько сто́ит?', pt: 'Quanto custa?' },
    ],
  },
  {
    id: 'possessivos-ru', lingua: 'ru', etapa: 2, titulo: 'Meu, teu, nosso: мой, моя́, моё',
    resumo: 'O possessivo concorda com a coisa: мой брат, моя́ сестра́, моё письмо́.',
    explicacao: [
      'Meu: мой (masculino), моя́ (feminino), моё (neutro), мои́ (plural). Teu: твой, твоя́, твоё, твои́. Nosso: наш, на́ша, на́ше, на́ши. Vosso/seu (de vocês ou formal): ваш, ва́ша, ва́ше, ва́ши.',
      'Dele, dela e deles nunca mudam: его́ (soa "ievó"), её, их. Его́ кни́га = o livro dele.',
      'O gênero é o da coisa, não o do dono: um homem diz моя́ кни́га (o meu livro), porque кни́га é feminino.',
    ],
    exemplos: [
      { alvo: 'Э́то мой дом.', pt: 'Esta é a minha casa.' },
      { alvo: 'Моя́ ма́ма врач.', pt: 'A minha mãe é médica.' },
      { alvo: 'Его́ зову́т Ива́н.', pt: 'Ele se chama Ivan.' },
    ],
    cuidado: 'Em его́, o г soa como "v": "ievó".',
    treino: [
      { alvo: 'Э́то моя́ сестра́.', pt: 'Esta é a minha irmã.' },
      { alvo: 'Где твой брат?', pt: 'Onde está o seu irmão?' },
      { alvo: 'На́ша шко́ла больша́я.', pt: 'A nossa escola é grande.' },
    ],
  },

  // ---- Etapa 3: os casos ----
  {
    id: 'plural-ru', lingua: 'ru', etapa: 3, titulo: 'O plural: -ы, -и, -а',
    resumo: 'A maioria ganha -ы ou -и; os neutros ganham -а ou -я.',
    explicacao: [
      'Masculinos e femininos ganham -ы: студе́нт → студе́нты, ма́ма → ма́мы. Depois de г, к, х, ж, ш, ч, щ e nos terminados em -ь ou -я, o fim é -и: кни́га → кни́ги, ночь → но́чи.',
      'Neutros: -о vira -а, -е vira -я: окно́ → о́кна, мо́ре → моря́. A tônica muitas vezes muda de lugar no plural.',
      'Alguns são irregulares e valem ser decorados: челове́к → лю́ди (pessoas), ребёнок → де́ти (crianças), друг → друзья́ (amigos), брат → бра́тья.',
    ],
    exemplos: [
      { alvo: 'Э́то мои́ кни́ги.', pt: 'Estes são os meus livros.' },
      { alvo: 'Где де́ти?', pt: 'Onde estão as crianças?' },
      { alvo: 'У меня́ хоро́шие друзья́.', pt: 'Eu tenho bons amigos.' },
    ],
    treino: [
      { alvo: 'студе́нты', pt: 'os estudantes' },
      { alvo: 'Э́то на́ши де́ти.', pt: 'Estas são as nossas crianças.' },
      { alvo: 'Лю́ди рабо́тают.', pt: 'As pessoas trabalham.' },
    ],
  },

  // ---- Etapa 4: movimento e aspecto ----
  {
    id: 'instrumental', lingua: 'ru', etapa: 4, titulo: 'Instrumental: "com" e "como"',
    resumo: 'с дру́гом (com o amigo), ру́чкой (com a caneta), рабо́тать врачо́м.',
    explicacao: [
      'O instrumental responde "com quem?" e "com o quê?". Masculinos e neutros ganham -ом (-ем): брат → с бра́том. Femininos em -а trocam por -ой (-ей): ма́ма → с ма́мой.',
      'Com a preposição с, é "junto com": Я иду́ с дру́гом. Sem preposição, é o instrumento: писа́ть ру́чкой (escrever com caneta).',
      'Também é usado para profissões e papéis: Я хочу́ быть врачо́м (quero ser médico). Os pronomes: со мной (comigo), с тобо́й, с ним, с ней.',
    ],
    exemplos: [
      { alvo: 'Я живу́ с ма́мой.', pt: 'Eu moro com a minha mãe.' },
      { alvo: 'Пойдём со мной!', pt: 'Vem comigo!' },
      { alvo: 'Он рабо́тает врачо́м.', pt: 'Ele trabalha como médico.' },
    ],
    treino: [
      { alvo: 'ко́фе с молоко́м', pt: 'café com leite' },
      { alvo: 'Я гуля́ю с дру́гом.', pt: 'Eu passeio com um amigo.' },
      { alvo: 'Я хочу́ быть учи́телем.', pt: 'Eu quero ser professor.' },
    ],
  },
  {
    id: 'movimento', lingua: 'ru', etapa: 4, titulo: 'Ir a pé: идти́ e ходи́ть',
    resumo: 'идти́ = estar indo agora, numa direção; ходи́ть = ir e voltar, ou ir sempre.',
    explicacao: [
      'O russo tem dois verbos para "ir a pé". идти́ é um movimento único, numa direção, agora: Я иду́ домо́й (estou indo para casa).',
      'ходи́ть é movimento repetido, de ida e volta ou sem direção: Я хожу́ в шко́лу ка́ждый день (vou à escola todo dia). No passado, ходи́л quer dizer "fui e voltei".',
      'O mesmo par existe com transporte: е́хать (estar indo de carro, ônibus) e е́здить (ir com frequência). Я е́ду на рабо́ту (estou indo ao trabalho de ônibus ou carro).',
    ],
    exemplos: [
      { alvo: 'Куда́ ты идёшь?', pt: 'Aonde você está indo?' },
      { alvo: 'Я хожу́ в спортза́л.', pt: 'Eu vou à academia (com frequência).' },
      { alvo: 'Вчера́ я ходи́л в кино́.', pt: 'Ontem eu fui ao cinema (e voltei).' },
    ],
    cuidado: 'Para lugares, use в/на + acusativo (aonde): в шко́лу, на рабо́ту. Para estar no lugar é o preposicional: в шко́ле.',
    treino: [
      { alvo: 'Я иду́ домо́й.', pt: 'Eu estou indo para casa.' },
      { alvo: 'Мы хо́дим в парк.', pt: 'Nós vamos ao parque (sempre).' },
      { alvo: 'Я е́ду на рабо́ту.', pt: 'Eu estou indo ao trabalho (de condução).' },
    ],
  },
  {
    id: 'aspecto', lingua: 'ru', etapa: 4, titulo: 'Aspecto: чита́ть e прочита́ть',
    resumo: 'Imperfectivo = o processo ou o hábito. Perfectivo = a ação completa, com resultado.',
    explicacao: [
      'Quase todo verbo russo vem em par. O imperfectivo fala do processo, da repetição ou do fato em geral: Я чита́л кни́гу (eu estava lendo, eu lia um livro).',
      'O perfectivo fala de uma ação única e completa, com resultado: Я прочита́л кни́гу (eu li o livro até o fim).',
      'Muitos perfectivos se formam com um prefixo: де́лать → сде́лать (fazer), писа́ть → написа́ть (escrever), чита́ть → прочита́ть (ler). Outros mudam a forma: говори́ть → сказа́ть (dizer).',
    ],
    exemplos: [
      { alvo: 'Я до́лго писа́л письмо́.', pt: 'Eu escrevi a carta por muito tempo (processo).' },
      { alvo: 'Я написа́л письмо́.', pt: 'Eu escrevi a carta (terminei).' },
      { alvo: 'Что ты сде́лал?', pt: 'O que você fez?' },
    ],
    cuidado: 'Com "todo dia", "sempre", "muito tempo", use o imperfectivo. Com "já terminei", "de uma vez", o perfectivo.',
    treino: [
      { alvo: 'Я ка́ждый день чита́ю.', pt: 'Eu leio todo dia.' },
      { alvo: 'Я прочита́л э́ту кни́гу.', pt: 'Eu li este livro (até o fim).' },
      { alvo: 'Она́ сказа́ла пра́вду.', pt: 'Ela disse a verdade.' },
    ],
  },

  // ---- Etapa 5: histórias ----
  {
    id: 'futuro-ru', lingua: 'ru', etapa: 5, titulo: 'O futuro: бу́ду чита́ть e прочита́ю',
    resumo: 'Imperfectivo: бу́ду + infinitivo. Perfectivo: o verbo conjugado já é futuro.',
    explicacao: [
      'Com verbos imperfectivos, o futuro é composto: бу́ду, бу́дешь, бу́дет, бу́дем, бу́дете, бу́дут + infinitivo. За́втра я бу́ду рабо́тать (amanhã vou trabalhar, vou estar trabalhando).',
      'Com verbos perfectivos, basta conjugar como presente, mas o sentido é de futuro com resultado: Я прочита́ю кни́гу (vou ler o livro até o fim).',
      'Sozinho, бу́ду é o futuro de "ser/estar": Я бу́ду до́ма (vou estar em casa).',
    ],
    exemplos: [
      { alvo: 'За́втра я бу́ду рабо́тать.', pt: 'Amanhã eu vou trabalhar.' },
      { alvo: 'Я тебе́ позвоню́.', pt: 'Eu vou te ligar.' },
      { alvo: 'Я бу́ду до́ма в семь.', pt: 'Vou estar em casa às sete.' },
    ],
    treino: [
      { alvo: 'Я бу́ду чита́ть.', pt: 'Eu vou ler (vou estar lendo).' },
      { alvo: 'Мы бу́дем до́ма.', pt: 'Nós vamos estar em casa.' },
      { alvo: 'Я сде́лаю э́то за́втра.', pt: 'Eu vou fazer isso amanhã.' },
    ],
  },
  {
    id: 'imperativo-ru', lingua: 'ru', etapa: 5, titulo: 'Imperativo: чита́й, скажи́те',
    resumo: 'Para pedir: -й ou -и; com вы, acrescente -те.',
    explicacao: [
      'Parte-se da forma "eles" do presente sem a terminação: чита́-ют → чита́й; говор-я́т → говори́. Depois de vogal, -й; depois de consoante, -и (às vezes -ь).',
      'Para вы (vocês ou formal), acrescente -те: чита́йте, говори́те, скажи́те.',
      'Pedidos educados levam пожа́луйста: Скажи́те, пожа́луйста, где метро́? (Diga, por favor, onde fica o metrô?)',
    ],
    exemplos: [
      { alvo: 'Скажи́те, пожа́луйста, где метро́?', pt: 'Por favor, onde fica o metrô?' },
      { alvo: 'Подожди́!', pt: 'Espera!' },
      { alvo: 'Говори́те ме́дленнее, пожа́луйста.', pt: 'Fale mais devagar, por favor.' },
    ],
    treino: [
      { alvo: 'Чита́й!', pt: 'Leia!' },
      { alvo: 'Повтори́те, пожа́луйста.', pt: 'Repita, por favor.' },
      { alvo: 'Иди́ сюда́!', pt: 'Vem aqui!' },
    ],
  },
];
