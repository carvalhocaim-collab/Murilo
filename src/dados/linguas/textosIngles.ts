// Textos curtos de inglês, do mais fácil ao mais difícil, sobre o que as outras matérias do app ensinam.
// Cada parágrafo vem com a tradução ao lado, para as duas partes nunca se desencontrarem.
import type { Texto } from './conteudo';

type Par = [ingles: string, portugues: string];

const texto = (
  nivel: Texto['nivel'], id: string, materia: string, titulo: string, paragrafos: Par[], glossario: Par[], perguntas: Par[], aula?: string,
): Texto => ({
  id, lingua: 'en', materia, nivel, titulo,
  ...(aula ? { ligacao: { rotulo: 'Aula em português sobre este assunto', href: `#/aula/${aula}` } } : {}),
  paragrafos: paragrafos.map((p) => p[0]),
  traducao: paragrafos.map((p) => p[1]),
  glossario: glossario.map(([alvo, pt]) => ({ alvo, pt })),
  perguntas: perguntas.map(([pergunta, resposta]) => ({ pergunta, resposta })),
});

export const TEXTOS_INGLES: Texto[] = [
  // ---- Zero: presente, frases curtas, palavras muito comuns ----
  texto('Zero', 'my-day', 'Dia a dia', 'My day', [
    ['I wake up at six. I drink coffee and eat bread.', 'Eu acordo às seis. Bebo café e como pão.'],
    ['I go to work by bus. On the bus, I listen to music.', 'Vou para o trabalho de ônibus. No ônibus, ouço música.'],
    ['At night, I study for thirty minutes. I am tired, but I am happy.', 'À noite, estudo por trinta minutos. Estou cansado, mas estou feliz.'],
  ], [['wake up', 'acordar'], ['bread', 'pão'], ['work', 'trabalho'], ['by bus', 'de ônibus'], ['listen to', 'ouvir'], ['tired', 'cansado']], [
    ['What time does this person wake up?', 'At six. (Às seis.)'],
    ['When does this person study?', 'At night, for thirty minutes. (À noite, por trinta minutos.)'],
  ]),
  texto('Zero', 'brazil', 'Brasil', 'Brazil', [
    ['Brazil is a very big country in South America. The capital is Brasília.', 'O Brasil é um país muito grande na América do Sul. A capital é Brasília.'],
    ['People in Brazil speak Portuguese. Many Indigenous peoples also speak their own languages.', 'As pessoas no Brasil falam português. Muitos povos indígenas também falam suas próprias línguas.'],
    ['The Amazon is in the north. It is the largest tropical rainforest in the world.', 'A Amazônia fica no norte. É a maior floresta tropical do mundo.'],
  ], [['country', 'país'], ['speak', 'falar'], ['own', 'próprio'], ['north', 'norte'], ['largest', 'maior'], ['rainforest', 'floresta tropical úmida']], [
    ['What is the capital of Brazil?', 'Brasília.'],
    ['Where is the Amazon?', 'In the north. (No norte.)'],
  ]),
  texto('Zero', 'water', 'Ciências', 'Water', [
    ['Water has three forms. Ice is solid. Water in a glass is liquid. Vapor is a gas.', 'A água tem três formas. O gelo é sólido. A água no copo é líquida. O vapor é um gás.'],
    ['The Sun heats the sea. Some water goes up into the air. Then it comes down as rain.', 'O Sol aquece o mar. Um pouco da água sobe para o ar. Depois ela desce como chuva.'],
    ['This is the water cycle. It never stops.', 'Este é o ciclo da água. Ele nunca para.'],
  ], [['ice', 'gelo'], ['glass', 'copo; vidro'], ['heats', 'aquece'], ['sea', 'mar'], ['goes up', 'sobe'], ['rain', 'chuva'], ['never', 'nunca']], [
    ['What are the three forms of water?', 'Solid, liquid and gas. (Sólido, líquido e gás.)'],
    ['How does the water come down?', 'It comes down as rain. (Desce como chuva.)'],
  ]),
  texto('Zero', 'my-family', 'Dia a dia', 'A family photo', [
    ['This is a photo of my family. My mother is on the left. She is a nurse.', 'Esta é uma foto da minha família. Minha mãe está à esquerda. Ela é enfermeira.'],
    ['My brother is on the right. He is tall and he likes football.', 'Meu irmão está à direita. Ele é alto e gosta de futebol.'],
    ['The old man in the middle is my grandfather. He tells good stories.', 'O senhor no meio é meu avô. Ele conta boas histórias.'],
  ], [['on the left', 'à esquerda'], ['on the right', 'à direita'], ['nurse', 'enfermeira, enfermeiro'], ['tall', 'alto'], ['grandfather', 'avô'], ['tells', 'conta']], [
    ['What is the mother\'s job?', 'She is a nurse. (Ela é enfermeira.)'],
    ['Who tells good stories?', 'The grandfather. (O avô.)'],
  ]),
  texto('Zero', 'heart', 'Ciências', 'The heart', [
    ['Your heart is a muscle. It is in your chest.', 'Seu coração é um músculo. Ele fica no peito.'],
    ['It moves the blood around the body. The blood carries oxygen and food to every part.', 'Ele move o sangue pelo corpo. O sangue leva oxigênio e alimento a cada parte.'],
    ['When you run, your heart works faster. When you rest, it slows down.', 'Quando você corre, seu coração trabalha mais rápido. Quando você descansa, ele desacelera.'],
  ], [['heart', 'coração'], ['chest', 'peito'], ['blood', 'sangue'], ['carries', 'leva, carrega'], ['faster', 'mais rápido'], ['rest', 'descansar'], ['slows down', 'desacelera']], [
    ['What does the blood carry?', 'Oxygen and food. (Oxigênio e alimento.)'],
    ['What happens when you run?', 'The heart works faster. (O coração trabalha mais rápido.)'],
  ]),
  texto('Zero', 'at-the-market', 'Dia a dia', 'At the market', [
    ['Ana is at the market. She wants rice, beans and fruit.', 'Ana está no mercado. Ela quer arroz, feijão e frutas.'],
    ['"How much is this?" she asks. "It is five dollars," says the man.', '"Quanto custa isto?", ela pergunta. "São cinco dólares", diz o homem.'],
    ['Ana has ten dollars. She buys the fruit and gets five dollars back.', 'Ana tem dez dólares. Ela compra as frutas e recebe cinco dólares de volta.'],
  ], [['rice', 'arroz'], ['beans', 'feijão'], ['how much', 'quanto custa'], ['asks', 'pergunta'], ['buys', 'compra'], ['gets', 'recebe']], [
    ['How much is the fruit?', 'Five dollars. (Cinco dólares.)'],
    ['How much money does Ana have?', 'She has ten dollars. (Ela tem dez dólares.)'],
  ]),
  texto('Zero', 'questions', 'Filosofia', 'Good questions', [
    ['A child asks many questions. "Why is the sky blue? Where do we come from?"', 'Uma criança faz muitas perguntas. "Por que o céu é azul? De onde viemos?"'],
    ['Philosophers ask questions too. "What is true? What is fair?"', 'Os filósofos também fazem perguntas. "O que é verdadeiro? O que é justo?"'],
    ['Some questions have one answer. Other questions have many. Good questions help us think.', 'Algumas perguntas têm uma resposta. Outras têm muitas. Boas perguntas nos ajudam a pensar.'],
  ], [['child', 'criança'], ['sky', 'céu'], ['true', 'verdadeiro'], ['fair', 'justo'], ['answer', 'resposta'], ['think', 'pensar']], [
    ['Who asks many questions?', 'A child, and philosophers too. (Uma criança, e os filósofos também.)'],
    ['What do good questions do?', 'They help us think. (Ajudam a pensar.)'],
  ]),
  texto('Zero', 'phone', 'Psicologia', 'The phone on the table', [
    ['Leo wants to study. His phone is on the table. It makes a sound, and he looks at it.', 'Leo quer estudar. O celular dele está na mesa. Ele faz um som, e Leo olha para ele.'],
    ['Now Leo puts the phone in another room. He opens his book and sets a clock for twenty minutes.', 'Agora Leo põe o celular em outro cômodo. Ele abre o livro e marca vinte minutos no relógio.'],
    ['It is easier to study when the phone is far away.', 'É mais fácil estudar quando o celular está longe.'],
  ], [['phone', 'celular, telefone'], ['looks at', 'olha para'], ['puts', 'põe'], ['another', 'outro'], ['easier', 'mais fácil'], ['far away', 'longe']], [
    ['Where does Leo put the phone?', 'In another room. (Em outro cômodo.)'],
    ['How long does he study?', 'Twenty minutes. (Vinte minutos.)'],
  ]),

  // ---- Iniciante: passado simples, comparações, frases ligadas ----
  texto('Iniciante', 'galileo', 'Ciências', 'Galileo looks at the sky', [
    ['In 1609, Galileo built a telescope and looked at the night sky. In January 1610, he saw small points of light near Jupiter.', 'Em 1609, Galileu construiu um telescópio e olhou para o céu da noite. Em janeiro de 1610, viu pequenos pontos de luz perto de Júpiter.'],
    ['He watched them night after night. They moved around Jupiter. They were moons.', 'Ele os observou noite após noite. Eles se moviam em volta de Júpiter. Eram luas.'],
    ['This was important because it showed that not everything goes around the Earth.', 'Isso foi importante porque mostrou que nem tudo gira em volta da Terra.'],
  ], [['built', 'construiu'], ['saw', 'viu'], ['near', 'perto de'], ['watched', 'observou'], ['night after night', 'noite após noite'], ['moons', 'luas'], ['showed', 'mostrou']], [
    ['What did Galileo see near Jupiter?', 'Small points of light. They were moons. (Pontos de luz. Eram luas.)'],
    ['Why was this important?', 'It showed that not everything goes around the Earth. (Mostrou que nem tudo gira em volta da Terra.)'],
  ], 'galileu'),
  texto('Iniciante', 'palmares', 'História', 'Palmares', [
    ['In the 1600s, many enslaved people in Brazil escaped and built free communities. They were called quilombos.', 'Nos anos 1600, muitas pessoas escravizadas no Brasil fugiram e construíram comunidades livres. Elas se chamavam quilombos.'],
    ['The largest was Palmares, in the Northeast. Thousands of people lived there. They grew food and defended their villages.', 'O maior foi Palmares, no Nordeste. Milhares de pessoas viveram lá. Elas plantavam comida e defendiam suas aldeias.'],
    ['Zumbi was one of its leaders. He died on November 20, 1695. Today that date is a national holiday in Brazil.', 'Zumbi foi um de seus líderes. Ele morreu em 20 de novembro de 1695. Hoje essa data é feriado nacional no Brasil.'],
  ], [['enslaved', 'escravizado'], ['escaped', 'fugiram'], ['free', 'livre'], ['thousands', 'milhares'], ['grew', 'plantavam, cultivavam'], ['leaders', 'líderes'], ['holiday', 'feriado']], [
    ['What was a quilombo?', 'A free community built by people who escaped slavery. (Uma comunidade livre, feita por quem fugiu da escravidão.)'],
    ['Why is November 20 important?', 'Zumbi died on that day in 1695. (Zumbi morreu nesse dia, em 1695.)'],
  ]),
  texto('Iniciante', 'habits', 'Psicologia', 'How long does a habit take?', [
    ['Some people say that a new habit takes 21 days. A study from 2010 found a different answer.', 'Algumas pessoas dizem que um hábito novo leva 21 dias. Um estudo de 2010 achou uma resposta diferente.'],
    ['People chose a small action and repeated it every day. The typical time was 66 days, but some people needed 18 days and others needed much longer.', 'As pessoas escolheram uma ação pequena e a repetiram todo dia. O tempo típico foi de 66 dias, mas algumas precisaram de 18 e outras de muito mais.'],
    ['Missing one day did not ruin the habit. So, if you miss a day, just start again tomorrow.', 'Falhar um dia não estragou o hábito. Então, se você falhar um dia, é só recomeçar amanhã.'],
  ], [['habit', 'hábito'], ['takes', 'leva (tempo)'], ['found', 'achou, descobriu'], ['chose', 'escolheram'], ['every day', 'todo dia'], ['needed', 'precisaram'], ['ruin', 'estragar'], ['miss', 'faltar, perder']], [
    ['What was the typical time in the study?', '66 days. (66 dias.)'],
    ['What should you do if you miss a day?', 'Start again tomorrow. (Recomeçar amanhã.)'],
  ], 'baumeister'),
  texto('Iniciante', 'marie-curie', 'Ciências', 'Marie Curie', [
    ['Marie Curie was born in Warsaw, in Poland. Women could not go to university there, so she moved to Paris.', 'Marie Curie nasceu em Varsóvia, na Polônia. Mulheres não podiam ir à universidade lá, então ela se mudou para Paris.'],
    ['She studied strange rays that came from some materials. With her husband Pierre, she discovered two new elements: polonium and radium.', 'Ela estudou raios estranhos que saíam de alguns materiais. Com o marido, Pierre, descobriu dois elementos novos: o polônio e o rádio.'],
    ['She won the Nobel Prize twice: in physics in 1903 and in chemistry in 1911.', 'Ela ganhou o Prêmio Nobel duas vezes: em física, em 1903, e em química, em 1911.'],
  ], [['was born', 'nasceu'], ['could not', 'não podiam'], ['moved', 'mudou-se'], ['husband', 'marido'], ['discovered', 'descobriu'], ['won', 'ganhou'], ['twice', 'duas vezes']], [
    ['Why did she move to Paris?', 'Because women could not go to university in Warsaw. (Porque mulheres não podiam ir à universidade em Varsóvia.)'],
    ['How many Nobel Prizes did she win?', 'Two. (Dois.)'],
  ], 'curie'),
  texto('Iniciante', 'inflation', 'Economia', 'Why does bread cost more?', [
    ['Last year, one loaf of bread cost five dollars. This year, the same bread costs six. This is inflation: prices go up.', 'No ano passado, um pão custava cinco dólares. Este ano, o mesmo pão custa seis. Isso é inflação: os preços sobem.'],
    ['If your salary stays the same, you can buy less than before.', 'Se o seu salário continua igual, você pode comprar menos do que antes.'],
    ['In Brazil, prices went up very fast before 1994. Then the country got a new currency, the real.', 'No Brasil, os preços subiam muito rápido antes de 1994. Então o país ganhou uma moeda nova, o real.'],
  ], [['loaf', 'pão inteiro'], ['prices', 'preços'], ['go up', 'sobem'], ['salary', 'salário'], ['stays', 'fica, continua'], ['less', 'menos'], ['currency', 'moeda']], [
    ['What is inflation?', 'When prices go up. (Quando os preços sobem.)'],
    ['What happened in Brazil in 1994?', 'The country got a new currency, the real. (O país ganhou uma moeda nova, o real.)'],
  ], 'inflacao-plano-real'),
  texto('Iniciante', 'epictetus', 'Filosofia', 'What can you control?', [
    ['Epictetus was born a slave in the Roman Empire. Later he became free and taught philosophy.', 'Epicteto nasceu escravo no Império Romano. Depois ficou livre e ensinou filosofia.'],
    ['His main idea was simple. Some things depend on us, like our choices. Other things do not, like the weather or the opinions of other people.', 'Sua ideia principal era simples. Algumas coisas dependem de nós, como as nossas escolhas. Outras não, como o tempo ou a opinião dos outros.'],
    ['He told his students to work on the first group and to accept the second.', 'Ele dizia aos alunos para trabalhar no primeiro grupo e aceitar o segundo.'],
  ], [['slave', 'escravo'], ['became', 'tornou-se'], ['taught', 'ensinou'], ['main', 'principal'], ['choices', 'escolhas'], ['weather', 'tempo (clima)'], ['accept', 'aceitar']], [
    ['Give one example of something that depends on us.', 'Our choices. (As nossas escolhas.)'],
    ['Give one example of something that does not.', 'The weather, or the opinions of other people. (O tempo ou a opinião dos outros.)'],
  ], 'epicteto'),
  texto('Iniciante', 'vaccines', 'Ciências', 'How vaccines work', [
    ['Your body has a defense system. When a virus enters, the body learns to fight it. This can take some days.', 'Seu corpo tem um sistema de defesa. Quando um vírus entra, o corpo aprende a combatê-lo. Isso pode levar alguns dias.'],
    ['A vaccine shows the body a safe part or a weak form of the virus. The body learns before the real danger arrives.', 'Uma vacina mostra ao corpo uma parte segura ou uma forma fraca do vírus. O corpo aprende antes de o perigo de verdade chegar.'],
    ['Smallpox killed millions of people. Thanks to vaccines, the world was declared free of it in 1980.', 'A varíola matou milhões de pessoas. Graças às vacinas, o mundo foi declarado livre dela em 1980.'],
  ], [['enters', 'entra'], ['fight', 'combater, lutar'], ['safe', 'seguro'], ['weak', 'fraco'], ['danger', 'perigo'], ['smallpox', 'varíola'], ['killed', 'matou'], ['thanks to', 'graças a']], [
    ['What does a vaccine show the body?', 'A safe part or a weak form of the virus. (Uma parte segura ou uma forma fraca do vírus.)'],
    ['When was the world declared free of smallpox?', 'In 1980. (Em 1980.)'],
  ], 'vacinas-saude-publica'),
  texto('Iniciante', 'job-interview', 'Dia a dia', 'The interview', [
    ['Carla had her first job interview last Monday. She was nervous, so she practiced her answers at home.', 'Carla teve sua primeira entrevista de emprego na segunda passada. Ela estava nervosa, então treinou as respostas em casa.'],
    ['The manager asked, "Why do you want this job?" Carla said, "I like helping people, and I learn fast."', 'O gerente perguntou: "Por que você quer este emprego?" Carla disse: "Gosto de ajudar as pessoas e aprendo rápido."'],
    ['On Friday, her phone rang. She got the job.', 'Na sexta, o telefone dela tocou. Ela conseguiu o emprego.'],
  ], [['job', 'emprego'], ['interview', 'entrevista'], ['practiced', 'treinou'], ['manager', 'gerente'], ['helping', 'ajudar, ajudando'], ['rang', 'tocou'], ['got the job', 'conseguiu o emprego']], [
    ['Why did Carla practice at home?', 'Because she was nervous. (Porque estava nervosa.)'],
    ['What happened on Friday?', 'She got the job. (Ela conseguiu o emprego.)'],
  ]),
  texto('Iniciante', 'printing', 'História', 'The printing press', [
    ['Before the 1400s, most books in Europe were copied by hand. A book was slow to make and very expensive.', 'Antes dos anos 1400, a maioria dos livros na Europa era copiada à mão. Um livro demorava para ser feito e era muito caro.'],
    ['Around 1450, Johannes Gutenberg used movable metal letters to print books in Germany. Printing with movable type already existed in China and Korea.', 'Por volta de 1450, Johannes Gutenberg usou letras móveis de metal para imprimir livros na Alemanha. A impressão com tipos móveis já existia na China e na Coreia.'],
    ['Books became cheaper, and ideas traveled faster.', 'Os livros ficaram mais baratos, e as ideias viajaram mais rápido.'],
  ], [['by hand', 'à mão'], ['slow', 'lento'], ['expensive', 'caro'], ['movable', 'móvel'], ['print', 'imprimir'], ['already', 'já'], ['cheaper', 'mais barato']], [
    ['How were books made before?', 'They were copied by hand. (Eram copiados à mão.)'],
    ['Did movable type start in Germany?', 'No. It already existed in China and Korea. (Não. Já existia na China e na Coreia.)'],
  ]),
  texto('Iniciante', 'remembering', 'Psicologia', 'Close the book', [
    ['Two groups of students read the same text. The first group read it again. The second group closed it and tried to remember it.', 'Dois grupos de alunos leram o mesmo texto. O primeiro grupo leu de novo. O segundo fechou o texto e tentou lembrar.'],
    ['After five minutes, the first group did a little better. But after one week, the second group remembered more: 56% against 42%.', 'Depois de cinco minutos, o primeiro grupo foi um pouco melhor. Mas, depois de uma semana, o segundo lembrou mais: 56% contra 42%.'],
    ['Trying to remember is hard, and that is why it works.', 'Tentar lembrar é difícil, e é por isso que funciona.'],
  ], [['again', 'de novo'], ['closed', 'fechou'], ['tried', 'tentou'], ['a little better', 'um pouco melhor'], ['week', 'semana'], ['against', 'contra'], ['hard', 'difícil']], [
    ['Which group remembered more after one week?', 'The second group. (O segundo grupo.)'],
    ['What did the second group do?', 'They closed the text and tried to remember it. (Fecharam o texto e tentaram lembrar.)'],
  ], 'memoria'),

  // ---- Básico: frases mais longas, opiniões e conectivos ----
  texto('Básico', 'climate', 'Ciências', 'A warmer planet', [
    ['Some gases in the air, such as carbon dioxide, keep part of the heat near the surface of the Earth. Without this greenhouse effect, our planet would be too cold for us.', 'Alguns gases do ar, como o gás carbônico, mantêm parte do calor perto da superfície da Terra. Sem esse efeito estufa, nosso planeta seria frio demais para nós.'],
    ['The problem is that burning coal, oil and gas adds much more carbon dioxide to the air. As a result, the planet is getting warmer.', 'O problema é que queimar carvão, petróleo e gás põe muito mais gás carbônico no ar. Como resultado, o planeta está ficando mais quente.'],
    ['Scientists agree that human activity is the main cause. However, people still debate which solutions are best and who should pay for them.', 'Os cientistas concordam que a atividade humana é a causa principal. No entanto, ainda se debate quais soluções são melhores e quem deve pagar por elas.'],
  ], [['such as', 'como, por exemplo'], ['heat', 'calor'], ['greenhouse effect', 'efeito estufa'], ['burning', 'queimar, a queima'], ['coal', 'carvão'], ['as a result', 'como resultado'], ['however', 'no entanto'], ['agree', 'concordam']], [
    ['Why is the greenhouse effect not always bad?', 'Without it, the planet would be too cold. (Sem ele, o planeta seria frio demais.)'],
    ['What do people still debate?', 'Which solutions are best and who should pay. (Quais soluções são melhores e quem deve pagar.)'],
  ], 'mudanca-climatica'),
  texto('Básico', 'arendt', 'Política', 'Hannah Arendt and thinking', [
    ['Hannah Arendt was a Jewish thinker who escaped from Nazi Germany in 1933. Years later, she became an American citizen.', 'Hannah Arendt foi uma pensadora judia que fugiu da Alemanha nazista em 1933. Anos depois, tornou-se cidadã americana.'],
    ['In 1961, she watched the trial of Adolf Eichmann, who had organized the transport of Jews to the death camps. She expected a monster, but she saw a man who spoke in ready-made phrases.', 'Em 1961, ela assistiu ao julgamento de Adolf Eichmann, que tinha organizado o transporte de judeus para os campos de extermínio. Esperava um monstro, mas viu um homem que falava com frases prontas.'],
    ['She called this "the banality of evil". Some historians disagree with her view of Eichmann, but her question is still alive: what happens when people stop thinking?', 'Ela chamou isso de "banalidade do mal". Alguns historiadores discordam da visão dela sobre Eichmann, mas a pergunta continua viva: o que acontece quando as pessoas param de pensar?'],
  ], [['thinker', 'pensadora, pensador'], ['citizen', 'cidadã, cidadão'], ['trial', 'julgamento'], ['expected', 'esperava'], ['ready-made', 'pronto, já feito'], ['evil', 'mal'], ['disagree', 'discordam'], ['still', 'ainda']], [
    ['What did Arendt watch in 1961?', 'The trial of Adolf Eichmann. (O julgamento de Adolf Eichmann.)'],
    ['Does everybody agree with her?', 'No. Some historians disagree. (Não. Alguns historiadores discordam.)'],
  ], 'arendt'),
  texto('Básico', 'fast-and-slow', 'Psicologia', 'Fast and slow thinking', [
    ['A bat and a ball cost $1.10 together. The bat costs one dollar more than the ball. How much is the ball?', 'Um taco e uma bola custam juntos 1,10 dólar. O taco custa um dólar a mais que a bola. Quanto custa a bola?'],
    ['Many people quickly say ten cents, but that is wrong. If the ball cost ten cents, the bat would cost $1.10, and the total would be $1.20. The right answer is five cents.', 'Muita gente diz rápido dez centavos, mas está errado. Se a bola custasse dez centavos, o taco custaria 1,10, e o total seria 1,20. A resposta certa é cinco centavos.'],
    ['Daniel Kahneman used examples like this to describe two ways of thinking. One is fast and automatic. The other is slow and needs effort.', 'Daniel Kahneman usou exemplos assim para descrever dois jeitos de pensar. Um é rápido e automático. O outro é lento e exige esforço.'],
  ], [['bat', 'taco'], ['together', 'juntos'], ['quickly', 'rapidamente'], ['wrong', 'errado'], ['would', 'forma o "-ria": would cost = custaria'], ['ways', 'jeitos, maneiras'], ['effort', 'esforço']], [
    ['How much is the ball?', 'Five cents. (Cinco centavos.)'],
    ['Which way of thinking needs effort?', 'The slow one. (O lento.)'],
  ], 'kahneman'),
  texto('Básico', 'gig-work', 'Sociologia', 'Working for an app', [
    ['About two million people in Brazil worked through apps in 2025. Most of them drove cars or delivered food.', 'Cerca de dois milhões de pessoas no Brasil trabalharam por aplicativos em 2025. A maioria dirigia carros ou entregava comida.'],
    ['Some workers like it because they can choose their hours. Others point out that they work longer weeks and pay for the car, the fuel and the repairs.', 'Alguns trabalhadores gostam porque podem escolher seus horários. Outros lembram que trabalham mais horas por semana e pagam o carro, o combustível e os consertos.'],
    ['Are they independent workers or employees? In December 2026, the Brazilian Supreme Court still had not decided.', 'Eles são trabalhadores independentes ou empregados? Em dezembro de 2026, o Supremo Tribunal Federal ainda não tinha decidido.'],
  ], [['drove', 'dirigia'], ['delivered', 'entregava'], ['choose', 'escolher'], ['point out', 'apontam, lembram'], ['fuel', 'combustível'], ['repairs', 'consertos'], ['employees', 'empregados'], ['Supreme Court', 'Supremo Tribunal']], [
    ['Why do some workers like app jobs?', 'They can choose their hours. (Podem escolher os horários.)'],
    ['What do the workers pay for?', 'The car, the fuel and the repairs. (O carro, o combustível e os consertos.)'],
  ], 'mundo-do-trabalho'),
  texto('Básico', 'rights', 'Política', 'Rights for everyone', [
    ['On December 10, 1948, three years after the Second World War, the United Nations adopted the Universal Declaration of Human Rights.', 'Em 10 de dezembro de 1948, três anos depois da Segunda Guerra Mundial, as Nações Unidas adotaram a Declaração Universal dos Direitos Humanos.'],
    ['Its first article says that all human beings are born free and equal in dignity and rights.', 'Seu primeiro artigo diz que todos os seres humanos nascem livres e iguais em dignidade e direitos.'],
    ['A declaration does not change the world by itself. Even so, it gives people words to demand what is fair, and it has influenced many laws.', 'Uma declaração não muda o mundo sozinha. Mesmo assim, ela dá às pessoas palavras para exigir o que é justo, e influenciou muitas leis.'],
  ], [['rights', 'direitos'], ['adopted', 'adotaram'], ['human beings', 'seres humanos'], ['equal', 'iguais'], ['by itself', 'sozinha, por si só'], ['even so', 'mesmo assim'], ['demand', 'exigir']], [
    ['When was the Declaration adopted?', 'On December 10, 1948. (Em 10 de dezembro de 1948.)'],
    ['What does the first article say?', 'All human beings are born free and equal in dignity and rights. (Todos nascem livres e iguais em dignidade e direitos.)'],
  ], 'direitos-humanos'),
  texto('Básico', 'camus', 'Filosofia', 'Sisyphus and his rock', [
    ['In an old Greek story, the gods punish Sisyphus. He must push a heavy rock up a hill, but it always rolls down again. He has to do this forever.', 'Numa antiga história grega, os deuses castigam Sísifo. Ele precisa empurrar uma pedra pesada até o alto de um morro, mas ela sempre rola para baixo. Ele tem de fazer isso para sempre.'],
    ['Albert Camus thought that our lives can feel like this. We look for a meaning, and the world does not answer. He called this feeling the absurd.', 'Albert Camus achava que a nossa vida pode parecer assim. Procuramos um sentido, e o mundo não responde. Ele chamou esse sentimento de absurdo.'],
    ['However, Camus did not tell us to give up. Sisyphus knows his situation and still walks back to his rock. For Camus, we must imagine him happy.', 'No entanto, Camus não nos disse para desistir. Sísifo conhece a sua situação e mesmo assim volta para a pedra. Para Camus, é preciso imaginá-lo feliz.'],
  ], [['punish', 'castigam'], ['push', 'empurrar'], ['rock', 'pedra, rocha'], ['hill', 'morro'], ['forever', 'para sempre'], ['meaning', 'sentido'], ['give up', 'desistir'], ['must', 'deve, é preciso']], [
    ['What does Sisyphus have to do?', 'Push a rock up a hill forever. (Empurrar uma pedra morro acima para sempre.)'],
    ['Did Camus tell us to give up?', 'No, he did not. (Não.)'],
  ], 'camus'),
  texto('Básico', 'inequality', 'Sociologia', 'Who gets the biggest part?', [
    ['Imagine that all the income in Brazil is a cake cut into one hundred pieces. In 2025, the richest ten percent of the people got about forty pieces.', 'Imagine que toda a renda do Brasil é um bolo cortado em cem pedaços. Em 2025, os dez por cento mais ricos ficaram com cerca de quarenta pedaços.'],
    ['The poorest seventy percent together got about thirty-three.', 'Os setenta por cento mais pobres, juntos, ficaram com cerca de trinta e três.'],
    ['People disagree about the best way to change this. Some defend higher taxes on the rich, others defend faster growth, and many defend better public schools.', 'As pessoas discordam sobre o melhor jeito de mudar isso. Algumas defendem impostos maiores para os ricos, outras defendem um crescimento mais rápido, e muitas defendem escolas públicas melhores.'],
  ], [['income', 'renda'], ['pieces', 'pedaços'], ['richest', 'mais ricos'], ['poorest', 'mais pobres'], ['taxes', 'impostos'], ['growth', 'crescimento'], ['public schools', 'escolas públicas']], [
    ['How much did the richest ten percent get?', 'About forty pieces of one hundred. (Cerca de quarenta de cada cem pedaços.)'],
    ['Name one idea to change this.', 'Higher taxes on the rich, faster growth or better public schools. (Impostos maiores para os ricos, crescimento mais rápido ou escolas públicas melhores.)'],
  ], 'desigualdade'),
  texto('Básico', 'lelia', 'Sociologia', 'Lélia Gonzalez', [
    ['Lélia Gonzalez was born in Belo Horizonte in 1935 and moved to Rio de Janeiro as a child. She became a professor and an activist.', 'Lélia Gonzalez nasceu em Belo Horizonte em 1935 e se mudou para o Rio de Janeiro quando criança. Tornou-se professora e ativista.'],
    ['Many people used to say that there was no racism in Brazil because the population was mixed. She showed that this idea hid real inequality.', 'Muita gente costumava dizer que não havia racismo no Brasil porque a população era misturada. Ela mostrou que essa ideia escondia uma desigualdade real.'],
    ['She also noticed that African languages had changed the way Brazilians speak. She called this language "pretuguês".', 'Ela também notou que as línguas africanas tinham mudado o jeito de falar dos brasileiros. Chamou essa língua de "pretuguês".'],
  ], [['as a child', 'quando criança'], ['used to', 'costumava'], ['mixed', 'misturada'], ['hid', 'escondia'], ['inequality', 'desigualdade'], ['noticed', 'notou'], ['the way', 'o jeito']], [
    ['What idea did she criticize?', 'That there was no racism in Brazil because people were mixed. (Que não havia racismo no Brasil por causa da mistura.)'],
    ['What is "pretuguês"?', 'Her name for Brazilian Portuguese, changed by African languages. (O nome dela para o português do Brasil, mudado pelas línguas africanas.)'],
  ], 'lelia-gonzalez'),
];
