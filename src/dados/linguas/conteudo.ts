// Conteúdo da área Línguas: frases para começar do zero, textos curtos ligados às outras
// matérias, a trilha de vídeos e as frases "eu consigo" do teste de nível.
// Escrito pelo Claude em dezembro de 2026, ainda a revisar.
// No russo, o acento agudo (´) marca a sílaba tônica; ele não aparece em textos russos comuns.

import { TEXTOS_INGLES } from './textosIngles';
import { TEXTOS_NOVOS } from './textosNovos';

export type IdLingua = 'en' | 'ru';

export type Lingua = {
  id: IdLingua;
  nome: string;
  /** código para a voz do aparelho */
  voz: string;
  /** código de legenda do YouTube */
  legenda: string;
  /** cartões novos por dia */
  novosPorDia: number;
  minutosPorDia: string;
  resumo: string;
};

export const LINGUAS: Lingua[] = [
  {
    id: 'en', nome: 'Inglês', voz: 'en-US', legenda: 'en', novosPorDia: 8, minutosPorDia: 'cerca de 45 min',
    resumo: 'Língua principal agora. Mês 1: sons e as 100 palavras e frases mais usadas. Depois, muito input e fala cedo.',
  },
  {
    id: 'ru', nome: 'Russo', voz: 'ru-RU', legenda: 'ru', novosPorDia: 5, minutosPorDia: '20 a 30 min',
    resumo: 'Ritmo menor e constante. Meses 1 e 2: só o alfabeto e os sons. Depois, as primeiras frases e os casos, um de cada vez.',
  },
];
export const linguaPorId = new Map(LINGUAS.map((l) => [l.id, l]));

/** Uma frase do baralho: em português, na língua, e como soa (aproximado). */
export type Frase = { id: string; grupo: string; pt: string; alvo: string; soa: string; nota?: string };

