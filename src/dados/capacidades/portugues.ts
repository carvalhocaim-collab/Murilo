// Português, ortografia: habilidades com banco fixo de questões, pelo Acordo Ortográfico
// em vigor no Brasil desde 2009 (Volp da Academia Brasileira de Letras).
// Escrito pelo Claude, ainda a revisar. As opções são embaralhadas na hora de mostrar.
import type { Habilidade, Questao } from './tipos';

const q = (habilidade: string, n: number, enunciado: string, opcoes: string[], certa: number, explicacao: string): Questao => ({
  id: `${habilidade}-${n}`, habilidade, enunciado, tipo: 'escolha', opcoes, resposta: certa, explicacao,
});

const QUAL = 'Qual está escrita do jeito certo?';

const ACENTO = 'p-acentuacao';
const GRAFIA = 'p-grafia';
const PORQUE = 'p-porques';
const PARES = 'p-parecidas';
const CRASE = 'p-crase';

export const PORTUGUES: Habilidade[] = [
  {
    id: ACENTO,
    nome: 'Acentuação',
    resumo: 'Quando a palavra leva acento, e o que mudou com o Acordo de 2009.',
    explica: [
      'Toda palavra tem uma sílaba mais forte (tônica). Se ela é a última, a palavra é oxítona (ca-fé); se é a penúltima, paroxítona (me-sa); se é a antepenúltima, proparoxítona (lâm-pa-da).',
      'Proparoxítonas sempre levam acento: lâmpada, público, médico. Oxítonas levam acento quando terminam em a, e, o (com ou sem s) e em, ens: sofá, café, avô, também, parabéns.',
      'Paroxítonas terminadas em a, e, o, em, ens NÃO levam acento: mesa, item, itens, jovem. Levam quando terminam em l, r, x, n, ps, ã, ão, um, i, us e ditongo: fácil, caráter, tórax, hífen, órfão, lápis, vírus, história.',
      'Desde 2009 caíram alguns acentos: ideia, heroico, assembleia (ditongos éi e ói em paroxítonas), voo e enjoo, leem e veem, e o acento de para (verbo parar).',
    ],
    exemplo: '“Ideia” não tem mais acento (paroxítona com ditongo ei). “Herói” continua com acento (oxítona com ditongo ói).',
    banco: [
      q(ACENTO, 1, QUAL, ['ideia', 'idéia'], 0, 'Desde 2009, ditongo “ei” em paroxítona não leva acento: ideia, assembleia, plateia.'),
      q(ACENTO, 2, QUAL, ['voo', 'vôo'], 0, 'O acento de “oo” caiu em 2009: voo, enjoo, abençoo.'),
      q(ACENTO, 3, QUAL, ['lampada', 'lâmpada'], 1, 'Proparoxítona (LÂM-pa-da): toda proparoxítona leva acento.'),
      q(ACENTO, 4, QUAL, ['também', 'tambem'], 0, 'Oxítona terminada em “em” leva acento: também, ninguém, armazém.'),
      q(ACENTO, 5, QUAL, ['item', 'ítem'], 0, 'Paroxítona terminada em “em” não leva acento: item, itens, jovem.'),
      q(ACENTO, 6, QUAL, ['saúde', 'saude'], 0, 'O “u” tônico que forma hiato com a vogal antes (sa-ú-de) leva acento.'),
      q(ACENTO, 7, 'Complete: “Vou ___ o livro na mesa.”', ['por', 'pôr'], 1, '“Pôr” (verbo, colocar) tem acento para diferenciar de “por” (preposição).'),
      q(ACENTO, 8, 'Complete: “Eles ___ razão.”', ['tem', 'têm'], 1, 'No plural, “eles têm” leva acento. No singular, “ele tem”.'),
      q(ACENTO, 9, QUAL, ['heroico', 'heróico'], 0, 'Desde 2009, ditongo “oi” em paroxítona não leva acento: heroico, jiboia, paranoico. Mas “herói” (oxítona) continua com acento.'),
      q(ACENTO, 10, 'Complete: “O ônibus ___ no ponto.” (verbo parar)', ['pára', 'para'], 1, 'Desde 2009 o verbo “para” não leva mais acento.'),
      q(ACENTO, 11, QUAL, ['caráter', 'carater'], 0, 'Paroxítona terminada em “r” leva acento: caráter, açúcar, revólver.'),
      q(ACENTO, 12, QUAL, ['rúbrica', 'rubrica'], 1, 'A sílaba forte é “bri” (ru-BRI-ca), então é paroxítona terminada em “a”: sem acento.'),
      q(ACENTO, 13, QUAL, ['fácil', 'facil'], 0, 'Paroxítona terminada em “l” leva acento: fácil, útil, possível.'),
      q(ACENTO, 14, QUAL, ['eles leem', 'eles lêem'], 0, 'Desde 2009, “leem”, “veem”, “creem” e “deem” não levam acento.'),
      q(ACENTO, 15, QUAL, ['juiz', 'juíz'], 0, '“Juiz” é oxítona terminada em “z”: sem acento. Mas “juízes” e “juíza” levam, por causa do hiato com “i” tônico.'),
    ],
  },
  {
    id: GRAFIA,
    nome: 'Letras que confundem: s, ss, ç, z, x, ch, g, j',
    resumo: 'Palavras em que o som não diz a letra.',
    explica: [
      'Muitas letras têm o mesmo som: s, ss, ç, c e sc; s e z; x e ch; g e j. Aí a regra é pouca e a memória é muita. Por isso, quando errar, o erro vira cartão nas suas revisões.',
      'Algumas pistas ajudam: palavras da mesma família mantêm a letra (análise, analisar; paralisia, paralisar). Verbos terminados em “-izar” vêm de palavras sem “s” no fim (real, realizar); os em “-isar” vêm de palavras com “s” (pesquisa, pesquisar).',
      '“Viagem” com g é o substantivo (a viagem); “viajem” com j é o verbo (que eles viajem).',
    ],
    exemplo: '“Análise” tem s porque “analisar” tem s. “Realizar” tem z porque vem de “real”.',
    banco: [
      q(GRAFIA, 1, QUAL, ['exceção', 'excessão', 'esceção'], 0, '“Exceção” se escreve com xc e ç. Já “excesso” tem ss.'),
      q(GRAFIA, 2, QUAL, ['análize', 'análise'], 1, '“Análise”, com s, da família de “analisar”.'),
      q(GRAFIA, 3, QUAL, ['paralisar', 'paralizar'], 0, '“Paralisar” vem de “paralisia”, que já tem s.'),
      q(GRAFIA, 4, QUAL, ['mexer', 'mecher'], 0, '“Mexer” se escreve com x.'),
      q(GRAFIA, 5, QUAL, ['enxergar', 'enchergar'], 0, 'Depois de “en” no começo da palavra, quase sempre é x: enxergar, enxada, enxugar. Exceções: encher e as palavras que vêm de outras com ch, como encharcar (de charco).'),
      q(GRAFIA, 6, QUAL, ['pesquizar', 'pesquisar'], 1, '“Pesquisar” vem de “pesquisa”, com s.'),
      q(GRAFIA, 7, 'Complete: “Faça uma boa ___!”', ['viagem', 'viajem'], 0, 'Substantivo (a viagem) é com g.'),
      q(GRAFIA, 8, 'Complete: “Espero que eles ___ amanhã.”', ['viagem', 'viajem'], 1, 'Verbo (que eles viajem) é com j.'),
      q(GRAFIA, 9, QUAL, ['jeito', 'geito'], 0, '“Jeito” é com j, como “ajeitar”.'),
      q(GRAFIA, 10, QUAL, ['jengiva', 'gengiva'], 1, '“Gengiva” é com g nas duas sílabas.'),
      q(GRAFIA, 11, QUAL, ['previlégio', 'privilégio'], 1, '“Privilégio”: pri-vi, com i nas duas primeiras sílabas.'),
      q(GRAFIA, 12, QUAL, ['cabeleireiro', 'cabelereiro'], 0, '“Cabeleireiro” vem de “cabeleira”, por isso tem “lei”.'),
      q(GRAFIA, 13, QUAL, ['beneficiente', 'beneficente'], 1, '“Beneficente” não tem i depois do c, como “beneficência”.'),
      q(GRAFIA, 14, QUAL, ['xícara', 'chícara'], 0, '“Xícara” é com x.'),
      q(GRAFIA, 15, QUAL, ['ascensão', 'ascenção', 'acensão'], 0, '“Ascensão” tem sc e termina em “são”, da família de “ascender” (subir).'),
      q(GRAFIA, 16, QUAL, ['obsecado', 'obcecado'], 1, '“Obcecado” tem bc e c: ob-ce-ca-do.'),
      q(GRAFIA, 17, QUAL, ['beleza', 'belesa'], 0, 'Substantivos que vêm de adjetivos (belo → beleza; triste → tristeza) terminam em “eza”, com z.'),
      q(GRAFIA, 18, QUAL, ['empresa', 'empreza'], 0, '“Empresa” é com s.'),
    ],
  },
  {
    id: PORQUE,
    nome: 'Os quatro porquês',
    resumo: 'Por que, porque, por quê e porquê.',
    explica: [
      '“Por que” (separado, sem acento): em perguntas e quando dá para trocar por “por qual motivo”. Por que você saiu?',
      '“Porque” (junto, sem acento): na resposta, quando dá para trocar por “pois”. Saí porque estava cansado.',
      '“Por quê” (separado, com acento): no fim da frase, antes de ponto. Você saiu por quê?',
      '“Porquê” (junto, com acento): é substantivo, vem com artigo, e dá para trocar por “o motivo”. Não entendi o porquê da briga.',
    ],
    exemplo: 'Por que você chorou? Chorei porque doeu. Chorou por quê? Ninguém soube o porquê.',
    banco: [
      q(PORQUE, 1, 'Complete: “___ você não veio ontem?”', ['Porque', 'Por que', 'Porquê'], 1, 'Pergunta, no começo: “por que”, separado e sem acento.'),
      q(PORQUE, 2, 'Complete: “Não fui ___ estava doente.”', ['porque', 'por que', 'por quê'], 0, 'É resposta e dá para trocar por “pois”: “porque”, junto.'),
      q(PORQUE, 3, 'Complete: “Você está triste ___?”', ['porque', 'por que', 'por quê'], 2, 'No fim da frase, antes do ponto: “por quê”, separado e com acento.'),
      q(PORQUE, 4, 'Complete: “Ninguém entendeu o ___ da decisão.”', ['porque', 'porquê', 'por quê'], 1, 'Vem depois de “o” e significa “o motivo”: “porquê”, junto e com acento.'),
      q(PORQUE, 5, 'Complete: “Quero saber ___ ela mudou de ideia.”', ['porque', 'por que', 'porquê'], 1, 'Pergunta indireta, dá para trocar por “por qual motivo”: “por que”.'),
      q(PORQUE, 6, 'Complete: “Estudei muito, ___ a prova é amanhã.”', ['porque', 'por que', 'por quê'], 0, 'Explica, dá para trocar por “pois”: “porque”.'),
      q(PORQUE, 7, 'Complete: “Ele saiu sem dizer ___.”', ['porque', 'por que', 'por quê'], 2, 'No fim da frase: “por quê”.'),
      q(PORQUE, 8, 'Complete: “Os caminhos ___ passei eram escuros.”', ['porque', 'por que', 'porquê'], 1, 'Aqui significa “pelos quais”: “por que”, separado.'),
      q(PORQUE, 9, 'Complete: “Me explica os ___ dessa regra.”', ['porquês', 'por quês', 'porques'], 0, 'Substantivo no plural, com artigo: “os porquês”.'),
    ],
  },
  {
    id: PARES,
    nome: 'Palavras parecidas',
    resumo: 'Mas ou mais, mal ou mau, há ou a, onde ou aonde, a gente ou agente.',
    explica: [
      '“Mas” é oposição (= porém); “mais” é quantidade (o contrário de menos).',
      '“Mal” é o contrário de “bem”; “mau” é o contrário de “bom”. Dormi mal; ele é um mau aluno.',
      '“Há” indica tempo passado (= faz) ou existir; “a” indica tempo futuro ou distância. Cheguei há dez minutos; daqui a dez minutos; fica a dois quilômetros.',
      '“Onde” é lugar em que se está; “aonde” é lugar para onde se vai (aonde = a + onde). “A gente” (separado) é “nós”; “agente” (junto) é quem age, como agente de saúde.',
    ],
    exemplo: 'Queria ir, mas choveu. Quero mais café. Há dez anos moro aqui. Aonde você vai?',
    banco: [
      q(PARES, 1, 'Complete: “Queria ir à festa, ___ estava cansado.”', ['mas', 'mais'], 0, 'Oposição, = porém: “mas”.'),
      q(PARES, 2, 'Complete: “Quero ___ arroz, por favor.”', ['mas', 'mais'], 1, 'Quantidade: “mais”.'),
      q(PARES, 3, 'Complete: “Dormi ___ esta noite.”', ['mal', 'mau'], 0, 'Contrário de “bem” (dormi bem): “mal”.'),
      q(PARES, 4, 'Complete: “Ele não é um ___ sujeito.”', ['mal', 'mau'], 1, 'Contrário de “bom” (um bom sujeito): “mau”.'),
      q(PARES, 5, 'Complete: “Cheguei ___ dez minutos.”', ['há', 'a'], 0, 'Tempo passado, dá para trocar por “faz”: “há”.'),
      q(PARES, 6, 'Complete: “Daqui ___ dois dias eu volto.”', ['há', 'a'], 1, 'Tempo futuro: “a”.'),
      q(PARES, 7, 'Complete: “___ você vai com tanta pressa?”', ['Onde', 'Aonde'], 1, 'Movimento para um lugar (vai a algum lugar): “aonde”.'),
      q(PARES, 8, 'Complete: “___ você mora?”', ['Onde', 'Aonde'], 0, 'Lugar em que se está: “onde”.'),
      q(PARES, 9, 'Complete: “___ vai ao cinema hoje.” (= nós)', ['A gente', 'Agente'], 0, '“A gente”, separado, quer dizer “nós”.'),
      q(PARES, 10, 'Complete: “O ___ de saúde visitou a casa.”', ['a gente', 'agente'], 1, '“Agente”, junto, é quem age ou trabalha em algo.'),
      q(PARES, 11, 'Complete: “Estude, ___ vai se dar mal.”', ['senão', 'se não'], 0, '“Senão” = caso contrário.'),
      q(PARES, 12, 'Complete: “___ chover, a gente vai à praia.”', ['Senão', 'Se não'], 1, '“Se não” = caso não (se + não).'),
      q(PARES, 13, 'Complete: “Estou ___ de sair hoje.”', ['afim', 'a fim'], 1, '“A fim de” = com vontade de, com o objetivo de. Separado.'),
      q(PARES, 14, 'Complete: “Falamos ___ do projeto.” (= sobre)', ['acerca', 'há cerca', 'a cerca'], 0, '“Acerca de” = sobre. “Há cerca de” = faz aproximadamente. “A cerca” = a grade.'),
    ],
  },
  {
    id: CRASE,
    nome: 'Crase',
    resumo: 'Quando o “a” leva acento grave (à).',
    explica: [
      'Crase é a junção de dois “a”: a preposição “a” (de ir a algum lugar, entregar a alguém) com o artigo “a” (a escola, a professora). Vou a + a escola = vou à escola.',
      'Teste rápido: troque a palavra feminina por uma masculina. Se virar “ao”, tem crase. Vou à escola → vou ao colégio. Entreguei à professora → entreguei ao professor.',
      'Com lugares, use outro teste: se você “volta da”, vai “à” (vou à Bahia, volto da Bahia). Se “volta de”, vai “a” (vou a Curitiba, volto de Curitiba).',
      'Não tem crase antes de palavra masculina (a pé), antes de verbo (começou a chover) e antes de pronomes como “você” e “ela”. Nas horas, tem: às duas horas.',
    ],
    exemplo: 'Fui à feira (fui ao mercado). Fiz a prova (fiz o teste: sem preposição, sem crase).',
    banco: [
      q(CRASE, 1, 'Complete: “Vou ___ escola amanhã.”', ['a', 'à'], 1, 'Vou ao colégio → vou à escola.'),
      q(CRASE, 2, 'Complete: “Fiz ___ prova ontem.”', ['a', 'à'], 0, 'Fiz o teste: não há preposição, só o artigo. Sem crase.'),
      q(CRASE, 3, 'Complete: “Entreguei o livro ___ professora.”', ['a', 'à'], 1, 'Entreguei ao professor → à professora.'),
      q(CRASE, 4, 'Complete: “Começou ___ chover.”', ['a', 'à'], 0, 'Antes de verbo não há crase.'),
      q(CRASE, 5, 'Complete: “A reunião começa ___ duas horas.”', ['as', 'às'], 1, 'Nas horas exatas tem crase: às duas horas.'),
      q(CRASE, 6, 'Complete: “Fomos ___ pé.”', ['a', 'à'], 0, '“Pé” é masculino: sem crase.'),
      q(CRASE, 7, 'Complete: “Vou ___ Curitiba no fim do ano.”', ['a', 'à'], 0, 'Volto de Curitiba (não “da”): sem crase.'),
      q(CRASE, 8, 'Complete: “Vou ___ Bahia nas férias.”', ['a', 'à'], 1, 'Volto da Bahia: com crase.'),
      q(CRASE, 9, 'Complete: “Ele se referiu ___ você.”', ['a', 'à'], 0, 'Antes de “você” não há artigo, então não há crase.'),
      q(CRASE, 10, 'Complete: “Pedi um bife ___ milanesa.”', ['a', 'à'], 1, '“À milanesa” = à moda milanesa. Tem crase.'),
      q(CRASE, 11, 'Complete: “Daqui ___ pouco a gente sai.”', ['a', 'à'], 0, '“Pouco” é masculino e não leva artigo aqui: sem crase.'),
      q(CRASE, 12, 'Complete: “Fomos ___ praia no domingo.”', ['a', 'à'], 1, 'Fomos ao clube → à praia.'),
    ],
  },
];

export const QUESTOES_PORTUGUES = PORTUGUES.flatMap((h) => h.banco ?? []);
