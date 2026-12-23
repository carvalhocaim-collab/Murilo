// Textos novos para ler e ouvir (fase 2): inglês de nível básico em diante e russo do zero ao básico.
// Cada parágrafo vem com a tradução ao lado. No russo, o acento agudo (´) marca a sílaba tônica.
// Escrito pelo Claude em dezembro de 2026, ainda a revisar.
import type { IdLingua, Texto } from './conteudo';

type Par = [alvo: string, portugues: string];

const texto = (
  lingua: IdLingua, nivel: Texto['nivel'], id: string, materia: string, titulo: string,
  paragrafos: Par[], glossario: Par[], perguntas: Par[], ligacao?: Texto['ligacao'],
): Texto => ({
  id, lingua, materia, nivel, titulo,
  ...(ligacao ? { ligacao } : {}),
  paragrafos: paragrafos.map((p) => p[0]),
  traducao: paragrafos.map((p) => p[1]),
  glossario: glossario.map(([alvo, pt]) => ({ alvo, pt })),
  perguntas: perguntas.map(([pergunta, resposta]) => ({ pergunta, resposta })),
});

const biblioteca = { rotulo: 'Biblioteca de filosofia', href: '#/biblioteca' };

export const TEXTOS_NOVOS: Texto[] = [
  // ================= Inglês =================
  texto('en', 'Básico', 'first-trip', 'Dia a dia', 'My first trip abroad', [
    ['Last year I travelled to Lisbon. It was my first trip abroad, and I was very nervous at the airport.', 'No ano passado eu viajei para Lisboa. Foi minha primeira viagem ao exterior, e eu estava muito nervoso no aeroporto.'],
    ['On the first day I got lost. I asked a woman for directions, and she walked with me to my hotel.', 'No primeiro dia eu me perdi. Pedi informação a uma mulher, e ela caminhou comigo até o meu hotel.'],
    ['I didn\'t understand everything people said, but I wasn\'t afraid to ask. By the end of the week, I felt at home.', 'Eu não entendia tudo o que as pessoas diziam, mas não tive medo de perguntar. No fim da semana, eu me sentia em casa.'],
  ], [['abroad', 'no exterior'], ['nervous', 'nervoso'], ['got lost', 'me perdi'], ['directions', 'indicação do caminho'], ['afraid', 'com medo'], ['felt at home', 'me senti em casa']], [
    ['Why was the writer nervous?', 'It was the first trip abroad. (Era a primeira viagem ao exterior.)'],
    ['What happened on the first day?', 'The writer got lost, and a woman helped. (Ele se perdeu, e uma mulher ajudou.)'],
  ]),
  texto('en', 'Básico', 'learning-language', 'Psicologia', 'How people learn a language', [
    ['Many people have studied a language for years and still can\'t speak it. Why does this happen?', 'Muita gente estudou uma língua por anos e ainda não consegue falar. Por que isso acontece?'],
    ['Research shows that we learn best when we understand most of what we hear or read. Lots of easy listening is better than a little difficult listening.', 'As pesquisas mostram que aprendemos melhor quando entendemos a maior parte do que ouvimos ou lemos. Muita escuta fácil é melhor que pouca escuta difícil.'],
    ['We also need to remember words at the right time. If you review a word just before you forget it, the memory gets stronger.', 'Também precisamos lembrar as palavras na hora certa. Se você revisa uma palavra pouco antes de esquecê-la, a memória fica mais forte.'],
    ['Finally, we need to speak and make mistakes. A mistake that is corrected is a lesson, not a failure.', 'Por fim, precisamos falar e errar. Um erro corrigido é uma lição, não um fracasso.'],
  ], [['still', 'ainda'], ['research', 'pesquisa'], ['most of', 'a maior parte de'], ['review', 'revisar'], ['just before', 'pouco antes'], ['failure', 'fracasso']], [
    ['What kind of listening is best?', 'Lots of easy listening. (Muita escuta fácil.)'],
    ['When should you review a word?', 'Just before you forget it. (Pouco antes de esquecê-la.)'],
  ]),
  texto('en', 'Básico', 'darwin', 'Ciências', 'Darwin and the finches', [
    ['In 1835, a young British scientist called Charles Darwin visited the Galápagos Islands, in the Pacific Ocean.', 'Em 1835, um jovem cientista britânico chamado Charles Darwin visitou as Ilhas Galápagos, no Oceano Pacífico.'],
    ['He noticed that the small birds on each island had different beaks. Birds that ate hard seeds had strong beaks; birds that ate insects had thin ones.', 'Ele percebeu que os passarinhos de cada ilha tinham bicos diferentes. Os que comiam sementes duras tinham bicos fortes; os que comiam insetos tinham bicos finos.'],
    ['Years later, his theory of evolution by natural selection was published in "On the Origin of Species" (1859). It is still the basis of modern biology.', 'Anos depois, sua teoria da evolução por seleção natural foi publicada em "A Origem das Espécies" (1859). Ela ainda é a base da biologia moderna.'],
  ], [['noticed', 'percebeu'], ['beak', 'bico'], ['seeds', 'sementes'], ['thin', 'fino'], ['was published', 'foi publicada'], ['basis', 'base']], [
    ['Where did Darwin go in 1835?', 'To the Galápagos Islands. (Às Ilhas Galápagos.)'],
    ['Why were the beaks different?', 'Because the birds ate different food. (Porque os pássaros comiam comidas diferentes.)'],
  ]),
  texto('en', 'Básico', 'seneca', 'Filosofia', 'Seneca on time', [
    ['Seneca was a Roman philosopher who lived two thousand years ago. He wrote letters to a friend about how to live well.', 'Sêneca foi um filósofo romano que viveu há dois mil anos. Ele escreveu cartas a um amigo sobre como viver bem.'],
    ['In one of them, he said that life is not short; we waste a lot of it. People protect their money, but they give away their time easily.', 'Numa delas, ele disse que a vida não é curta: nós é que desperdiçamos muito dela. As pessoas protegem o seu dinheiro, mas entregam o seu tempo com facilidade.'],
    ['His advice was simple: if you use your time well, even a short life can be long enough.', 'O conselho dele era simples: se você usar bem o seu tempo, até uma vida curta pode ser longa o bastante.'],
  ], [['letters', 'cartas'], ['waste', 'desperdiçar'], ['protect', 'proteger'], ['give away', 'dar, entregar'], ['advice', 'conselho'], ['enough', 'suficiente']], [
    ['Who did Seneca write letters to?', 'To a friend. (A um amigo.)'],
    ['According to Seneca, is life short?', 'No. We waste a lot of it. (Não. Nós é que desperdiçamos muito dela.)'],
  ], biblioteca),
  texto('en', 'Básico', 'future-self', 'Dia a dia', 'A letter to my future self', [
    ['Dear me, I am writing this letter on a rainy Sunday. When you read it, five years will have passed.', 'Querido eu, estou escrevendo esta carta num domingo chuvoso. Quando você ler, terão se passado cinco anos.'],
    ['If you have kept studying, you will probably speak English well. I hope you have also started Russian, even slowly.', 'Se você continuou estudando, provavelmente vai falar inglês bem. Espero que também tenha começado o russo, mesmo devagar.'],
    ['If things went wrong, don\'t be too hard on yourself. You can always start again tomorrow.', 'Se as coisas deram errado, não seja duro demais consigo mesmo. Você sempre pode recomeçar amanhã.'],
  ], [['dear', 'querido'], ['rainy', 'chuvoso'], ['kept studying', 'continuou estudando'], ['probably', 'provavelmente'], ['slowly', 'devagar'], ['hard on yourself', 'duro consigo mesmo']], [
    ['When was the letter written?', 'On a rainy Sunday. (Num domingo chuvoso.)'],
    ['What should the future self do if things went wrong?', 'Start again, without being too hard on himself. (Recomeçar, sem ser duro demais consigo.)'],
  ]),
  texto('en', 'Básico', 'chekhov', 'Literatura', 'Chekhov, doctor and writer', [
    ['Anton Chekhov was born in Russia in 1860. He worked as a doctor all his life, and he once said: "Medicine is my wife and literature is my lover."', 'Anton Tchekhov nasceu na Rússia em 1860. Trabalhou como médico a vida toda e disse uma vez: "A medicina é minha esposa, e a literatura, minha amante."'],
    ['His short stories are about ordinary people: teachers, clerks, students. Very little happens, but the characters feel real.', 'Os contos dele são sobre pessoas comuns: professores, funcionários, estudantes. Acontece muito pouco, mas os personagens parecem reais.'],
    ['Writers all over the world have learned from him. Some of his stories are short and simple enough to read in Russian after a few years of study.', 'Escritores do mundo todo aprenderam com ele. Alguns contos dele são curtos e simples o bastante para ler em russo depois de alguns anos de estudo.'],
  ], [['was born', 'nasceu'], ['once', 'uma vez'], ['short stories', 'contos'], ['ordinary', 'comum'], ['clerks', 'funcionários de escritório'], ['characters', 'personagens']], [
    ['What was Chekhov\'s job?', 'He was a doctor. (Ele era médico.)'],
    ['What are his stories about?', 'Ordinary people. (Pessoas comuns.)'],
  ]),

  // ================= Russo =================
  texto('ru', 'Zero', 'menya-zovut', 'Dia a dia', 'Меня́ зову́т Мури́ло', [
    ['Приве́т! Меня́ зову́т Мури́ло.', 'Oi! Meu nome é Murilo.'],
    ['Я из Брази́лии. Я студе́нт.', 'Eu sou do Brasil. Sou estudante.'],
    ['Я изуча́ю филосо́фию и ру́сский язы́к.', 'Eu estudo filosofia e a língua russa.'],
  ], [['Приве́т', 'oi'], ['меня́ зову́т', 'me chamo'], ['из Брази́лии', 'do Brasil'], ['изуча́ю', 'estudo'], ['язы́к', 'língua']], [
    ['Отку́да Мури́ло?', 'Из Брази́лии. (Do Brasil.)'],
    ['Что он изуча́ет?', 'Филосо́фию и ру́сский язы́к. (Filosofia e russo.)'],
  ]),
  texto('ru', 'Zero', 'moya-semya', 'Dia a dia', 'Моя́ семья́', [
    ['Э́то моя́ семья́. Э́то мой па́па. Он врач.', 'Esta é a minha família. Este é o meu pai. Ele é médico.'],
    ['Э́то моя́ ма́ма. Она́ учи́тельница.', 'Esta é a minha mãe. Ela é professora.'],
    ['А э́то мой брат. Он ещё ма́ленький.', 'E este é o meu irmão. Ele ainda é pequeno.'],
  ], [['семья́', 'família'], ['па́па', 'pai'], ['врач', 'médico'], ['учи́тельница', 'professora'], ['ещё', 'ainda'], ['ма́ленький', 'pequeno']], [
    ['Кто па́па?', 'Он врач. (Ele é médico.)'],
    ['Кто ма́ма?', 'Она́ учи́тельница. (Ela é professora.)'],
  ]),
  texto('ru', 'Zero', 'moy-den', 'Dia a dia', 'Мой день', [
    ['У́тром я пью ко́фе и чита́ю.', 'De manhã eu tomo café e leio.'],
    ['Днём я рабо́таю.', 'À tarde eu trabalho.'],
    ['Ве́чером я учу́ ру́сский язы́к, а пото́м отдыха́ю.', 'À noite eu estudo russo e depois descanso.'],
  ], [['у́тром', 'de manhã'], ['пью', 'bebo'], ['днём', 'durante o dia'], ['ве́чером', 'à noite'], ['пото́м', 'depois'], ['отдыха́ю', 'descanso']], [
    ['Что он де́лает у́тром?', 'Пьёт ко́фе и чита́ет. (Toma café e lê.)'],
    ['Когда́ он у́чит ру́сский?', 'Ве́чером. (À noite.)'],
  ]),
  texto('ru', 'Iniciante', 'moskva', 'Geografia', 'Москва́', [
    ['Москва́ — столи́ца Росси́и. Э́то о́чень большо́й го́род.', 'Moscou é a capital da Rússia. É uma cidade muito grande.'],
    ['В це́нтре Москвы́ есть Кремль и Кра́сная пло́щадь.', 'No centro de Moscou ficam o Kremlin e a Praça Vermelha.'],
    ['В Москве́ краси́вое метро́. Ка́ждый день там е́здят миллио́ны люде́й.', 'Em Moscou há um metrô bonito. Todo dia milhões de pessoas andam nele.'],
  ], [['столи́ца', 'capital'], ['го́род', 'cidade'], ['центр', 'centro'], ['пло́щадь', 'praça'], ['краси́вый', 'bonito'], ['е́здят', 'andam (de condução)']], [
    ['Что тако́е Москва́?', 'Столи́ца Росси́и. (A capital da Rússia.)'],
    ['Что есть в це́нтре Москвы́?', 'Кремль и Кра́сная пло́щадь. (O Kremlin e a Praça Vermelha.)'],
  ]),
  texto('ru', 'Iniciante', 'zima', 'Ciências', 'Зима́ в Росси́и', [
    ['В Росси́и зима́ до́лгая и холо́дная.', 'Na Rússia o inverno é longo e frio.'],
    ['Иногда́ там ми́нус два́дцать гра́дусов. Везде́ снег.', 'Às vezes faz vinte graus negativos lá. Há neve por toda parte.'],
    ['Но лю́ди лю́бят зи́му: они́ ката́ются на лы́жах и пьют горя́чий чай.', 'Mas as pessoas gostam do inverno: elas esquiam e tomam chá quente.'],
  ], [['зима́', 'inverno'], ['до́лгая', 'longa'], ['холо́дная', 'fria'], ['иногда́', 'às vezes'], ['снег', 'neve'], ['ката́ются на лы́жах', 'esquiam'], ['горя́чий', 'quente']], [
    ['Кака́я зима́ в Росси́и?', 'До́лгая и холо́дная. (Longa e fria.)'],
    ['Что пьют лю́ди?', 'Горя́чий чай. (Chá quente.)'],
  ]),
  texto('ru', 'Iniciante', 'v-kafe', 'Dia a dia', 'В кафе́', [
    ['— Здра́вствуйте! Что вы хоти́те?', '— Olá! O que o senhor deseja?'],
    ['— Чёрный ко́фе и блин с сы́ром, пожа́луйста.', '— Um café preto e uma panqueca com queijo, por favor.'],
    ['— Что-нибу́дь ещё? — Нет, спаси́бо. Ско́лько сто́ит? — Четы́реста рубле́й.', '— Mais alguma coisa? — Não, obrigado. Quanto custa? — Quatrocentos rublos.'],
  ], [['хоти́те', 'quer, deseja'], ['чёрный', 'preto'], ['блин', 'panqueca russa'], ['с сы́ром', 'com queijo'], ['что-нибу́дь ещё', 'mais alguma coisa'], ['рубле́й', 'rublos']], [
    ['Что он хо́чет?', 'Ко́фе и блин с сы́ром. (Café e panqueca com queijo.)'],
    ['Ско́лько сто́ит?', 'Четы́реста рубле́й. (Quatrocentos rublos.)'],
  ]),
  texto('ru', 'Básico', 'tolstoy', 'Literatura', 'Лев Толсто́й', [
    ['Лев Толсто́й — вели́кий ру́сский писа́тель. Он написа́л рома́ны «Война́ и мир» и «А́нна Каре́нина».', 'Liev Tolstói é um grande escritor russo. Ele escreveu os romances "Guerra e Paz" e "Anna Kariênina".'],
    ['Он жил в дере́вне, в Я́сной Поля́не. Там он откры́л шко́лу для дете́й крестья́н.', 'Ele morava no campo, em Iásnaia Poliana. Lá abriu uma escola para os filhos dos camponeses.'],
    ['В ста́рости Толсто́й мно́го ду́мал о том, как жить пра́вильно и про́сто.', 'Na velhice, Tolstói pensou muito em como viver de forma correta e simples.'],
  ], [['вели́кий', 'grande'], ['писа́тель', 'escritor'], ['рома́н', 'romance'], ['дере́вня', 'aldeia, campo'], ['крестья́не', 'camponeses'], ['ста́рость', 'velhice']], [
    ['Каки́е рома́ны написа́л Толсто́й?', '«Война́ и мир» и «А́нна Каре́нина». ("Guerra e Paz" e "Anna Kariênina".)'],
    ['Что он откры́л в Я́сной Поля́не?', 'Шко́лу для дете́й крестья́н. (Uma escola para os filhos dos camponeses.)'],
  ], biblioteca),
  texto('ru', 'Básico', 'vchera', 'Dia a dia', 'Вчера́', [
    ['Вчера́ бы́ло воскресе́нье. Я до́лго спал, а пото́м пошёл в парк.', 'Ontem foi domingo. Eu dormi muito e depois fui ao parque.'],
    ['В па́рке я встре́тил дру́га. Мы гуля́ли и говори́ли о кни́гах.', 'No parque encontrei um amigo. Passeamos e conversamos sobre livros.'],
    ['Ве́чером я прочита́л расска́з Че́хова. Он был коро́ткий, но я по́нял почти́ всё!', 'À noite li um conto de Tchekhov. Era curto, mas eu entendi quase tudo!'],
  ], [['вчера́', 'ontem'], ['воскресе́нье', 'domingo'], ['пошёл', 'fui'], ['встре́тил', 'encontrei'], ['гуля́ли', 'passeamos'], ['расска́з', 'conto'], ['по́нял', 'entendi']], [
    ['Куда́ он пошёл?', 'В парк. (Ao parque.)'],
    ['Что он прочита́л ве́чером?', 'Расска́з Че́хова. (Um conto de Tchekhov.)'],
  ]),
];