export const FRASES_EN: Frase[] = [
  { id: 'oi', grupo: 'Primeiros passos', pt: 'Oi. / Olá.', alvo: 'Hi. / Hello.', soa: 'rai / ré-lou' },
  { id: 'bom-dia', grupo: 'Primeiros passos', pt: 'Bom dia.', alvo: 'Good morning.', soa: 'gud mór-nin' },
  { id: 'obrigado', grupo: 'Primeiros passos', pt: 'Obrigado.', alvo: 'Thank you. / Thanks.', soa: 'thénk iu / thénks', nota: 'O "th" sai com a língua entre os dentes, soprando.' },
  { id: 'por-favor', grupo: 'Primeiros passos', pt: 'Por favor.', alvo: 'Please.', soa: 'pliz' },
  { id: 'desculpa', grupo: 'Primeiros passos', pt: 'Desculpa. / Com licença.', alvo: 'Sorry. / Excuse me.', soa: 'só-ri / iks-kiúz mi', nota: '"Sorry" é para pedir desculpa; "excuse me" é para chamar atenção ou pedir passagem.' },
  { id: 'meu-nome', grupo: 'Primeiros passos', pt: 'Meu nome é Murilo.', alvo: 'My name is Murilo.', soa: 'mai neim iz Murilo' },
  { id: 'seu-nome', grupo: 'Primeiros passos', pt: 'Qual é o seu nome?', alvo: "What's your name?", soa: 'uóts iór neim' },
  { id: 'tudo-bem', grupo: 'Primeiros passos', pt: 'Tudo bem? / Estou bem, obrigado.', alvo: "How are you? / I'm fine, thanks.", soa: 'rau ar iu / aim fain, thénks' },
  { id: 'brasil', grupo: 'Primeiros passos', pt: 'Eu sou do Brasil.', alvo: "I'm from Brazil.", soa: 'aim from bra-zíl' },
  { id: 'estudante', grupo: 'Primeiros passos', pt: 'Eu sou estudante.', alvo: "I'm a student.", soa: 'aim a stiú-dent' },
  { id: 'nao-entendo', grupo: 'Para aprender', pt: 'Eu não entendo.', alvo: "I don't understand.", soa: 'ai dont ân-der-sténd' },
  { id: 'repetir', grupo: 'Para aprender', pt: 'Você pode repetir, por favor?', alvo: 'Can you repeat that, please?', soa: 'quén iu ri-pít dét, pliz' },
  { id: 'devagar', grupo: 'Para aprender', pt: 'Você pode falar mais devagar, por favor?', alvo: 'Can you speak more slowly, please?', soa: 'quén iu spik mór slou-li, pliz' },
  { id: 'aprendendo', grupo: 'Para aprender', pt: 'Estou aprendendo inglês.', alvo: "I'm learning English.", soa: 'aim lâr-nin ín-glish' },
  { id: 'significa', grupo: 'Para aprender', pt: 'O que significa esta palavra?', alvo: 'What does this word mean?', soa: 'uót dâz dis uârd min' },
  { id: 'como-se-diz', grupo: 'Para aprender', pt: 'Como se diz "saudade" em inglês?', alvo: 'How do you say "saudade" in English?', soa: 'rau du iu sei ... in ín-glish' },
  { id: 'nao-sei', grupo: 'Para aprender', pt: 'Eu não sei.', alvo: "I don't know.", soa: 'ai dont nou', nota: 'O "k" de "know" não se pronuncia.' },
  { id: 'pergunta', grupo: 'Para aprender', pt: 'Eu tenho uma pergunta.', alvo: 'I have a question.', soa: 'ai rév a kués-tchan' },
  { id: 'gosto-ler', grupo: 'Dia a dia', pt: 'Eu gosto de ler.', alvo: 'I like reading.', soa: 'ai laik rí-din' },
  { id: 'quero', grupo: 'Dia a dia', pt: 'Eu quero aprender.', alvo: 'I want to learn.', soa: 'ai uónt tu lârn' },
  { id: 'banheiro', grupo: 'Dia a dia', pt: 'Onde fica o banheiro?', alvo: "Where's the bathroom?", soa: 'uérz de béth-rum' },
  { id: 'quanto', grupo: 'Dia a dia', pt: 'Quanto custa?', alvo: 'How much is it?', soa: 'rau mâtch iz it' },
  { id: 'ate-amanha', grupo: 'Dia a dia', pt: 'Até amanhã.', alvo: 'See you tomorrow.', soa: 'si iu tu-mó-rou' },
  { id: 'hoje', grupo: 'Dia a dia', pt: 'hoje / amanhã / ontem', alvo: 'today / tomorrow / yesterday', soa: 'tu-dei / tu-mó-rou / iés-ter-dei' },
  { id: 'numeros', grupo: 'Dia a dia', pt: 'um, dois, três, quatro, cinco', alvo: 'one, two, three, four, five', soa: 'uân, tu, thri, fór, faiv' },
  { id: 'livro', grupo: 'Dia a dia', pt: 'Isto é um livro.', alvo: 'This is a book.', soa: 'dis iz a buk' },
  { id: 'u-of', grupo: 'Palavras mais usadas', pt: 'uma xícara de chá', alvo: 'a cup of tea', soa: 'â câp âv ti', nota: '"of" quase vira "âv" na frase.' },
  { id: 'u-and-or', grupo: 'Palavras mais usadas', pt: 'chá ou café, mas não leite', alvo: 'tea or coffee, but not milk', soa: 'ti ór có-fi, bât nót milk' },
  { id: 'u-in-on-at', grupo: 'Palavras mais usadas', pt: 'na caixa, sobre a mesa, na escola', alvo: 'in the box, on the table, at school', soa: 'in dâ bóks, ón dâ téi-bou, ét skul', nota: 'in = dentro; on = em cima; at = num ponto ou lugar.' },
  { id: 'u-from-to', grupo: 'Palavras mais usadas', pt: 'do Brasil para a Rússia', alvo: 'from Brazil to Russia', soa: 'from bra-zíl tu râ-cha' },
  { id: 'u-with', grupo: 'Palavras mais usadas', pt: 'com açúcar, sem leite', alvo: 'with sugar, without milk', soa: 'uíth chú-gâr, uí-thaut milk' },
  { id: 'u-about', grupo: 'Palavras mais usadas', pt: 'um livro sobre história, para você', alvo: 'a book about history, for you', soa: 'â buk â-baut rís-to-ri, fór iu' },
  { id: 'u-this-that', grupo: 'Palavras mais usadas', pt: 'este livro e aquele livro', alvo: 'this book and that book', soa: 'dis buk énd dét buk', nota: 'this = perto; that = longe.' },
  { id: 'u-here', grupo: 'Palavras mais usadas', pt: 'aqui e ali', alvo: 'here and there', soa: 'rír énd dér' },
  { id: 'u-who-what', grupo: 'Palavras mais usadas', pt: 'Quem é aquele? O que é isto?', alvo: 'Who is that? What is this?', soa: 'ru iz dét? uót iz dis?' },
  { id: 'u-where-when', grupo: 'Palavras mais usadas', pt: 'Onde e quando?', alvo: 'Where and when?', soa: 'uér énd uén?' },
  { id: 'u-how', grupo: 'Palavras mais usadas', pt: 'Como você sabe?', alvo: 'How do you know?', soa: 'rau du iu nou?' },
  { id: 'u-all-some', grupo: 'Palavras mais usadas', pt: 'todas as pessoas, algumas pessoas, muitas pessoas', alvo: 'all people, some people, many people', soa: 'ól pí-pou, sâm pí-pou, mé-ni pí-pou' },
  { id: 'u-very-much', grupo: 'Palavras mais usadas', pt: 'Muito obrigado.', alvo: 'Thank you very much.', soa: 'thénk iu vé-ri mâtch' },
  { id: 'u-more-less', grupo: 'Palavras mais usadas', pt: 'mais ou menos', alvo: 'more or less', soa: 'mór ór lés' },
  { id: 'u-good-bad', grupo: 'Palavras mais usadas', pt: 'boa notícia, má notícia', alvo: 'good news, bad news', soa: 'gud niuz, béd niuz' },
  { id: 'u-new-old', grupo: 'Palavras mais usadas', pt: 'um livro novo, um velho amigo', alvo: 'a new book, an old friend', soa: 'â niu buk, ân ould frénd' },
  { id: 'u-big-small', grupo: 'Palavras mais usadas', pt: 'uma cidade grande, uma cidade pequena', alvo: 'a big city, a small town', soa: 'â big sí-ti, â smól taun' },
  { id: 'u-first-last', grupo: 'Palavras mais usadas', pt: 'a primeira vez, a última vez', alvo: 'the first time, the last time', soa: 'dâ fârst taim, dâ lést taim' },
  { id: 'u-every-day', grupo: 'Palavras mais usadas', pt: 'todo dia, o tempo todo', alvo: 'every day, all the time', soa: 'é-vri dei, ól dâ taim' },
  { id: 'u-year-week', grupo: 'Palavras mais usadas', pt: 'este ano, semana que vem', alvo: 'this year, next week', soa: 'dis iír, nékst uík' },
  { id: 'u-person', grupo: 'Palavras mais usadas', pt: 'uma boa pessoa, muitas pessoas', alvo: 'a good person, many people', soa: 'â gud pâr-son, mé-ni pí-pou', nota: 'person no singular, people no plural.' },
  { id: 'u-man-woman', grupo: 'Palavras mais usadas', pt: 'um homem, uma mulher, uma criança', alvo: 'a man, a woman, a child', soa: 'â mén, â uú-man, â tchaild' },
  { id: 'u-thing-way', grupo: 'Palavras mais usadas', pt: 'a mesma coisa, outro jeito', alvo: 'the same thing, another way', soa: 'dâ seim thing, â-nâ-dâr uei' },
  { id: 'u-go-come', grupo: 'Palavras mais usadas', pt: 'Vem cá! Vamos!', alvo: 'Come here! Let\'s go!', soa: 'câm rír! léts gou!' },
  { id: 'u-get', grupo: 'Palavras mais usadas', pt: 'Entendi.', alvo: 'I get it.', soa: 'ai guét it', nota: '"get" tem muitos sentidos: receber, ficar, entender.' },
  { id: 'u-make-do', grupo: 'Palavras mais usadas', pt: 'tomar uma decisão, fazer a lição de casa', alvo: 'make a decision, do homework', soa: 'meik â di-sí-jân, du róum-uârk', nota: 'make = criar, produzir; do = realizar uma tarefa.' },
  { id: 'u-say-tell', grupo: 'Palavras mais usadas', pt: 'Me conta. O que você disse?', alvo: 'Tell me. What did you say?', soa: 'tél mi. uót did iu sei?', nota: 'say + o que se disse; tell + a quem se diz.' },
  { id: 'u-see-look', grupo: 'Palavras mais usadas', pt: 'Olha! Estou vendo.', alvo: 'Look! I see it.', soa: 'luk! ai si it' },
  { id: 'u-think-so', grupo: 'Palavras mais usadas', pt: 'Acho que sim.', alvo: 'I think so.', soa: 'ai think sou' },
  { id: 'u-need', grupo: 'Palavras mais usadas', pt: 'Eu preciso de ajuda.', alvo: 'I need help.', soa: 'ai nid rélp' },
  { id: 'u-give-take', grupo: 'Palavras mais usadas', pt: 'Me dá o livro. Pega.', alvo: 'Give me the book. Take it.', soa: 'guiv mi dâ buk. teik it' },
  { id: 'u-find', grupo: 'Palavras mais usadas', pt: 'Não consigo achar.', alvo: 'I can\'t find it.', soa: 'ai quént faind it' },
  { id: 'u-work-study', grupo: 'Palavras mais usadas', pt: 'Eu trabalho e estudo.', alvo: 'I work and I study.', soa: 'ai uârk énd ai stâ-di' },
  { id: 'u-always', grupo: 'Palavras mais usadas', pt: 'sempre, às vezes, nunca', alvo: 'always, sometimes, never', soa: 'ól-ueiz, sâm-taimz, né-vâr' },
  { id: 'u-now-later', grupo: 'Palavras mais usadas', pt: 'Agora não, depois.', alvo: 'Not now, later.', soa: 'nót nau, léi-târ' },
  { id: 'u-too', grupo: 'Palavras mais usadas', pt: 'Eu também.', alvo: 'Me too.', soa: 'mi tu' },
  { id: 'u-just', grupo: 'Palavras mais usadas', pt: 'Só um momento.', alvo: 'Just a moment.', soa: 'djâst â móu-ment' },
  { id: 'u-again', grupo: 'Palavras mais usadas', pt: 'De novo, por favor.', alvo: 'Again, please.', soa: 'â-guén, pliz' },
  { id: 'u-other', grupo: 'Palavras mais usadas', pt: 'o outro lado', alvo: 'the other side', soa: 'di â-dâr said' },
  { id: 'u-so', grupo: 'Palavras mais usadas', pt: 'Eu estava cansado, então dormi.', alvo: 'I was tired, so I slept.', soa: 'ai uóz taird, sou ai slépt' },
  { id: 'acho-que', grupo: 'Para pensar e debater', pt: 'Eu acho que...', alvo: 'I think that...', soa: 'ai think dét' },
  { id: 'por-que', grupo: 'Para pensar e debater', pt: 'Por quê? / Porque...', alvo: 'Why? / Because...', soa: 'uai / bi-cóz' },
  { id: 'o-que-acha', grupo: 'Para pensar e debater', pt: 'O que você acha?', alvo: 'What do you think?', soa: 'uót du iu think' },
  { id: 'concordo', grupo: 'Para pensar e debater', pt: 'Eu concordo. / Eu não concordo.', alvo: "I agree. / I don't agree.", soa: 'ai a-grí / ai dont a-grí' },
  { id: 'exemplo', grupo: 'Para pensar e debater', pt: 'Por exemplo...', alvo: 'For example...', soa: 'fór ig-zém-pou' },
  { id: 'filosofia', grupo: 'Para pensar e debater', pt: 'Filosofia é o amor à sabedoria.', alvo: 'Philosophy is the love of wisdom.', soa: 'fi-ló-so-fi iz de lâv ov uíz-dom' },
  { id: 'v-numbers', grupo: 'Mais palavras do dia a dia', pt: 'um, dois, três, dez', alvo: 'one, two, three, ten', soa: 'uân, tu, thri, tén' },
  { id: 'v-teen-ty', grupo: 'Mais palavras do dia a dia', pt: 'treze e trinta', alvo: 'thirteen and thirty', soa: 'thâr-TIN énd THÂR-ri', nota: 'Em 13 a força vai no fim; em 30, no começo.' },
  { id: 'v-hundred', grupo: 'Mais palavras do dia a dia', pt: 'cem, mil', alvo: 'a hundred, a thousand', soa: 'â RÂN-dred, â THAU-zând' },
  { id: 'v-days', grupo: 'Mais palavras do dia a dia', pt: 'segunda, sexta, domingo', alvo: 'Monday, Friday, Sunday', soa: 'MÂN-dei, FRAI-dei, SÂN-dei' },
  { id: 'v-today', grupo: 'Mais palavras do dia a dia', pt: 'hoje, amanhã, ontem', alvo: 'today, tomorrow, yesterday', soa: 'tu-DEI, tu-MÓ-rou, IÉS-târ-dei' },
  { id: 'v-morning', grupo: 'Mais palavras do dia a dia', pt: 'de manhã, à tarde, à noite', alvo: 'in the morning, in the afternoon, at night', soa: 'in dâ MÓR-nin, in dâ af-târ-NUN, ét nait' },
  { id: 'v-time', grupo: 'Mais palavras do dia a dia', pt: 'Que horas são?', alvo: 'What time is it?', soa: 'uót taim iz it' },
  { id: 'v-want', grupo: 'Mais palavras do dia a dia', pt: 'Eu quero um café.', alvo: 'I want a coffee.', soa: 'ai uónt â CÓ-fi' },
  { id: 'v-like', grupo: 'Mais palavras do dia a dia', pt: 'Eu gosto de ler.', alvo: 'I like reading.', soa: 'ai laik RI-din' },
  { id: 'v-know', grupo: 'Mais palavras do dia a dia', pt: 'Eu não sei.', alvo: 'I don\'t know.', soa: 'ai dount nou', nota: 'O k de know não se pronuncia.' },
  { id: 'v-understand', grupo: 'Mais palavras do dia a dia', pt: 'Eu não entendi.', alvo: 'I didn\'t understand.', soa: 'ai DI-dânt ân-dâr-STÉND' },
  { id: 'v-repeat', grupo: 'Mais palavras do dia a dia', pt: 'Pode repetir, por favor?', alvo: 'Can you repeat that, please?', soa: 'kén iu ri-PIT dét, pliz' },
  { id: 'v-slowly', grupo: 'Mais palavras do dia a dia', pt: 'Mais devagar, por favor.', alvo: 'More slowly, please.', soa: 'mór SLOU-li, pliz' },
  { id: 'v-mean', grupo: 'Mais palavras do dia a dia', pt: 'O que significa isso?', alvo: 'What does it mean?', soa: 'uót dâz it min' },
  { id: 'v-help', grupo: 'Mais palavras do dia a dia', pt: 'Você pode me ajudar?', alvo: 'Can you help me?', soa: 'kén iu rélp mi' },
  { id: 'v-eat-drink', grupo: 'Mais palavras do dia a dia', pt: 'comer e beber', alvo: 'eat and drink', soa: 'it énd drink' },
  { id: 'v-sleep', grupo: 'Mais palavras do dia a dia', pt: 'Eu durmo às onze.', alvo: 'I sleep at eleven.', soa: 'ai slip ét i-LÉ-vân' },
  { id: 'v-buy-pay', grupo: 'Mais palavras do dia a dia', pt: 'comprar e pagar', alvo: 'buy and pay', soa: 'bai énd pei' },
  { id: 'v-open-close', grupo: 'Mais palavras do dia a dia', pt: 'abrir e fechar', alvo: 'open and close', soa: 'OU-pân énd clouz' },
  { id: 'v-start-finish', grupo: 'Mais palavras do dia a dia', pt: 'começar e terminar', alvo: 'start and finish', soa: 'start énd FI-nish' },
  { id: 'v-live', grupo: 'Mais palavras do dia a dia', pt: 'Eu moro no Brasil.', alvo: 'I live in Brazil.', soa: 'ai liv in brâ-ZIL' },
  { id: 'v-house', grupo: 'Mais palavras do dia a dia', pt: 'casa, quarto, cozinha', alvo: 'house, bedroom, kitchen', soa: 'raus, BÉD-rum, KI-tchân' },
  { id: 'v-city', grupo: 'Mais palavras do dia a dia', pt: 'cidade, rua, loja', alvo: 'city, street, shop', soa: 'SI-ri, strit, shóp' },
  { id: 'v-money', grupo: 'Mais palavras do dia a dia', pt: 'dinheiro, preço, barato, caro', alvo: 'money, price, cheap, expensive', soa: 'MÂ-ni, prais, tchip, iks-PÉN-siv' },
  { id: 'v-friend', grupo: 'Mais palavras do dia a dia', pt: 'amigo, família, filho', alvo: 'friend, family, child', soa: 'frénd, FÉ-mi-li, tchaild' },
  { id: 'v-happy-sad', grupo: 'Mais palavras do dia a dia', pt: 'feliz, triste, cansado', alvo: 'happy, sad, tired', soa: 'RÉ-pi, séd, TAI-ârd' },
  { id: 'v-easy-hard', grupo: 'Mais palavras do dia a dia', pt: 'fácil, difícil', alvo: 'easy, difficult', soa: 'I-zi, DI-fi-cult' },
  { id: 'v-hot-cold', grupo: 'Mais palavras do dia a dia', pt: 'quente, frio', alvo: 'hot, cold', soa: 'hót, could' },
  { id: 'v-early-late', grupo: 'Mais palavras do dia a dia', pt: 'cedo, tarde', alvo: 'early, late', soa: 'ÂR-li, leit' },
  { id: 'v-right-wrong', grupo: 'Mais palavras do dia a dia', pt: 'certo, errado', alvo: 'right, wrong', soa: 'rait, róng', nota: 'O w de wrong não se pronuncia.' },
  { id: 'v-same-different', grupo: 'Mais palavras do dia a dia', pt: 'igual, diferente', alvo: 'the same, different', soa: 'dâ seim, DI-frânt' },
  { id: 'v-because', grupo: 'Mais palavras do dia a dia', pt: 'porque', alvo: 'because', soa: 'bi-CÓZ' },
  { id: 'v-maybe', grupo: 'Mais palavras do dia a dia', pt: 'talvez', alvo: 'maybe', soa: 'MEI-bi' },
  { id: 'v-really', grupo: 'Mais palavras do dia a dia', pt: 'Sério? / de verdade', alvo: 'Really?', soa: 'RI-li' },
  { id: 'v-together', grupo: 'Mais palavras do dia a dia', pt: 'juntos, sozinho', alvo: 'together, alone', soa: 'tu-GUÉ-dhâr, â-LOUN' },
  { id: 'v-question-answer', grupo: 'Mais palavras do dia a dia', pt: 'pergunta e resposta', alvo: 'question and answer', soa: 'KUÉS-tchân énd ÉN-sâr' },
  { id: 'v-idea', grupo: 'Mais palavras do dia a dia', pt: 'Boa ideia!', alvo: 'Good idea!', soa: 'gud ai-DI-â' },
  { id: 'v-problem', grupo: 'Mais palavras do dia a dia', pt: 'Sem problema.', alvo: 'No problem.', soa: 'nou PRÓ-blâm' },
  { id: 'v-of-course', grupo: 'Mais palavras do dia a dia', pt: 'Claro!', alvo: 'Of course!', soa: 'âv cors' },
  { id: 'v-see-you', grupo: 'Mais palavras do dia a dia', pt: 'Até mais!', alvo: 'See you later!', soa: 'si iu LEI-târ' },
];

