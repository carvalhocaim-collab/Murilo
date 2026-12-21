// Como estudar: habilidades que servem para todas as matérias. Banco fixo de questões.
// Escrito pelo Claude a partir da pesquisa sobre aprendizagem (Dunlosky e colegas, 2013;
// Roediger e Karpicke, 2006; Bjork) e de manuais de leitura e escrita. Ainda a revisar.
import type { Habilidade, Questao } from './tipos';

const q = (habilidade: string, n: number, enunciado: string, opcoes: string[], certa: number, explicacao: string): Questao => ({
  id: `${habilidade}-${n}`, habilidade, enunciado, tipo: 'escolha', opcoes, resposta: certa, explicacao,
});

const METODO = 'e-metodo';
const LER = 'e-ler';
const IDEIA = 'e-ideia';
const RESUMIR = 'e-resumir';
const ARGUMENTO = 'e-argumento';
const PARAGRAFO = 'e-paragrafo';

const T1 = 'Texto: “Durante décadas, acreditou-se que o cérebro adulto não produzia novos neurônios. Estudos a partir dos anos 1990 encontraram sinais de neurogênese no hipocampo de adultos, embora pesquisas recentes discutam o quanto ela acontece em humanos. O debate mostra como a ciência revê o que parecia certo.”';
const T2 = 'Texto: “As cidades brasileiras cresceram rápido no século XX. Sem planejamento, muitas famílias foram morar em áreas sem saneamento, longe do trabalho. Por isso, hoje, problemas de transporte, enchentes e saúde se concentram nas periferias.”';
const T3 = 'Texto: “Ler no celular não é, por si, pior do que ler no papel. O problema é que no celular lemos com notificações, pulando trechos e com pressa. Quem lê no papel tende a ler devagar e voltar ao que não entendeu. O suporte importa menos do que o jeito de ler.”';

