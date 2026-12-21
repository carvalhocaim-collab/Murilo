// Português do ENEM: leitura, linguagem e gramática aplicada, como a prova de Linguagens cobra.
// Banco fixo de questões. Escrito pelo Claude, ainda a revisar.
import type { Habilidade, Questao } from './tipos';

const q = (habilidade: string, n: number, enunciado: string, opcoes: string[], certa: number, explicacao: string): Questao => ({
  id: `${habilidade}-${n}`, habilidade, enunciado, tipo: 'escolha', opcoes, resposta: certa, explicacao,
});

const INFER = 'pe-inferencia';
const GENERO = 'pe-generos';
const FUNCAO = 'pe-funcoes';
const FIGURA = 'pe-figuras';
const VARIACAO = 'pe-variacao';
const COESAO = 'pe-coesao';
const CONCORDA = 'pe-concordancia';
const LITERATURA = 'pe-literatura';

export const PORTUGUES_ENEM: Habilidade[] = [
  {
    id: INFER,
    nome: 'Interpretação e inferência',
    resumo: 'Entender o que o texto diz e o que ele dá a entender sem dizer.',
    explica: [
      'Compreender é saber o que está escrito. Inferir é tirar uma conclusão que o texto permite, mas não escreve.',
      'Uma boa inferência se apoia em pistas do texto. Se a alternativa exige informação de fora ou exagera, está errada.',
      'No ENEM, volte ao trecho citado e leia uma frase antes e uma depois.',
    ],
    exemplo: '“Entrou em casa, sacudiu o guarda-chuva e tirou os sapatos encharcados.” O texto não diz, mas permite inferir: estava chovendo.',
    banco: [
      q(INFER, 1, '“Quando abriu a geladeira, só achou uma garrafa d’água e meio limão.” Dá para inferir que:', ['A pessoa é vegetariana', 'Há pouca comida em casa', 'A geladeira está quebrada'], 1, 'As pistas (só água e meio limão) indicam pouca comida. As outras exigem informação que o texto não dá.'),
      q(INFER, 2, '“Ele olhou o relógio pela décima vez e bufou.” O personagem provavelmente está:', ['Impaciente', 'Feliz', 'Com sono'], 0, 'Olhar o relógio repetidamente e bufar indicam impaciência.'),
      q(INFER, 3, 'Uma alternativa diz algo que talvez seja verdade, mas o texto não sustenta. Ela:', ['Deve ser marcada', 'Extrapola o texto e deve ser descartada', 'É a inferência correta'], 1, 'A prova pede o que o texto permite concluir, não o que você sabe de fora.'),
      q(INFER, 4, 'Placa num restaurante: “Não nos responsabilizamos por objetos deixados nas mesas.” O que se pode inferir?', ['Já houve casos de objetos esquecidos ou levados', 'O restaurante é perigoso', 'É proibido deixar objetos'], 0, 'O aviso só existe porque o problema já aconteceu ou pode acontecer. Não diz que é proibido nem perigoso.'),
      q(INFER, 5, '“Ganhou o prêmio, mas não sorriu.” O “mas” indica que:', ['Era esperado que sorrisse', 'Ele nunca sorri', 'O prêmio era ruim'], 0, '“Mas” quebra uma expectativa: quem ganha prêmio costuma sorrir.'),
      q(INFER, 6, 'Uma charge mostra um homem cercado de telas, com a legenda “Nunca estivemos tão conectados”. A crítica provável é:', ['A tecnologia aproxima as pessoas', 'A conexão digital pode isolar as pessoas', 'Telas são caras'], 1, 'A ironia está no contraste entre a palavra “conectados” e a imagem de isolamento.'),
      q(INFER, 7, '“Este ano, pela primeira vez, a cidade não registrou enchentes.” Dá para inferir que:', ['Nos anos anteriores houve enchentes', 'Choveu pouco este ano', 'A prefeitura fez obras'], 0, '“Pela primeira vez” pressupõe que antes houve. As outras são hipóteses, não inferências.'),
    ],
  },
  {
    id: GENERO,
    nome: 'Gêneros textuais',
    resumo: 'Notícia, crônica, artigo de opinião, charge, receita: para que serve cada um.',
    explica: [
      'Gênero é o tipo de texto pela função social: notícia informa um fato recente; artigo de opinião defende uma tese; crônica comenta o cotidiano com tom pessoal; anúncio quer convencer a comprar ou aderir.',
      'Para identificar, pergunte: quem escreve, para quem, para quê, e onde o texto circula.',
      'O ENEM mistura gêneros (um poema em forma de receita, um anúncio em forma de notícia) e pergunta o efeito disso.',
    ],
    exemplo: 'Um texto curto, em 1ª pessoa, que parte de uma cena no ônibus para refletir sobre a pressa da vida na cidade, com leveza: é uma crônica.',
    banco: [
      q(GENERO, 1, 'Texto que relata um fato recente, de forma objetiva, respondendo o quê, quem, quando e onde:', ['Notícia', 'Crônica', 'Poema'], 0, 'É a estrutura típica da notícia (lide).'),
      q(GENERO, 2, 'Texto que defende uma posição sobre um tema polêmico, com argumentos, assinado pelo autor:', ['Artigo de opinião', 'Receita', 'Verbete'], 0, 'O artigo de opinião tem tese e argumentos.'),
      q(GENERO, 3, 'Texto curto, de tom pessoal e leve, que parte de um episódio do dia a dia para uma reflexão:', ['Crônica', 'Notícia', 'Relatório'], 0, 'A crônica nasce no jornal e mistura cotidiano e reflexão.'),
      q(GENERO, 4, 'Um poema escrito no formato de uma receita de bolo usa esse formato para:', ['Ensinar a fazer bolo', 'Criar um efeito expressivo, ao misturar gêneros', 'Errar a estrutura'], 1, 'É intergenericidade: a forma de um gênero a serviço de outra função.'),
      q(GENERO, 5, 'Desenho humorístico que critica um fato atual, geralmente da política:', ['Charge', 'Tirinha sem relação com fatos', 'Bula'], 0, 'A charge comenta um fato do momento; por isso envelhece rápido.'),
      q(GENERO, 6, 'Texto que explica o sentido de uma palavra, como num dicionário:', ['Verbete', 'Crônica', 'Editorial'], 0, 'O verbete define e às vezes dá exemplos e origem.'),
      q(GENERO, 7, 'Editorial é diferente de artigo de opinião porque:', ['Expressa a posição do próprio jornal, sem assinatura de autor', 'Não tem opinião', 'É sempre em verso'], 0, 'O editorial fala pela empresa jornalística.'),
    ],
  },
  {
    id: FUNCAO,
    nome: 'Funções da linguagem',
    resumo: 'Informar, emocionar, convencer, falar da própria língua: o foco de cada texto.',
    explica: [
      'Referencial: informa, foco no assunto (notícia, texto didático). Emotiva: foco em quem fala, nas emoções (diário, desabafo).',
      'Conativa ou apelativa: foco em quem recebe, quer convencer (propaganda, verbo no imperativo). Poética: foco na forma da mensagem (poema, slogan com rima).',
      'Metalinguística: a língua falando de si (dicionário, poema sobre fazer poema). Fática: testar o canal (“alô?”, “tá me ouvindo?”).',
    ],
    exemplo: '“Beba água. Seu corpo agradece.” Verbo no imperativo e foco em quem lê: função conativa (apelativa).',
    banco: [
      q(FUNCAO, 1, '“Compre já! Só hoje, 50% de desconto!” Função predominante:', ['Conativa (apelativa)', 'Referencial', 'Metalinguística'], 0, 'Quer convencer quem lê, com imperativo.'),
      q(FUNCAO, 2, 'Um poema que fala sobre a dificuldade de escrever um poema:', ['Metalinguística', 'Fática', 'Referencial'], 0, 'A linguagem tratando da própria linguagem.'),
      q(FUNCAO, 3, '“A taxa de desemprego caiu para 7% no trimestre, segundo o IBGE.” Função:', ['Referencial', 'Emotiva', 'Poética'], 0, 'Informação objetiva, foco no assunto.'),
      q(FUNCAO, 4, '“Ai, que saudade que me dá daquele tempo!” Função:', ['Emotiva', 'Conativa', 'Fática'], 0, 'Foco nos sentimentos de quem fala.'),
      q(FUNCAO, 5, '“Alô? Alô? Está me ouvindo?” Função:', ['Fática', 'Poética', 'Referencial'], 0, 'Testa se o canal de comunicação funciona.'),
      q(FUNCAO, 6, 'Verbete de dicionário que explica o que é “substantivo”:', ['Metalinguística', 'Emotiva', 'Conativa'], 0, 'Usa a língua para explicar a própria língua.'),
      q(FUNCAO, 7, 'Num slogan com rima e ritmo, como “Vem pra rua, a cidade é sua”, além do apelo há destaque da função:', ['Poética', 'Fática', 'Referencial'], 0, 'O trabalho com som e forma é a função poética.'),
    ],
  },
  {
    id: FIGURA,
    nome: 'Figuras de linguagem',
    resumo: 'Metáfora, ironia, hipérbole, metonímia: dizer de um jeito que muda o sentido.',
    explica: [
      'Metáfora: comparação sem “como” (“meu coração é um balão”). Comparação: com “como”, “feito”, “tal qual”.',
      'Hipérbole: exagero (“chorei rios”). Eufemismo: suavizar (“partiu” por “morreu”). Ironia: dizer o contrário do que se pensa, pelo contexto.',
      'Metonímia: trocar uma palavra por outra ligada a ela (“li Machado” = a obra de Machado; “bebeu um copo” = o líquido). Personificação: dar ação humana a coisas (“o vento sussurrava”).',
    ],
    exemplo: '“Que belo dia para uma prova!”, dito sob um temporal, por alguém que odeia provas: ironia.',
    banco: [
      q(FIGURA, 1, '“Já te disse um milhão de vezes!”', ['Hipérbole', 'Eufemismo', 'Metonímia'], 0, 'Exagero intencional.'),
      q(FIGURA, 2, '“Ela é uma flor.”', ['Metáfora', 'Comparação', 'Ironia'], 0, 'Comparação sem conectivo: metáfora.'),
      q(FIGURA, 3, '“Ele lutou feito um leão.”', ['Comparação', 'Metáfora', 'Hipérbole'], 0, 'Tem o conectivo “feito”: é comparação.'),
      q(FIGURA, 4, '“Adoro ficar três horas no trânsito.” (dito com raiva)', ['Ironia', 'Eufemismo', 'Personificação'], 0, 'Diz o contrário do que pensa.'),
      q(FIGURA, 5, '“Gosto muito de ler Clarice Lispector.”', ['Metonímia (autor pela obra)', 'Hipérbole', 'Metáfora'], 0, 'Lê-se a obra, não a pessoa.'),
      q(FIGURA, 6, '“Ele nos deixou ontem.” (para dizer que morreu)', ['Eufemismo', 'Ironia', 'Hipérbole'], 0, 'Suaviza um fato duro.'),
      q(FIGURA, 7, '“A cidade acordou cansada.”', ['Personificação (prosopopeia)', 'Comparação', 'Metonímia'], 0, 'Dá ação e estado humanos à cidade.'),
      q(FIGURA, 8, '“O Brasil inteiro parou para ver o jogo.”', ['Metonímia/hipérbole: “o Brasil” pelos brasileiros, com exagero', 'Eufemismo', 'Comparação'], 0, 'O país pelo povo, e “inteiro” exagera.'),
    ],
  },
  {
    id: VARIACAO,
    nome: 'Variação linguística',
    resumo: 'Por que a língua muda de região, grupo, época e situação, e por que isso não é “erro”.',
    explica: [
      'A língua varia pela região (“mandioca”, “aipim”, “macaxeira”), pelo grupo social, pela época e pela situação (formal ou informal).',
      'A norma-padrão é a variedade usada em textos formais, e você deve dominá-la na redação. Mas outras variedades têm regras próprias e não são “erradas”.',
      'Julgar alguém pelo jeito de falar é preconceito linguístico. O ENEM cobra muito essa ideia (Marcos Bagno, por exemplo).',
    ],
    exemplo: '“Nós vai” não segue a norma-padrão, mas segue uma regra de outra variedade: marcar o plural só uma vez. Na redação, use “nós vamos”.',
    banco: [
      q(VARIACAO, 1, '“Mandioca”, “aipim” e “macaxeira” nomeiam a mesma raiz. É um caso de variação:', ['Regional (geográfica)', 'Histórica', 'De erro'], 0, 'O nome muda conforme a região do país.'),
      q(VARIACAO, 2, '“Vossa mercê” virou “vosmecê”, depois “você” e hoje “cê”. É variação:', ['Histórica', 'Regional', 'Social'], 0, 'Mudança ao longo do tempo.'),
      q(VARIACAO, 3, 'Rir do sotaque de alguém de outra região é:', ['Preconceito linguístico', 'Correção gramatical', 'Variação histórica'], 0, 'Não há sotaque “certo”. Julgar a pessoa pela fala é preconceito.'),
      q(VARIACAO, 4, 'Numa conversa no WhatsApp com amigos, escrever “vc” e “tb” é:', ['Adequado à situação informal', 'Sempre errado', 'Exigido na redação do ENEM'], 0, 'A adequação depende da situação. Na redação, não.'),
      q(VARIACAO, 5, 'Gírias de um grupo de jovens são exemplo de variação:', ['Social (de grupo)', 'Histórica', 'Regional'], 0, 'Ligada a um grupo social ou de idade.'),
      q(VARIACAO, 6, 'Na redação do ENEM, você deve usar:', ['A norma-padrão', 'A variedade da sua região', 'Gírias, para parecer natural'], 0, 'A competência 1 avalia o domínio da norma-padrão.'),
      q(VARIACAO, 7, 'A frase “a gente vamos” mostra que quem fala:', ['Segue regras de uma variedade diferente da padrão', 'Não sabe falar português', 'Está usando a norma-padrão'], 0, 'Toda variedade tem lógica. Em texto formal, use “a gente vai” ou “nós vamos”.'),
    ],
  },
  {
    id: COESAO,
    nome: 'Coesão: retomar sem repetir',
    resumo: 'Pronomes, sinônimos e conectivos que costuram o texto.',
    explica: [
      'Coesão é a ligação entre as partes do texto. Para não repetir uma palavra, retome com pronome (“ele”, “isso”, “o qual”), sinônimo ou expressão (“o presidente” → “o chefe do Executivo”).',
      'Confira a quem cada pronome se refere: se houver dúvida, o texto fica ambíguo.',
      '“Este/esta/isto” aponta para o que vem a seguir ou está perto; “esse/essa/isso” retoma o que já foi dito.',
    ],
    exemplo: '“Machado de Assis nasceu no Rio. O escritor fundou a Academia Brasileira de Letras.” “O escritor” retoma Machado sem repetir o nome.',
    banco: [
      q(COESAO, 1, '“Comprei um livro e um caderno. Ele custou caro.” O problema é:', ['Ambiguidade: “ele” pode ser o livro ou o caderno', 'Falta de conectivo', 'Nenhum'], 0, 'Melhor: “O livro custou caro.”'),
      q(COESAO, 2, '“A vacina foi aprovada. ___ deve chegar aos postos em março.” Melhor retomada:', ['O imunizante', 'A vacina foi aprovada', 'Isto'], 0, 'Sinônimo retoma sem repetir.'),
      q(COESAO, 3, '“O desmatamento cresceu. ___ preocupa os cientistas.” Melhor palavra:', ['Isso', 'Isto', 'Aquilo'], 0, '“Isso” retoma o que já foi dito.'),
      q(COESAO, 4, '“Quero dizer apenas ___: estude todo dia.” Melhor palavra:', ['isto', 'isso', 'aquilo'], 0, '“Isto” anuncia o que vem a seguir.'),
      q(COESAO, 5, 'Em “Os alunos chegaram cedo, mas eles não tinham a chave”, “eles” retoma:', ['Os alunos', 'A chave', 'Cedo'], 0, 'O pronome se refere ao sujeito da oração anterior.'),
      q(COESAO, 6, '“A cidade cresceu. A cidade não planejou. A cidade sofre.” Como melhorar?', ['Retomar com pronomes e conectivos', 'Repetir mais vezes', 'Tirar os pontos'], 0, 'Ex.: “A cidade cresceu sem planejar e, por isso, hoje sofre.”'),
      q(COESAO, 7, '“O livro ___ te falei esgotou.” Melhor opção:', ['de que', 'que', 'onde'], 0, 'Quem fala, fala DE algo: “o livro de que te falei”.'),
    ],
  },
  {
    id: CONCORDA,
    nome: 'Concordância e regência do dia a dia',
    resumo: 'Os casos que mais aparecem em textos formais e na redação.',
    explica: [
      'O verbo concorda com o sujeito, mesmo quando ele vem depois: “Faltam três dias”, “Chegaram as encomendas”.',
      '“Haver” no sentido de existir não vai ao plural: “Havia muitas pessoas”. “Fazer” indicando tempo também não: “Faz dois anos”.',
      'Regência: “assistir ao filme” (ver), “preferir isto a aquilo” (sem “do que”), “obedecer às regras”.',
    ],
    exemplo: '“Haviam muitos problemas” está fora da norma-padrão. Correto: “Havia muitos problemas.”',
    banco: [
      q(CONCORDA, 1, 'Qual segue a norma-padrão?', ['Havia muitos alunos na sala.', 'Haviam muitos alunos na sala.'], 0, '“Haver” = existir é impessoal, fica no singular.'),
      q(CONCORDA, 2, 'Qual segue a norma-padrão?', ['Faltam dois dias para a prova.', 'Falta dois dias para a prova.'], 0, 'O sujeito é “dois dias”: o verbo vai ao plural.'),
      q(CONCORDA, 3, 'Qual segue a norma-padrão?', ['Faz três anos que moro aqui.', 'Fazem três anos que moro aqui.'], 0, '“Fazer” indicando tempo é impessoal.'),
      q(CONCORDA, 4, 'Qual segue a norma-padrão?', ['Prefiro estudar de manhã a estudar à noite.', 'Prefiro mais estudar de manhã do que à noite.'], 0, 'Prefere-se algo A outra coisa, sem “mais” e sem “do que”.'),
      q(CONCORDA, 5, 'Qual segue a norma-padrão?', ['Assisti ao jogo ontem.', 'Assisti o jogo ontem.'], 0, '“Assistir” no sentido de ver pede “a”.'),
      q(CONCORDA, 6, 'Qual segue a norma-padrão?', ['Chegaram as cartas que você mandou.', 'Chegou as cartas que você mandou.'], 0, 'Sujeito depois do verbo também concorda: “as cartas chegaram”.'),
      q(CONCORDA, 7, 'Qual segue a norma-padrão?', ['É proibido entrada de animais.', 'É proibida a entrada de animais.'], 1, 'Com artigo (“a entrada”), concorda: “proibida”. Sem artigo: “É proibido entrada”.'),
    ],
  },
  {
    id: LITERATURA,
    nome: 'Literatura brasileira: os movimentos',
    resumo: 'Do Romantismo ao Modernismo, o que reconhecer num trecho de prova.',
    explica: [
      'Romantismo (séc. XIX): emoção, idealização do amor e da pátria, o indígena como herói (José de Alencar, Gonçalves Dias, Castro Alves).',
      'Realismo (fim do XIX): crítica social, ironia, olhar sobre a hipocrisia da elite (Machado de Assis em Memórias póstumas de Brás Cubas e Dom Casmurro).',
      'Modernismo (a partir de 1922): ruptura com a forma, verso livre, linguagem coloquial, valorização do Brasil real (Oswald e Mário de Andrade, Drummond, Graciliano Ramos, Clarice Lispector).',
    ],
    exemplo: '“Minha terra tem palmeiras / Onde canta o sabiá” (Gonçalves Dias): saudade e exaltação da pátria, típico do Romantismo.',
    banco: [
      q(LITERATURA, 1, '“Minha terra tem palmeiras, / Onde canta o Sabiá” (Gonçalves Dias) é do:', ['Romantismo', 'Modernismo', 'Realismo'], 0, 'Exaltação da pátria e saudade: Romantismo.'),
      q(LITERATURA, 2, 'Narrador defunto que conta a vida com ironia e critica a elite do Rio do século XIX:', ['Memórias póstumas de Brás Cubas, de Machado de Assis (Realismo)', 'Iracema, de José de Alencar', 'Macunaíma, de Mário de Andrade'], 0, 'Brás Cubas inaugura o Realismo no Brasil (1881).'),
      q(LITERATURA, 3, 'A Semana de Arte Moderna de 1922, em São Paulo, marca o início do:', ['Modernismo', 'Romantismo', 'Arcadismo'], 0, 'Ruptura com as formas tradicionais.'),
      q(LITERATURA, 4, 'Vidas secas, de Graciliano Ramos, retrata:', ['A seca e a miséria de uma família de retirantes no sertão', 'Um amor idealizado na corte', 'A vida de um indígena herói'], 0, 'É do Modernismo da geração de 30, o romance regionalista com crítica social.'),
      q(LITERATURA, 5, 'Verso livre, sem rima obrigatória, e linguagem do dia a dia são marcas do:', ['Modernismo', 'Parnasianismo', 'Romantismo'], 0, 'O Parnasianismo, ao contrário, prezava rima e métrica rigorosas.'),
      q(LITERATURA, 6, '“Navio negreiro”, poema que denuncia a escravidão, é de:', ['Castro Alves', 'Carlos Drummond de Andrade', 'Clarice Lispector'], 0, 'Castro Alves, o “poeta dos escravos”, da última geração romântica.'),
      q(LITERATURA, 7, 'Romance de Clarice Lispector em que Macabéa, nordestina no Rio, é narrada por Rodrigo S.M.:', ['A hora da estrela', 'Dom Casmurro', 'O cortiço'], 0, 'A hora da estrela (1977), com forte reflexão sobre o próprio ato de narrar.'),
    ],
  },
];

export const QUESTOES_PORTUGUES_ENEM = PORTUGUES_ENEM.flatMap((h) => h.banco ?? []);