export const FRASES_RU: Frase[] = [
  // Alfabeto: os primeiros cartões do russo
  { id: 'a-iguais', grupo: 'Alfabeto', pt: 'Como se leem as letras А, К, М, О, Т?', alvo: 'А К М О Т', soa: 'a, k, m, o, t (como no português)', nota: 'O О sem acento soa quase como "a": молоко́ (leite) = ma-la-KÓ.' },
  { id: 'a-b', grupo: 'Alfabeto', pt: 'Que som tem a letra В?', alvo: 'В · вода́ (água)', soa: 'v · va-DÁ', nota: 'Parece B, mas é V.' },
  { id: 'a-n', grupo: 'Alfabeto', pt: 'Que som tem a letra Н?', alvo: 'Н · нос (nariz)', soa: 'n · nós', nota: 'Parece H, mas é N.' },
  { id: 'a-r', grupo: 'Alfabeto', pt: 'Que som tem a letra Р?', alvo: 'Р · рука́ (mão)', soa: 'r vibrado · ru-KÁ', nota: 'Parece P, mas é um R de língua, como em "caro", só que mais forte.' },
  { id: 'a-s', grupo: 'Alfabeto', pt: 'Que som tem a letra С?', alvo: 'С · сок (suco)', soa: 's · sók', nota: 'Parece C, mas é sempre S.' },
  { id: 'a-u', grupo: 'Alfabeto', pt: 'Que som tem a letra У?', alvo: 'У · у́тро (manhã)', soa: 'u · Ú-tra', nota: 'Parece Y, mas é U.' },
  { id: 'a-h', grupo: 'Alfabeto', pt: 'Que som tem a letra Х?', alvo: 'Х · хлеб (pão)', soa: 'rr raspado · rrliép', nota: 'Parece X, mas soa como o "rr" de "carro" dito no fundo da garganta.' },
  { id: 'a-e', grupo: 'Alfabeto', pt: 'Que som tem a letra Е?', alvo: 'Е · нет (não)', soa: 'ie · niét', nota: 'No começo da palavra é "ie"; depois de consoante, amolece a consoante.' },
  { id: 'a-conhecidas', grupo: 'Alfabeto', pt: 'Como se leem Б, Г, Д, З, И, Л, П, Ф?', alvo: 'Б Г Д З И Л П Ф', soa: 'b, g (sempre "gue"), d, z, i, l, p, f', nota: 'Exemplos: брат (irmão), го́род (cidade), дом (casa), зима́ (inverno), и (e), ла́мпа (lâmpada), па́па (pai), факт (fato).' },
  { id: 'a-zh', grupo: 'Alfabeto', pt: 'Que som tem a letra Ж?', alvo: 'Ж · журна́л (revista)', soa: 'j · jur-NÁL', nota: 'Como o j de "janela".' },
  { id: 'a-sh', grupo: 'Alfabeto', pt: 'Que som tem a letra Ш?', alvo: 'Ш · шко́ла (escola)', soa: 'ch · CHKÓ-la', nota: 'Como o ch de "chave".' },
  { id: 'a-shch', grupo: 'Alfabeto', pt: 'Que som tem a letra Щ?', alvo: 'Щ · борщ (borsch, sopa de beterraba)', soa: 'ch longo e macio · bórch', nota: 'Um "ch" mais comprido e com a língua mais alta que o Ш.' },
  { id: 'a-ch', grupo: 'Alfabeto', pt: 'Que som tem a letra Ч?', alvo: 'Ч · чай (chá)', soa: 'tch · tchái', nota: 'Como o "tch" de "tchau".' },
  { id: 'a-ts', grupo: 'Alfabeto', pt: 'Que som tem a letra Ц?', alvo: 'Ц · центр (centro)', soa: 'ts · tsentr', nota: 'Como o "ts" de "pizza" dito à italiana.' },
  { id: 'a-y', grupo: 'Alfabeto', pt: 'Que som tem a letra Ы?', alvo: 'Ы · мы (nós)', soa: 'um i fechado, com a língua puxada para trás · mɨ', nota: 'Não existe em português. Tente dizer "i" com a boca na posição do "u", sem arredondar os lábios.' },
  { id: 'a-ia-iu', grupo: 'Alfabeto', pt: 'Que som têm as letras Я, Ю e Ё?', alvo: 'Я · я (eu) / Ю · юг (sul) / Ё · всё (tudo)', soa: 'ia · iu · io', nota: 'O Ё é sempre tônico. Em textos comuns ele costuma aparecer sem os dois pontos, como Е.' },
  { id: 'a-e2-i', grupo: 'Alfabeto', pt: 'Que som têm as letras Э e Й?', alvo: 'Э · э́то (isto) / Й · мой (meu)', soa: 'é aberto · É-ta / i curto · mói', nota: 'Й só forma ditongo, como o "i" de "pai".' },
  { id: 'a-sinais', grupo: 'Alfabeto', pt: 'Para que servem Ь e Ъ?', alvo: 'Ь · мать (mãe) / Ъ · подъе́зд (entrada do prédio)', soa: 'sem som próprio', nota: 'Ь (sinal brando) amolece a consoante de antes. Ъ (sinal duro) separa a consoante da vogal seguinte. É raro.' },
  // Primeiras frases
  { id: 'privet', grupo: 'Primeiras frases', pt: 'Oi.', alvo: 'Приве́т.', soa: 'pri-VIÉT' },
  { id: 'zdravstvuyte', grupo: 'Primeiras frases', pt: 'Olá (formal).', alvo: 'Здра́вствуйте.', soa: 'ZDRÁS-tvui-tie', nota: 'O primeiro В não se pronuncia.' },
  { id: 'do-svidaniya', grupo: 'Primeiras frases', pt: 'Até logo. / Tchau.', alvo: 'До свида́ния.', soa: 'da svi-DÁ-ni-ia' },
  { id: 'spasibo', grupo: 'Primeiras frases', pt: 'Obrigado.', alvo: 'Спаси́бо.', soa: 'spa-SÍ-ba' },
  { id: 'pozhaluysta', grupo: 'Primeiras frases', pt: 'Por favor. / De nada.', alvo: 'Пожа́луйста.', soa: 'pa-JÁ-lus-ta', nota: 'Na fala rápida, o Й quase some.' },
  { id: 'da-net', grupo: 'Primeiras frases', pt: 'Sim. / Não.', alvo: 'Да. / Нет.', soa: 'da / niét' },
  { id: 'menya-zovut', grupo: 'Primeiras frases', pt: 'Meu nome é Murilo.', alvo: 'Меня́ зову́т Мури́ло.', soa: 'mi-NIÁ za-VÚT mu-RÍ-la', nota: 'Ao pé da letra: "me chamam Murilo".' },
  { id: 'kak-zovut', grupo: 'Primeiras frases', pt: 'Como você se chama?', alvo: 'Как тебя́ зову́т?', soa: 'kak ti-BIÁ za-VÚT' },
  { id: 'kak-dela', grupo: 'Primeiras frases', pt: 'Como vai? / Tudo bem?', alvo: 'Как дела́?', soa: 'kak di-LÁ' },
  { id: 'khorosho', grupo: 'Primeiras frases', pt: 'Bem. / Está bem.', alvo: 'Хорошо́.', soa: 'rra-ra-CHÓ' },
  { id: 'iz-brazilii', grupo: 'Primeiras frases', pt: 'Eu sou do Brasil.', alvo: 'Я из Брази́лии.', soa: 'ia iz bra-ZÍ-li-i' },
  { id: 'student', grupo: 'Primeiras frases', pt: 'Eu sou estudante.', alvo: 'Я студе́нт.', soa: 'ia stu-DIÉNT', nota: 'O russo não usa o verbo "ser" no presente.' },
  { id: 'dobroe-utro', grupo: 'Primeiras frases', pt: 'Bom dia.', alvo: 'До́брое у́тро.', soa: 'DÓ-bra-ie Ú-tra' },
  { id: 'spokoynoy-nochi', grupo: 'Primeiras frases', pt: 'Boa noite (ao dormir).', alvo: 'Споко́йной но́чи.', soa: 'spa-KÓI-nai NÓ-tchi' },
  { id: 'izvinite', grupo: 'Primeiras frases', pt: 'Desculpe.', alvo: 'Извини́те.', soa: 'iz-vi-NÍ-tie' },
  { id: 'ne-ponimayu', grupo: 'Para aprender', pt: 'Eu não entendo.', alvo: 'Я не понима́ю.', soa: 'ia ni pa-ni-MÁ-iu' },
  { id: 'ne-znayu', grupo: 'Para aprender', pt: 'Eu não sei.', alvo: 'Я не зна́ю.', soa: 'ia ni ZNÁ-iu' },
  { id: 'povtorite', grupo: 'Para aprender', pt: 'Repita, por favor.', alvo: 'Повтори́те, пожа́луйста.', soa: 'paf-ta-RÍ-tie, pa-JÁ-lus-ta' },
  { id: 'medlennee', grupo: 'Para aprender', pt: 'Fale mais devagar, por favor.', alvo: 'Говори́те ме́дленнее, пожа́луйста.', soa: 'ga-va-RÍ-tie MIÉD-li-ni-ie, pa-JÁ-lus-ta' },
  { id: 'uchu-russkiy', grupo: 'Para aprender', pt: 'Estou aprendendo russo.', alvo: 'Я учу́ ру́сский язы́к.', soa: 'ia u-TCHÚ RÚS-kii ia-ZÍK' },
  { id: 'chto-eto', grupo: 'Para aprender', pt: 'O que é isso?', alvo: 'Что э́то?', soa: 'chto É-ta', nota: 'Em что, o Ч soa como "ch".' },
  { id: 'kak-skazat', grupo: 'Para aprender', pt: 'Como se diz em russo...?', alvo: 'Как сказа́ть по-ру́сски...?', soa: 'kak ska-ZÁT pa-RÚS-ki' },
  { id: 'u-i-a', grupo: 'Palavras mais usadas', pt: 'chá e café', alvo: 'чай и ко́фе', soa: 'tchái i KÓ-fie' },
  { id: 'u-v-na', grupo: 'Palavras mais usadas', pt: 'na casa, sobre a mesa', alvo: 'в до́ме, на столе́', soa: 'v DÓ-mie, na sta-LIÉ' },
  { id: 'u-ne-tak', grupo: 'Palavras mais usadas', pt: 'Não é assim.', alvo: 'Э́то не так.', soa: 'É-ta ni ták' },
  { id: 'u-kto', grupo: 'Palavras mais usadas', pt: 'Quem é? O que é isso?', alvo: 'Кто э́то? Что э́то?', soa: 'któ É-ta? chtó É-ta?' },
  { id: 'u-gde', grupo: 'Palavras mais usadas', pt: 'Onde e quando?', alvo: 'Где и когда́?', soa: 'gdié i kag-DÁ?' },
  { id: 'u-pochemu', grupo: 'Palavras mais usadas', pt: 'Por quê? Como?', alvo: 'Почему́? Как?', soa: 'pa-tchi-MÚ? kák?' },
  { id: 'u-etot', grupo: 'Palavras mais usadas', pt: 'esta casa', alvo: 'э́тот дом', soa: 'É-tat dóm' },
  { id: 'u-vsyo', grupo: 'Palavras mais usadas', pt: 'Está tudo bem.', alvo: 'Всё хорошо́.', soa: 'fsió rra-ra-CHÓ' },
  { id: 'u-odin-raz', grupo: 'Palavras mais usadas', pt: 'uma vez', alvo: 'оди́н раз', soa: 'a-DÍN rás' },
  { id: 'u-eshchyo', grupo: 'Palavras mais usadas', pt: 'Mais uma vez, por favor.', alvo: 'Ещё раз, пожа́луйста.', soa: 'i-CHÓ rás, pa-JÁ-lus-ta' },
  { id: 'u-uzhe', grupo: 'Palavras mais usadas', pt: 'Já é tarde.', alvo: 'Уже́ по́здно.', soa: 'u-JÉ PÓZ-na', nota: 'O д de по́здно não se pronuncia.' },
  { id: 'u-ochen', grupo: 'Palavras mais usadas', pt: 'Isso é muito interessante.', alvo: 'Э́то о́чень интере́сно.', soa: 'É-ta Ó-tchin in-ti-RIÉS-na' },
  { id: 'u-mozhno', grupo: 'Palavras mais usadas', pt: 'Posso? / Pode?', alvo: 'Мо́жно?', soa: 'MÓJ-na?' },
  { id: 'u-nado', grupo: 'Palavras mais usadas', pt: 'É preciso estudar.', alvo: 'На́до учи́ться.', soa: 'NÁ-da u-TCHÍT-sa' },
  { id: 'u-seychas', grupo: 'Palavras mais usadas', pt: 'Agora não, depois.', alvo: 'Не сейча́с, пото́м.', soa: 'ni si-TCHÁS, pa-TÓM' },
  { id: 'u-segodnya', grupo: 'Palavras mais usadas', pt: 'hoje, amanhã, ontem', alvo: 'сего́дня, за́втра, вчера́', soa: 'si-VÓD-nia, ZÁF-tra, ftchi-RÁ', nota: 'Em сего́дня, o г soa como в.' },
  { id: 'u-lyudi', grupo: 'Palavras mais usadas', pt: 'uma pessoa, muitas pessoas', alvo: 'оди́н челове́к, мно́го люде́й', soa: 'a-DÍN tchi-la-VIÉK, MNÓ-ga liu-DIÉI' },
  { id: 'u-kazhdyy', grupo: 'Palavras mais usadas', pt: 'todo dia', alvo: 'ка́ждый день', soa: 'KÁJ-dɨi dién' },
  { id: 'u-god', grupo: 'Palavras mais usadas', pt: 'este ano', alvo: 'в э́том году́', soa: 'v É-tam ga-DÚ' },
  { id: 'u-khochu', grupo: 'Palavras mais usadas', pt: 'Estou com sono (quero dormir).', alvo: 'Я хочу́ спать.', soa: 'ia rra-TCHÚ spát' },
  { id: 'u-mogu', grupo: 'Palavras mais usadas', pt: 'Eu quero, mas não posso.', alvo: 'Я хочу́, но не могу́.', soa: 'ia rra-TCHÚ, nó ni ma-GÚ' },
  { id: 'u-dumayu', grupo: 'Palavras mais usadas', pt: 'Acho que sim.', alvo: 'Я ду́маю, что да.', soa: 'ia DÚ-ma-iu, chto dá' },
  { id: 'u-skazhite', grupo: 'Palavras mais usadas', pt: 'Por favor, me diga… (para perguntar algo)', alvo: 'Скажи́те, пожа́луйста…', soa: 'ska-JÍ-tie, pa-JÁ-lus-ta' },
  { id: 'u-tozhe', grupo: 'Palavras mais usadas', pt: 'Eu também.', alvo: 'Я то́же.', soa: 'ia TÓ-je' },
  { id: 'u-slovo', grupo: 'Palavras mais usadas', pt: 'uma palavra nova', alvo: 'но́вое сло́во', soa: 'NÓ-va-ie SLÓ-va' },
  { id: 'eto-kniga', grupo: 'Dia a dia', pt: 'Isto é um livro.', alvo: 'Э́то кни́га.', soa: 'É-ta KNÍ-ga' },
  { id: 'lyublyu-chitat', grupo: 'Dia a dia', pt: 'Eu gosto de ler.', alvo: 'Я люблю́ чита́ть.', soa: 'ia liu-BLIÚ tchi-TÁT' },
  { id: 'filosofiya', grupo: 'Dia a dia', pt: 'Eu gosto de filosofia.', alvo: 'Мне нра́вится филосо́фия.', soa: 'mnie NRÁ-vit-sa fi-la-SÓ-fi-ia' },
  { id: 'skolko', grupo: 'Dia a dia', pt: 'Quanto custa?', alvo: 'Ско́лько сто́ит?', soa: 'SKÓL-ka STÓ-it' },
  { id: 'chisla', grupo: 'Dia a dia', pt: 'um, dois, três', alvo: 'оди́н, два, три', soa: 'a-DÍN, dva, tri' },
  { id: 'v-chisla', grupo: 'Mais palavras do dia a dia', pt: 'um, dois, três', alvo: 'оди́н, два, три', soa: 'a-DIN, dva, tri' },
  { id: 'v-desyat', grupo: 'Mais palavras do dia a dia', pt: 'cinco, dez', alvo: 'пять, де́сять', soa: 'piat, DIÉ-siat' },
  { id: 'v-sto', grupo: 'Mais palavras do dia a dia', pt: 'cem, mil', alvo: 'сто, ты́сяча', soa: 'sto, TÝ-sia-tcha' },
  { id: 'v-dni', grupo: 'Mais palavras do dia a dia', pt: 'segunda, sábado, domingo', alvo: 'понеде́льник, суббо́та, воскресе́нье', soa: 'pa-nie-DIÉL-nik, su-BÓ-ta, vas-krie-SIÉ-nie' },
  { id: 'v-zavtra', grupo: 'Mais palavras do dia a dia', pt: 'hoje, amanhã, ontem', alvo: 'сего́дня, за́втра, вчера́', soa: 'sie-VÓ-dnia, ZÁF-tra, ftchie-RÁ', nota: 'Em сего́дня, o г soa como "v".' },
  { id: 'v-utrom', grupo: 'Mais palavras do dia a dia', pt: 'de manhã, à noite', alvo: 'у́тром, ве́чером', soa: 'U-tram, VIÉ-tchie-ram' },
  { id: 'v-kotoryy-chas', grupo: 'Mais palavras do dia a dia', pt: 'Que horas são?', alvo: 'Кото́рый час?', soa: 'ka-TÓ-rii tchas' },
  { id: 'v-ne-ponimayu', grupo: 'Mais palavras do dia a dia', pt: 'Eu não entendo.', alvo: 'Я не понима́ю.', soa: 'ia nie pa-ni-MÁ-iu' },
  { id: 'v-povtorite', grupo: 'Mais palavras do dia a dia', pt: 'Repita, por favor.', alvo: 'Повтори́те, пожа́луйста.', soa: 'paf-ta-RÍ-tie, pa-JÁ-lus-ta' },
  { id: 'v-medlennee', grupo: 'Mais palavras do dia a dia', pt: 'Mais devagar, por favor.', alvo: 'Ме́дленнее, пожа́луйста.', soa: 'MIÉD-lie-nie-ie, pa-JÁ-lus-ta' },
  { id: 'v-chto-znachit', grupo: 'Mais palavras do dia a dia', pt: 'O que significa?', alvo: 'Что зна́чит?', soa: 'chto ZNÁ-tchit' },
  { id: 'v-lyublyu', grupo: 'Mais palavras do dia a dia', pt: 'Eu amo, eu gosto', alvo: 'Я люблю́', soa: 'ia liu-BLIÚ' },
  { id: 'v-znayu', grupo: 'Mais palavras do dia a dia', pt: 'Eu sei, eu não sei', alvo: 'Я зна́ю, я не зна́ю', soa: 'ia ZNÁ-iu, ia nie ZNÁ-iu' },
  { id: 'v-zhivu', grupo: 'Mais palavras do dia a dia', pt: 'Eu moro no Brasil.', alvo: 'Я живу́ в Брази́лии.', soa: 'ia ji-VU v bra-ZÍ-li-i' },
  { id: 'v-dom', grupo: 'Mais palavras do dia a dia', pt: 'casa, quarto, cozinha', alvo: 'дом, ко́мната, ку́хня', soa: 'dom, KÓM-na-ta, KÚKH-nia' },
  { id: 'v-gorod', grupo: 'Mais palavras do dia a dia', pt: 'cidade, rua, loja', alvo: 'го́род, у́лица, магази́н', soa: 'GÓ-rat, U-li-tsa, ma-ga-ZÍN' },
  { id: 'v-dengi', grupo: 'Mais palavras do dia a dia', pt: 'dinheiro, caro, barato', alvo: 'де́ньги, до́рого, дёшево', soa: 'DIÉN-gui, DÓ-ra-ga, DIÓ-shi-va' },
  { id: 'v-drug', grupo: 'Mais palavras do dia a dia', pt: 'amigo, família, filho', alvo: 'друг, семья́, сын', soa: 'druk, siem-IÁ, syn' },
  { id: 'v-khorosho', grupo: 'Mais palavras do dia a dia', pt: 'bem, mal', alvo: 'хорошо́, пло́хо', soa: 'kha-ra-SHÓ, PLÓ-kha' },
  { id: 'v-kholodno', grupo: 'Mais palavras do dia a dia', pt: 'Está frio. Está calor.', alvo: 'Хо́лодно. Жа́рко.', soa: 'KHÓ-lad-na. JÁR-ka' },
  { id: 'v-legko', grupo: 'Mais palavras do dia a dia', pt: 'fácil, difícil', alvo: 'легко́, тру́дно', soa: 'liekh-KÓ, TRÚD-na', nota: 'Em легко́, o г soa como "kh".' },
  { id: 'v-potomu-chto', grupo: 'Mais palavras do dia a dia', pt: 'porque', alvo: 'потому́ что', soa: 'pa-ta-MU chta' },
  { id: 'v-mozhet-byt', grupo: 'Mais palavras do dia a dia', pt: 'talvez', alvo: 'мо́жет быть', soa: 'MÓ-jet byt' },
  { id: 'v-vmeste', grupo: 'Mais palavras do dia a dia', pt: 'juntos, sozinho', alvo: 'вме́сте, оди́н', soa: 'VMIÉS-tie, a-DIN' },
  { id: 'v-poka', grupo: 'Mais palavras do dia a dia', pt: 'Tchau! Até logo!', alvo: 'Пока́! До свида́ния!', soa: 'pa-KÁ! da svi-DÁ-ni-ia' },
];