export const ESTUDO: Habilidade[] = [
  {
    id: METODO,
    nome: 'Estudar do jeito que funciona',
    resumo: 'O que as pesquisas mostram que ajuda a lembrar, e o que só parece ajudar.',
    explica: [
      'Tentar lembrar sem olhar (prática de recuperação) fixa mais do que reler. Feche o livro e escreva o que lembra, ou responda cartões: o esforço de puxar da memória é o que fortalece.',
      'Espaçar ajuda: estudar um pouco hoje, de novo daqui a alguns dias e depois de uma semana rende mais do que tudo de uma vez na véspera.',
      'Intercalar assuntos (misturar tipos de exercício) é mais difícil na hora e melhor para a prova, porque obriga a reconhecer qual método usar.',
      'Reler e grifar dão sensação de que se sabe, mas pouco ajudam. Dormir bem consolida a memória. Celular por perto divide a atenção, mesmo sem tocar nele.',
    ],
    exemplo: 'Em vez de reler o capítulo três vezes, leia uma vez, feche, escreva cinco frases do que lembra e confira o que faltou. Repita em três dias.',
    banco: [
      q(METODO, 1, 'Qual destes jeitos de estudar mais ajuda a lembrar na prova?', ['Reler o texto várias vezes', 'Fechar o livro e tentar lembrar o que leu', 'Grifar as partes importantes'], 1, 'Tentar lembrar sem olhar (prática de recuperação) é uma das técnicas com mais evidência. Reler e grifar ajudam pouco.'),
      q(METODO, 2, 'Você tem 3 horas para estudar um assunto. O que rende mais?', ['3 horas seguidas na véspera', '1 hora em três dias diferentes', 'Tanto faz, o total é o mesmo'], 1, 'Espaçar o estudo no tempo faz lembrar mais, mesmo com o mesmo total de horas.'),
      q(METODO, 3, 'Por que reler dá a impressão de que você já sabe?', ['Porque o texto fica familiar, e familiar parece sabido', 'Porque reler é a melhor técnica', 'Porque a memória não muda com o tempo'], 0, 'Reconhecer o texto é mais fácil do que lembrar sem ele. A familiaridade engana.'),
      q(METODO, 4, 'Treinar exercícios misturados (de tipos diferentes) em vez de um tipo por vez:', ['Atrapalha, porque confunde', 'É mais difícil na hora e melhora o desempenho depois', 'Só serve para matemática'], 1, 'É a prática intercalada: obriga a escolher o método certo, como na prova.'),
      q(METODO, 5, 'O celular em cima da mesa, virado para baixo e no silencioso:', ['Não atrapalha, se você não mexer', 'Pode tirar um pouco da atenção mesmo assim', 'Ajuda a concentrar'], 1, 'Estudos sugerem que só ter o celular à vista já puxa parte da atenção. Melhor deixar em outro cômodo. O tamanho do efeito ainda é discutido.'),
      q(METODO, 6, 'Errar um cartão de revisão significa que:', ['Estudar não está funcionando', 'Você achou o ponto que precisa de mais treino', 'O cartão deve ser apagado'], 1, 'O erro mostra onde a memória falha. Revisar logo depois do erro é um dos momentos que mais ensinam.'),
      q(METODO, 7, 'Qual é a melhor hora para revisar algo que você aprendeu?', ['Logo depois de aprender, e nunca mais', 'Quando já estiver quase esquecendo', 'Só na véspera da prova'], 1, 'Revisar quando está quase esquecendo dá mais trabalho e fixa mais. É o que a revisão espaçada do app faz.'),
      q(METODO, 8, 'Explicar a matéria em voz alta, com suas palavras, como se ensinasse alguém:', ['Ajuda, porque mostra o que você não entendeu', 'Só serve para quem vai ser professor', 'Atrapalha a memória'], 0, 'Ao explicar, as lacunas aparecem. Perguntar “por quê?” e “como isso se liga ao que eu já sei?” também ajuda.'),
      q(METODO, 9, 'Sobre “estilos de aprendizagem” (visual, auditivo, cinestésico):', ['Estudar no seu estilo melhora muito o resultado', 'As pesquisas não encontraram esse efeito', 'Cada pessoa só aprende de um jeito'], 1, 'É um mito popular. As revisões de pesquisa (Pashler e colegas, 2008) não acharam ganho em ensinar no “estilo” de cada um.'),
      q(METODO, 10, 'Dormir depois de estudar:', ['Faz esquecer', 'Ajuda a consolidar o que foi aprendido', 'Não tem relação com memória'], 1, 'Durante o sono o cérebro reorganiza e fixa memórias. Virar a noite estudando costuma piorar o resultado.'),
    ],
  },
  {
    id: LER,
    nome: 'Ler um texto difícil',
    resumo: 'Antes, durante e depois da leitura: o que fazer para entender de verdade.',
    explica: [
      'Antes: olhe o título, os subtítulos, o autor e a data. Pergunte: o que este texto quer responder?',
      'Durante: leia por parágrafos. No fim de cada um, diga em uma frase o que ele disse. Palavra desconhecida: tente pelo contexto; se travar o sentido, procure.',
      'Depois: feche e escreva a ideia principal e duas ideias de apoio. Se não conseguir, volte só ao trecho que falhou.',
    ],
    exemplo: 'Num artigo de opinião, ache primeiro a tese (o que o autor defende). Depois, para cada parágrafo, anote: este parágrafo dá um motivo, um exemplo ou responde a uma objeção?',
    banco: [
      q(LER, 1, 'Antes de começar um texto difícil, o que mais ajuda?', ['Ler o mais rápido possível', 'Olhar título, subtítulos e perguntar o que o texto quer responder', 'Procurar todas as palavras no dicionário antes'], 1, 'Saber a pergunta do texto orienta a leitura. Isso se chama pré-leitura.'),
      q(LER, 2, 'Você achou uma palavra desconhecida. O primeiro passo é:', ['Parar e ir ao dicionário sempre', 'Tentar entender pelo contexto da frase', 'Pular o parágrafo'], 1, 'Pelo contexto você muitas vezes entende o bastante. Procure no dicionário se ela travar o sentido da frase.'),
      q(LER, 3, T2 + ' Qual a relação entre as frases?', ['Comparação', 'Causa e consequência', 'Oposição'], 1, '“Por isso” liga a causa (crescimento sem planejamento) às consequências (problemas na periferia).'),
      q(LER, 4, T3 + ' O que o autor defende?', ['Que o papel é sempre melhor', 'Que o jeito de ler importa mais do que o suporte', 'Que o celular deve ser proibido'], 1, 'A última frase resume a tese: “o suporte importa menos do que o jeito de ler”.'),
      q(LER, 5, 'Terminou de ler e não lembra do que se tratava. O que fazer?', ['Reler tudo do começo, rápido', 'Ler de novo por parágrafos, resumindo cada um em uma frase', 'Desistir do texto'], 1, 'Resumir cada parágrafo obriga a processar o sentido, em vez de só passar os olhos.'),
      q(LER, 6, T1 + ' A palavra “neurogênese”, pelo contexto, quer dizer:', ['Morte de neurônios', 'Produção de novos neurônios', 'Uma doença do cérebro'], 1, 'A frase anterior fala que o cérebro “não produzia novos neurônios”; o texto então mostra sinais de que produz.'),
      q(LER, 7, T1 + ' Qual frase tem mais cuidado com a certeza?', ['“Acreditou-se que o cérebro não produzia neurônios”', '“Pesquisas recentes discutem o quanto ela acontece em humanos”', '“Estudos encontraram sinais”'], 1, 'Ao dizer que pesquisas “discutem”, o texto mostra que a questão ainda está aberta.'),
      q(LER, 8, 'Num texto de opinião, a tese é:', ['O título', 'A ideia que o autor defende', 'O exemplo mais longo'], 1, 'A tese é a posição do autor; os argumentos e exemplos existem para sustentá-la.'),
    ],
  },
  {
    id: IDEIA,
    nome: 'Achar a ideia principal',
    resumo: 'Separar o que o texto diz de mais importante do que é exemplo ou detalhe.',
    explica: [
      'A ideia principal é aquela que as outras frases explicam, provam ou ilustram. Muitas vezes está na primeira ou na última frase do parágrafo.',
      'Teste: se você apagar a frase e o parágrafo perder o sentido, ela é a principal. Se só sumir um exemplo, era detalhe.',
      'Cuidado com alternativas verdadeiras mas pequenas demais (só um detalhe) ou grandes demais (dizem mais do que o texto diz).',
    ],
    exemplo: '“Abelhas são essenciais para a agricultura. Elas polinizam frutas como maçã e melão. Sem elas, a produção cairia.” Principal: abelhas são essenciais para a agricultura. O resto prova isso.',
    banco: [
      q(IDEIA, 1, T2 + ' Qual a ideia principal?', ['As cidades cresceram no século XX', 'O crescimento sem planejamento explica os problemas atuais das periferias', 'Há enchentes no Brasil'], 1, 'As outras frases servem para explicar por que os problemas se concentram nas periferias.'),
      q(IDEIA, 2, T1 + ' Qual a ideia principal?', ['O cérebro adulto produz muitos neurônios', 'A ciência revê o que parecia certo, como no caso da neurogênese', 'O hipocampo é a parte mais importante do cérebro'], 1, 'O caso da neurogênese é o exemplo; a última frase diz o que ele mostra.'),
      q(IDEIA, 3, 'Uma alternativa diz algo verdadeiro, mas que é só um exemplo do texto. Ela é:', ['A ideia principal', 'Um detalhe', 'A tese'], 1, 'Exemplos sustentam a ideia principal; não são ela.'),
      q(IDEIA, 4, 'Texto: “Beber água ajuda a concentração. Mesmo uma desidratação leve pode causar cansaço e dor de cabeça.” A segunda frase:', ['Contradiz a primeira', 'Apoia a primeira', 'Muda de assunto'], 1, 'Ela dá o motivo pelo qual a primeira afirmação faz sentido.'),
      q(IDEIA, 5, T3 + ' Qual alternativa diz MAIS do que o texto?', ['Ler no papel é sempre melhor para todos', 'No celular lemos com mais distrações', 'O jeito de ler importa'], 0, 'O texto diz que o papel “tende” a favorecer uma leitura mais lenta, não que é sempre melhor.'),
      q(IDEIA, 6, 'Onde a ideia principal costuma aparecer num parágrafo?', ['Sempre no meio', 'Muitas vezes na primeira ou na última frase', 'Nunca está escrita'], 1, 'É um ponto de partida, não uma regra: às vezes ela está implícita e você precisa formular.'),
      q(IDEIA, 7, 'Texto: “O Brasil tem a maior biodiversidade do mundo. Abriga cerca de 20% das espécies conhecidas. Mas perde vegetação nativa todo ano.” O texto contrasta:', ['Riqueza biológica e perda de vegetação', 'Brasil e outros países', 'Espécies antigas e novas'], 0, 'O “mas” marca o contraste entre a riqueza e a perda.'),
      q(IDEIA, 8, 'Para conferir se você achou a ideia principal, pergunte:', ['As outras frases explicam ou provam esta?', 'Esta é a frase mais longa?', 'Esta frase tem números?'], 0, 'A principal é a que as outras sustentam.'),
    ],
  },
  {
    id: RESUMIR,
    nome: 'Resumir',
    resumo: 'Dizer o essencial com suas palavras, sem opinião e sem copiar.',
    explica: [
      'Um resumo traz a ideia principal e os pontos que a sustentam, na ordem do texto, com suas palavras.',
      'Fica de fora: exemplos repetidos, detalhes, e a sua opinião. Resumo não é comentário.',
      'Um bom teste: alguém que não leu o texto entende do que ele trata lendo só o seu resumo?',
    ],
    exemplo: 'Resumo do texto sobre cidades: “Como as cidades brasileiras cresceram rápido e sem planejamento no século XX, os problemas urbanos de hoje se concentram nas periferias.”',
    banco: [
      q(RESUMIR, 1, T3 + ' Qual é o melhor resumo?', ['O celular é ruim e o papel é bom.', 'Mais do que o suporte, o jeito de ler (com ou sem distração) é o que pesa na leitura.', 'No celular temos notificações.'], 1, 'Traz a ideia principal e o motivo, sem exagerar e sem ficar num detalhe.'),
      q(RESUMIR, 2, 'O que NÃO deve entrar num resumo?', ['A ideia principal', 'A sua opinião sobre o texto', 'Os argumentos centrais'], 1, 'Resumo apresenta o texto; a opinião vai numa resenha ou num comentário.'),
      q(RESUMIR, 3, T1 + ' Qual é o melhor resumo?', ['Neurônios novos nascem no hipocampo.', 'A descoberta de sinais de novos neurônios em adultos, ainda debatida, mostra a ciência revendo uma certeza antiga.', 'Os cientistas erram muito.'], 1, 'Cobre o caso, a ressalva e o que ele mostra.'),
      q(RESUMIR, 4, 'Copiar frases do texto, uma depois da outra, é:', ['Um bom resumo', 'Uma colagem, não um resumo', 'O jeito mais fiel de resumir'], 1, 'Resumir é reescrever com suas palavras, o que obriga a entender.'),
      q(RESUMIR, 5, 'Um resumo deve seguir:', ['A ordem das ideias no texto', 'A ordem que você preferir', 'Do menos ao mais importante'], 0, 'Seguir a ordem do texto ajuda quem lê a reconhecer o original.'),
      q(RESUMIR, 6, 'Seu resumo ficou do tamanho do texto original. O que fazer?', ['Está ótimo', 'Cortar exemplos e detalhes, ficar com a ideia principal e o apoio', 'Acrescentar sua opinião'], 1, 'Um resumo costuma ter de um quarto a um terço do original, ou menos.'),
      q(RESUMIR, 7, 'Resumir depois de ler ajuda a memória porque:', ['Obriga a reorganizar o texto com suas palavras', 'Deixa o caderno bonito', 'Dispensa revisar depois'], 0, 'Reescrever com as próprias palavras é processar o sentido, o que fixa mais do que reler.'),
    ],
  },
  {
    id: ARGUMENTO,
    nome: 'Argumentar',
    resumo: 'Tese, motivos, provas e objeções: como montar e como avaliar um argumento.',
    explica: [
      'Um argumento tem uma tese (o que se defende), motivos (por que) e provas (dados, exemplos, autoridades confiáveis).',
      'Um bom argumento antecipa a objeção mais forte e responde a ela. Ignorar o outro lado enfraquece.',
      'Desconfie de atalhos: atacar a pessoa em vez da ideia, generalizar a partir de um caso, dizer que algo é certo porque “todo mundo faz”, ou dar só duas opções quando há mais.',
    ],
    exemplo: 'Tese: a escola deve ensinar educação financeira. Motivo: muitas famílias se endividam por falta de informação. Prova: dados de endividamento. Objeção: o currículo já está cheio. Resposta: dá para integrar em matemática.',
    banco: [
      q(ARGUMENTO, 1, '“Não dá para levar a sério a proposta dele sobre transporte: ele nem tem carro.” Qual o problema?', ['Ataca a pessoa, não a ideia', 'Usa dados demais', 'Nenhum, é um bom argumento'], 0, 'É o “ataque à pessoa” (ad hominem). A proposta deve ser julgada pelos motivos e provas dela.'),
      q(ARGUMENTO, 2, '“Meu avô fumou a vida toda e viveu 95 anos, então fumar não faz mal.” Qual o problema?', ['Generaliza a partir de um caso só', 'Usa uma autoridade', 'Ataca a pessoa'], 0, 'Um caso não derruba evidências de milhões de pessoas. É generalização apressada.'),
      q(ARGUMENTO, 3, 'Na frase “A cidade deve ter mais ciclovias, porque reduzem acidentes e poluição”, qual é a tese?', ['Reduzem acidentes', 'A cidade deve ter mais ciclovias', 'Poluição'], 1, 'A tese é o que se defende; “porque…” traz os motivos.'),
      q(ARGUMENTO, 4, 'O que mais fortalece um texto argumentativo?', ['Repetir a tese várias vezes', 'Responder à objeção mais forte', 'Usar palavras difíceis'], 1, 'Mostrar que considerou o outro lado e tem resposta torna a tese mais convincente.'),
      q(ARGUMENTO, 5, '“Ou você apoia essa lei, ou é contra o progresso.” Qual o problema?', ['Falso dilema: há mais posições possíveis', 'Excesso de dados', 'Nenhum'], 0, 'Apresenta só duas opções quando existem outras, como apoiar com mudanças.'),
      q(ARGUMENTO, 6, 'Qual destas é uma prova, e não só uma opinião?', ['“Acho que o ensino piorou”', '“Segundo o IBGE, a taxa de analfabetismo caiu de X para Y entre 2010 e 2022”', '“Todo mundo sabe que o ensino piorou”'], 1, 'Dado com fonte verificável é prova. As outras são opiniões ou apelo à maioria.'),
      q(ARGUMENTO, 7, '“Esse remédio caseiro funciona, milhões de pessoas usam.” Qual o problema?', ['Apelo à popularidade: muita gente usar não prova que funciona', 'Ataque à pessoa', 'Falso dilema'], 0, 'Para saber se funciona, é preciso teste comparado, não contagem de usuários.'),
      q(ARGUMENTO, 8, 'Num argumento, a objeção é:', ['A conclusão', 'A crítica mais forte que alguém faria à tese', 'Um exemplo a favor'], 1, 'Conhecer a objeção é parte de argumentar bem.'),
    ],
  },
  {
    id: PARAGRAFO,
    nome: 'Escrever um parágrafo',
    resumo: 'Tópico frasal, desenvolvimento e fecho, ligados por conectivos.',
    explica: [
      'Um parágrafo bom trata de uma ideia só. Começa com o tópico frasal (a frase que anuncia a ideia), desenvolve com motivo, exemplo ou dado, e fecha retomando ou ligando ao próximo.',
      'Conectivos mostram a relação entre as ideias: porque, pois (causa); portanto, assim (conclusão); mas, porém, no entanto (oposição); além disso (soma); por exemplo (exemplo).',
      'Releia em voz alta: frases longas demais, ideias soltas e repetições aparecem na hora.',
    ],
    exemplo: '“A leitura amplia o vocabulário. Isso acontece porque o leitor encontra palavras em contexto, o que facilita lembrar o sentido delas. Por isso, quem lê com frequência costuma escrever com mais precisão.”',
    banco: [
      q(PARAGRAFO, 1, 'Complete com o conectivo de oposição: “Estudei muito, ___ não fui bem na prova.”', ['portanto', 'porém', 'porque'], 1, '“Porém” marca oposição, como “mas” e “no entanto”.'),
      q(PARAGRAFO, 2, 'Complete com o conectivo de conclusão: “Choveu a semana toda; ___, a colheita atrasou.”', ['portanto', 'embora', 'além disso'], 0, '“Portanto” introduz a conclusão ou consequência.'),
      q(PARAGRAFO, 3, 'O tópico frasal de um parágrafo é:', ['A última frase', 'A frase que anuncia a ideia do parágrafo', 'O exemplo'], 1, 'Ele diz ao leitor do que o parágrafo vai tratar.'),
      q(PARAGRAFO, 4, 'Qual parágrafo está mais bem construído?', ['“Exercício faz bem. Meu primo joga bola. O Brasil ganhou cinco Copas.”', '“Exercício faz bem à memória. Ele aumenta o fluxo de sangue no cérebro, o que favorece o aprendizado. Por isso, uma caminhada antes de estudar pode ajudar.”', '“Exercício. Memória. Estudar.”'], 1, 'Uma ideia, um motivo, um fecho ligado por conectivo. O primeiro junta frases sem relação.'),
      q(PARAGRAFO, 5, 'Complete com conectivo de causa: “Faltei à aula ___ estava doente.”', ['porque', 'mas', 'portanto'], 0, '“Porque” introduz a causa.'),
      q(PARAGRAFO, 6, 'Complete com conectivo de concessão: “___ estivesse cansado, terminou o trabalho.”', ['Embora', 'Portanto', 'Porque'], 0, '“Embora” admite um fato contrário que não impede o outro. Pede o verbo no subjuntivo (estivesse).'),
      q(PARAGRAFO, 7, 'Um parágrafo deve tratar de:', ['Uma ideia central', 'Todas as ideias do texto', 'Nenhuma ideia, só exemplos'], 0, 'Quando muda a ideia, muda o parágrafo.'),
      q(PARAGRAFO, 8, 'Complete com conectivo de adição: “O projeto é barato; ___, é fácil de fazer.”', ['além disso', 'no entanto', 'embora'], 0, '“Além disso” soma um argumento a outro.'),
    ],
  },
];

export const QUESTOES_ESTUDO = ESTUDO.flatMap((h) => h.banco ?? []);