/** Um texto curto para ler, ligado a outra matéria do app. */
export type Texto = {
  id: string;
  lingua: IdLingua;
  materia: string;
  /** link para a matéria no app */
  ligacao?: { rotulo: string; href: string };
  nivel: 'Zero' | 'Iniciante' | 'Básico';
  titulo: string;
  paragrafos: string[];
  traducao: string[];
  glossario: { alvo: string; pt: string }[];
  perguntas: { pergunta: string; resposta: string }[];
};

export const TEXTOS: Texto[] = [
  ...TEXTOS_INGLES,
  ...TEXTOS_NOVOS,
  {
    id: 'socrates', lingua: 'en', materia: 'Filosofia', nivel: 'Zero', titulo: 'Socrates',
    ligacao: { rotulo: 'Biblioteca de filosofia', href: '#/biblioteca' },
    paragrafos: [
      'Socrates lived in Athens, in Greece. He lived a long time ago.',
      'Socrates did not write books. He talked with people in the street. He asked many questions: "What is justice? What is a good life?"',
      'Plato was his student. Plato wrote about Socrates.',
      'Socrates is famous for this idea: "I know that I know nothing." For him, a good student asks questions.',
    ],
    traducao: [
      'Sócrates viveu em Atenas, na Grécia. Ele viveu há muito tempo.',
      'Sócrates não escreveu livros. Ele conversava com as pessoas na rua. Ele fazia muitas perguntas: "O que é a justiça? O que é uma vida boa?"',
      'Platão era seu aluno. Platão escreveu sobre Sócrates.',
      'Sócrates é famoso por esta ideia: "Sei que nada sei." Para ele, um bom aluno faz perguntas.',
    ],
    glossario: [
      { alvo: 'lived', pt: 'viveu' }, { alvo: 'a long time ago', pt: 'há muito tempo' }, { alvo: 'did not write', pt: 'não escreveu' },
      { alvo: 'street', pt: 'rua' }, { alvo: 'asked', pt: 'perguntou, fez perguntas' }, { alvo: 'justice', pt: 'justiça' }, { alvo: 'student', pt: 'aluno' },
    ],
    perguntas: [
      { pergunta: 'Did Socrates write books?', resposta: 'No, he did not. Plato wrote about him. (Não. Platão escreveu sobre ele.)' },
      { pergunta: 'What did Socrates do in the street?', resposta: 'He talked with people and asked questions. (Conversava e fazia perguntas.)' },
    ],
  },
  {
    id: 'terra-sol', lingua: 'en', materia: 'Ciências', nivel: 'Zero', titulo: 'The Earth and the Sun',
    paragrafos: [
      'The Earth is a planet. The Sun is a star.',
      'The Earth goes around the Sun. One trip around the Sun is one year.',
      'The Earth also turns. One turn is one day. When your side of the Earth looks at the Sun, it is day. When it looks away, it is night.',
      'A long time ago, many people thought that the Sun went around the Earth. Copernicus said the opposite.',
    ],
    traducao: [
      'A Terra é um planeta. O Sol é uma estrela.',
      'A Terra gira em volta do Sol. Uma volta em torno do Sol é um ano.',
      'A Terra também gira em torno de si. Uma volta é um dia. Quando o seu lado da Terra está virado para o Sol, é dia. Quando está virado para o outro lado, é noite.',
      'Há muito tempo, muitas pessoas achavam que o Sol girava em volta da Terra. Copérnico disse o contrário.',
    ],
    glossario: [
      { alvo: 'star', pt: 'estrela' }, { alvo: 'goes around', pt: 'gira em volta de' }, { alvo: 'trip', pt: 'viagem, volta' },
      { alvo: 'turns', pt: 'gira' }, { alvo: 'side', pt: 'lado' }, { alvo: 'thought', pt: 'achavam, pensavam' }, { alvo: 'the opposite', pt: 'o contrário' },
    ],
    perguntas: [
      { pergunta: 'What is one trip around the Sun?', resposta: 'One year. (Um ano.)' },
      { pergunta: 'Why is it night?', resposta: 'Because your side of the Earth looks away from the Sun. (Porque o seu lado da Terra está virado para longe do Sol.)' },
    ],
  },
  {
    id: 'roma', lingua: 'en', materia: 'História', nivel: 'Iniciante', titulo: 'Rome',
    ligacao: { rotulo: 'Mundo: mapa e momentos da história', href: '#/mundo' },
    paragrafos: [
      'Rome is a city in Italy. Today it is the capital of the country.',
      'More than two thousand years ago, Rome was the center of a very big empire. The empire had roads, cities and laws.',
      'The Romans spoke Latin. Portuguese, Spanish, French and Italian come from Latin. That is why many English words look like Portuguese words: "city" and "cidade" both come from the Latin word "civitas".',
    ],
    traducao: [
      'Roma é uma cidade da Itália. Hoje é a capital do país.',
      'Há mais de dois mil anos, Roma era o centro de um império muito grande. O império tinha estradas, cidades e leis.',
      'Os romanos falavam latim. Português, espanhol, francês e italiano vêm do latim. Por isso muitas palavras inglesas se parecem com palavras portuguesas: "city" e "cidade" vêm da palavra latina "civitas".',
    ],
    glossario: [
      { alvo: 'more than', pt: 'mais de' }, { alvo: 'thousand', pt: 'mil' }, { alvo: 'empire', pt: 'império' },
      { alvo: 'roads', pt: 'estradas' }, { alvo: 'laws', pt: 'leis' }, { alvo: 'spoke', pt: 'falavam' }, { alvo: 'look like', pt: 'se parecem com' },
    ],
    perguntas: [
      { pergunta: 'What language did the Romans speak?', resposta: 'Latin. (Latim.)' },
      { pergunta: 'Why do "city" and "cidade" look alike?', resposta: 'Both come from the Latin word "civitas". (As duas vêm de "civitas".)' },
    ],
  },
  {
    id: 'sono', lingua: 'en', materia: 'Psicologia', nivel: 'Iniciante', titulo: 'Sleep and memory',
    ligacao: { rotulo: 'Método: como estudar', href: '#/metodo' },
    paragrafos: [
      'When we sleep, the brain does not stop. It works on what we learned during the day.',
      'Many studies show that people remember more after a night of sleep. Sleep helps memory.',
      'So, if you study new words today, sleep well tonight. And review the words again tomorrow.',
    ],
    traducao: [
      'Quando dormimos, o cérebro não para. Ele trabalha no que aprendemos durante o dia.',
      'Muitos estudos mostram que as pessoas lembram mais depois de uma noite de sono. O sono ajuda a memória.',
      'Então, se você estudar palavras novas hoje, durma bem esta noite. E revise as palavras de novo amanhã.',
    ],
    glossario: [
      { alvo: 'sleep', pt: 'dormir; sono' }, { alvo: 'brain', pt: 'cérebro' }, { alvo: 'learned', pt: 'aprendemos' },
      { alvo: 'remember', pt: 'lembrar' }, { alvo: 'tonight', pt: 'esta noite' }, { alvo: 'review', pt: 'revisar' },
    ],
    perguntas: [
      { pergunta: 'Does the brain stop when we sleep?', resposta: 'No. It works on what we learned. (Não. Ele trabalha no que aprendemos.)' },
      { pergunta: 'What should you do tomorrow?', resposta: 'Review the words again. (Revisar as palavras de novo.)' },
    ],
  },
  {
    id: 'sokrat', lingua: 'ru', materia: 'Filosofia', nivel: 'Zero', titulo: 'Сокра́т',
    ligacao: { rotulo: 'Biblioteca de filosofia', href: '#/biblioteca' },
    paragrafos: [
      'Сокра́т — фило́соф.',
      'Он жил в Гре́ции, в Афи́нах.',
      'Он не писа́л книг. Он задава́л вопро́сы.',
    ],
    traducao: [
      'Sócrates é um filósofo.',
      'Ele viveu na Grécia, em Atenas.',
      'Ele não escrevia livros. Ele fazia perguntas.',
    ],
    glossario: [
      { alvo: 'фило́соф', pt: 'filósofo' }, { alvo: 'он', pt: 'ele' }, { alvo: 'жил', pt: 'viveu' }, { alvo: 'в', pt: 'em' },
      { alvo: 'не писа́л', pt: 'não escrevia' }, { alvo: 'книг', pt: 'livros (forma depois de "não")' }, { alvo: 'задава́л вопро́сы', pt: 'fazia perguntas' },
    ],
    perguntas: [
      { pergunta: 'Где жил Сокра́т? (Onde Sócrates viveu?)', resposta: 'В Афи́нах, в Гре́ции. (Em Atenas, na Grécia.)' },
      { pergunta: 'Что де́лал Сокра́т? (O que Sócrates fazia?)', resposta: 'Он задава́л вопро́сы. (Ele fazia perguntas.)' },
    ],
  },
  {
    id: 'zemlya', lingua: 'ru', materia: 'Ciências', nivel: 'Zero', titulo: 'Земля́ и Со́лнце',
    paragrafos: [
      'Земля́ — плане́та.',
      'Со́лнце — звезда́.',
      'Земля́ дви́жется вокру́г Со́лнца.',
    ],
    traducao: [
      'A Terra é um planeta.',
      'O Sol é uma estrela.',
      'A Terra se move em volta do Sol.',
    ],
    glossario: [
      { alvo: 'Земля́', pt: 'Terra' }, { alvo: 'плане́та', pt: 'planeta' }, { alvo: 'Со́лнце', pt: 'Sol (o primeiro Л não se pronuncia)' },
      { alvo: 'звезда́', pt: 'estrela' }, { alvo: 'дви́жется', pt: 'se move' }, { alvo: 'вокру́г', pt: 'em volta de' },
    ],
    perguntas: [
      { pergunta: 'Что тако́е Со́лнце? (O que é o Sol?)', resposta: 'Звезда́. (Uma estrela.)' },
    ],
  },
];

/** Um canal ou busca para assistir, por nível. As buscas abrem no YouTube. */
export type SugestaoVideo = { titulo: string; busca: string; porque: string };
export type DegrauVideo = { nivel: string; quando: string; dica: string; sugestoes: SugestaoVideo[] };

export const TRILHA_VIDEOS: Record<IdLingua, DegrauVideo[]> = {
  en: [
    {
      nivel: 'Zero', quando: 'Meses 1 a 3',
      dica: 'Vídeos que ensinam com imagens, gestos e fala bem lenta. Entender pouco no começo é normal. Assista com legenda em inglês, não em português.',
      sugestoes: [
        { titulo: 'Inglês para iniciantes absolutos com input compreensível', busca: 'comprehensible input English super beginner', porque: 'Professores que falam devagar e desenham o que dizem.' },
        { titulo: 'BBC Learning English', busca: 'BBC Learning English beginner', porque: 'Canal de ensino com séries curtas por nível.' },
        { titulo: 'Histórias infantis lidas em voz alta', busca: 'English story for kids read aloud', porque: 'Frases curtas, repetição e imagens.' },
      ],
    },
    {
      nivel: 'Iniciante', quando: 'Meses 4 a 6',
      dica: 'Escolha o que você entende entre 70% e 90%. Reassista os trechos difíceis e guarde 2 ou 3 frases por vídeo.',
      sugestoes: [
        { titulo: 'Notícias em inglês simplificado', busca: 'VOA Learning English', porque: 'Notícias lidas devagar, com vocabulário limitado.' },
        { titulo: '6 Minute English', busca: 'BBC 6 Minute English', porque: 'Conversas curtas sobre ciência e sociedade.' },
        { titulo: 'Inglês com input compreensível, nível iniciante', busca: 'comprehensible input English beginner', porque: 'O próximo degrau depois dos vídeos de zero.' },
      ],
    },
    {
      nivel: 'Intermediário', quando: 'A partir do mês 7',
      dica: 'Troque para o que você estudaria em português: filosofia, história e ciência em inglês. Vídeos educativos rendem mais que séries.',
      sugestoes: [
        { titulo: 'Filosofia em vídeos curtos', busca: 'Crash Course Philosophy', porque: 'Liga o inglês à área de filosofia do app.' },
        { titulo: 'História do mundo', busca: 'Crash Course World History', porque: 'Liga o inglês à área Mundo.' },
        { titulo: 'Palestras', busca: 'TED-Ed', porque: 'Aulas animadas de 5 minutos, com legenda em inglês.' },
      ],
    },
  ],
  ru: [
    {
      nivel: 'Zero', quando: 'Meses 1 e 2',
      dica: 'Por enquanto, foque nos sons e no alfabeto. Ouça para acostumar o ouvido; não precisa entender.',
      sugestoes: [
        { titulo: 'Alfabeto russo com áudio', busca: 'Russian alphabet pronunciation for beginners', porque: 'Ver e ouvir cada letra, junto com os cartões do alfabeto.' },
        { titulo: 'Russo para iniciantes absolutos com input compreensível', busca: 'comprehensible input Russian absolute beginner', porque: 'Professores que falam devagar e desenham o que dizem.' },
      ],
    },
    {
      nivel: 'Iniciante', quando: 'Meses 3 a 6',
      dica: 'Assista com legenda em russo. Pare a cada frase que você quase entendeu e guarde como cartão.',
      sugestoes: [
        { titulo: 'In Simple Russian', busca: 'In Simple Russian', porque: 'Indicado pelo guia de recursos do Refold para iniciantes.' },
        { titulo: 'Russian Progress', busca: 'Russian Progress', porque: 'Indicado pelo Refold; fala lenta e clara.' },
        { titulo: 'Inhale Russian', busca: 'Inhale Russian', porque: 'Indicado pelo Refold; histórias curtas para iniciantes.' },
      ],
    },
    {
      nivel: 'Intermediário', quando: 'Depois do mês 6',
      dica: 'Histórias e conversas sobre temas do dia a dia, ainda com legenda em russo.',
      sugestoes: [
        { titulo: 'Russian Storytime', busca: 'Russian Storytime', porque: 'Indicado pelo Refold; histórias narradas.' },
        { titulo: 'Native Russian', busca: 'Native Russian', porque: 'Indicado pelo Refold; temas do cotidiano.' },
      ],
    },
  ],
};

/** Frases "eu consigo", escritas com base na ideia dos níveis do Quadro Europeu (A1, A2, B1), em palavras simples. */
export type FraseConsigo = { nivel: 'A1' | 'A2' | 'B1'; habilidade: 'Ouvir' | 'Ler' | 'Falar' | 'Escrever'; texto: string };

export const CONSIGO: FraseConsigo[] = [
  { nivel: 'A1', habilidade: 'Ouvir', texto: 'Entendo palavras e frases bem simples sobre mim e minha família, se falarem devagar.' },
  { nivel: 'A1', habilidade: 'Ler', texto: 'Leio nomes, palavras conhecidas e frases curtas, como placas e avisos.' },
  { nivel: 'A1', habilidade: 'Falar', texto: 'Me apresento e faço perguntas simples, como "onde?" e "quanto custa?".' },
  { nivel: 'A1', habilidade: 'Escrever', texto: 'Escrevo frases curtas sobre mim: nome, de onde sou, o que estudo.' },
  { nivel: 'A1', habilidade: 'Ouvir', texto: 'Entendo números, preços e horários ditos devagar.' },
  { nivel: 'A2', habilidade: 'Ouvir', texto: 'Entendo o essencial de mensagens curtas e claras sobre assuntos do dia a dia.' },
  { nivel: 'A2', habilidade: 'Ler', texto: 'Leio textos curtos e simples, como uma mensagem pessoal ou um cardápio.' },
  { nivel: 'A2', habilidade: 'Falar', texto: 'Converso sobre rotina, estudos e gostos em frases simples.' },
  { nivel: 'A2', habilidade: 'Escrever', texto: 'Escrevo um bilhete ou uma mensagem curta contando o que fiz.' },
  { nivel: 'A2', habilidade: 'Ouvir', texto: 'Acompanho vídeos para iniciantes sem legenda em português.' },
  { nivel: 'B1', habilidade: 'Ouvir', texto: 'Entendo os pontos principais de vídeos sobre temas que conheço, em fala clara.' },
  { nivel: 'B1', habilidade: 'Ler', texto: 'Leio textos sobre assuntos do meu interesse e entendo a ideia central e os detalhes importantes.' },
  { nivel: 'B1', habilidade: 'Falar', texto: 'Conto uma experiência e explico minha opinião com razões, mesmo com erros.' },
  { nivel: 'B1', habilidade: 'Escrever', texto: 'Escrevo um texto simples e coerente sobre um tema que conheço.' },
  { nivel: 'B1', habilidade: 'Falar', texto: 'Mantenho uma conversa de 10 minutos sem voltar para o português.' },
];

export const TIPOS_INPUT = [
  { id: 'video', nome: 'Vídeo' },
  { id: 'podcast', nome: 'Podcast ou áudio' },
  { id: 'leitura', nome: 'Leitura' },
  { id: 'conversa', nome: 'Conversa' },
] as const;
export type TipoInput = (typeof TIPOS_INPUT)[number]['id'];

/** Situações para começar a conversa com a IA. */
export const SITUACOES_CONVERSA: Record<IdLingua, { titulo: string; abertura: string }[]> = {
  en: [
    { titulo: 'Me apresentar', abertura: 'Hi! My name is Murilo.' },
    { titulo: 'Falar do que eu estudo', abertura: 'I study philosophy.' },
    { titulo: 'Pedir comida', abertura: 'I want a coffee, please.' },
    { titulo: 'Me ajuda a dizer isto em inglês', abertura: 'Como eu digo "eu gosto de pensar sobre a vida" em inglês?' },
  ],
  ru: [
    { titulo: 'Me apresentar', abertura: 'Привет! Меня зовут Мурило.' },
    { titulo: 'Treinar o alfabeto', abertura: 'Quero treinar a leitura do alfabeto russo. Me dê uma palavra por vez para eu escrever como se lê.' },
    { titulo: 'Dizer de onde sou', abertura: 'Я из Бразилии.' },
    { titulo: 'Me ajuda a dizer isto em russo', abertura: 'Como eu digo "eu estudo filosofia" em russo?' },
  ],
};
