// Aulas explicadas de matemática: uma para cada degrau. Cada aula tem uma situação para tentar antes,
// a ideia com um esquema, um exemplo resolvido passo a passo, uma conta feita junto (com dica em cada
// passo) e os erros mais comuns. O treino vem do gerador da habilidade.
// Escrito pelo Claude, ainda a revisar. O campo "conta" serve para o teste automático conferir a resposta.

export type Esquema = { legenda: string } & (
  | { tipo: 'grade'; linhas: number; colunas: { n: number; rotulo: string }[]; rotuloLinhas: string }
  | { tipo: 'linhas'; linhas: { conta: string; nota: string }[] }
  | { tipo: 'fracoes'; barras: { n: number; d: number; rotulo: string }[] }
  | { tipo: 'reta'; de: number; ate: number; pontos: { v: number; rotulo: string }[] }
  | { tipo: 'cem'; p: number }
  | { tipo: 'tabela'; cabeca: string[]; linhas: string[][] }
  | { tipo: 'barras'; valores: { rotulo: string; v: number }[]; linha?: { v: number; rotulo: string } }
  | { tipo: 'pizza'; fatias: { pct: number; rotulo: string }[] }
  | { tipo: 'retangulo'; base: string; altura: string; dentro: string; diagonal?: string }
  | { tipo: 'triangulo'; base: string; altura: string; lado: string }
  | { tipo: 'caixa'; comprimento: string; largura: string; altura: string }
  | { tipo: 'arvore'; raiz: string; galhos: string[]; folhas: string[] }
  | { tipo: 'funcao'; a: number; b: number; c: number; xMax: number; yMax: number; eixoX: string; eixoY: string; pontos: { x: number; rotulo: string }[] }
);

export type PassoGuiado = { pergunta: string; conta: string; resposta: number; dica: string; porque: string };

export type AulaMatematica = {
  habilidade: string;
  situacao: { texto: string; conta: string; resposta: number; comentario: string };
  ideia: string[];
  esquema: Esquema;
  resolvido: { problema: string; passos: { faz: string; porque: string }[] };
  guiado: { problema: string; passos: PassoGuiado[] };
  erros: { errado: string; certo: string; porque: string }[];
  resumo: string;
};

export const AULAS_MATEMATICA: AulaMatematica[] = [
  {
    habilidade: 'm-operacoes',
    situacao: {
      texto: 'Você compra 4 cadernos de R$ 23 cada. Quanto paga, em reais? Tente do seu jeito, até de cabeça.',
      conta: '4*23', resposta: 92,
      comentario: 'São R$ 92. Se você somou 23 quatro vezes, está certo: multiplicar é um atalho para somar parcelas iguais.',
    },
    ideia: [
      'Contas grandes ficam fáceis quando você as quebra em pedaços fáceis. O 23 é 20 + 3. Então 4 × 23 é 4 × 20 mais 4 × 3.',
      'Isso funciona porque cada caderno custa “20 e mais 3”. Quatro cadernos custam quatro vezes o 20 e quatro vezes o 3. Nenhum real fica de fora.',
      'A divisão é o caminho de volta. Dividir 92 por 4 é perguntar: que número, vezes 4, dá 92? Por isso toda divisão pode ser conferida com uma multiplicação.',
    ],
    esquema: { tipo: 'grade', linhas: 4, colunas: [{ n: 20, rotulo: '4 × 20 = 80' }, { n: 3, rotulo: '12' }], rotuloLinhas: '4', legenda: 'Quatro fileiras de 23 quadradinhos: 80 de um lado e 12 do outro. Juntos, 92.' },
    resolvido: {
      problema: 'Uma escola tem 6 turmas com 34 alunos cada. Os alunos vão a um passeio em ônibus de 51 lugares. Quantos ônibus são necessários?',
      passos: [
        { faz: '6 × 34 = 6 × 30 + 6 × 4', porque: 'Primeiro é preciso saber o total de alunos. Quebro o 34 em 30 + 4.' },
        { faz: '180 + 24 = 204 alunos', porque: 'Junto os dois pedaços.' },
        { faz: '204 ÷ 51 = 4', porque: 'Agora pergunto quantas vezes 51 cabe em 204. Testo: 51 × 4 = 204.' },
        { faz: 'Resposta: 4 ônibus', porque: 'A divisão deu exata. Se sobrasse gente, seria preciso mais um ônibus.' },
      ],
    },
    guiado: {
      problema: 'Um mercado recebeu 8 caixas com 47 latas cada. Vendeu 150 latas. Quantas sobraram?',
      passos: [
        { pergunta: 'Quebre o 47. Quanto é 8 × 40?', conta: '8*40', resposta: 320, dica: '8 × 4 = 32. Depois ponha o zero.', porque: '8 × 40 = 320.' },
        { pergunta: 'E 8 × 7?', conta: '8*7', resposta: 56, dica: '8 × 7 é 8 × 5 mais 8 × 2.', porque: '40 + 16 = 56.' },
        { pergunta: 'Quantas latas chegaram ao todo?', conta: '320+56', resposta: 376, dica: 'Some os dois pedaços.', porque: '320 + 56 = 376 latas.' },
        { pergunta: 'E quantas sobraram depois da venda?', conta: '376-150', resposta: 226, dica: 'Tire as 150 vendidas.', porque: '376 − 150 = 226 latas.' },
      ],
    },
    erros: [
      { errado: '8 × 47 = 8 × 40 + 7', certo: '8 × 47 = 8 × 40 + 8 × 7', porque: 'O 8 multiplica os dois pedaços, não só o primeiro.' },
      { errado: '205 ÷ 51 dá 4, então bastam 4 ônibus', certo: 'São 5 ônibus', porque: 'Sobrou 1 aluno, e ele também precisa ir. Olhe sempre o que a sobra significa na história.' },
    ],
    resumo: 'Quebre o número grande em pedaços fáceis, multiplique cada um e some. Confira a divisão multiplicando de volta.',
  },
  {
    habilidade: 'm-ordem',
    situacao: {
      texto: 'Você compra um suco de R$ 6 e 3 salgados de R$ 4 cada. Quanto gasta, em reais?',
      conta: '6+3*4', resposta: 18,
      comentario: 'São R$ 18: 6 do suco mais 12 dos salgados. Ninguém soma 6 + 3 primeiro, porque não faz sentido juntar o preço do suco com a quantidade de salgados.',
    },
    ideia: [
      'A compra se escreve 6 + 3 × 4. A regra “multiplicação antes da soma” existe para que todos leiam essa conta do mesmo jeito: 3 × 4 forma um bloco só, o preço dos salgados.',
      'Quando você quer que a soma venha antes, usa parênteses. (6 + 3) × 4 é outra história: 4 pessoas comprando, cada uma, algo de 6 e algo de 3.',
      'Números negativos marcam o lado oposto do zero: dívida, temperatura abaixo de zero, andar no subsolo. Tirar uma dívida deixa você mais rico, por isso 5 − (−3) = 5 + 3 = 8.',
    ],
    esquema: { tipo: 'linhas', legenda: 'A ordem: parênteses; depois potências e raízes; depois × e ÷; por último + e −.', linhas: [
      { conta: '20 − 2 × (3 + 4)', nota: 'primeiro os parênteses' },
      { conta: '20 − 2 × 7', nota: 'depois a multiplicação' },
      { conta: '20 − 14', nota: 'por último a subtração' },
      { conta: '6', nota: 'pronto' },
    ] },
    resolvido: {
      problema: 'Quanto é 15 − 4 × 5 + (−3)?',
      passos: [
        { faz: '4 × 5 = 20', porque: 'A multiplicação vem antes da soma e da subtração.' },
        { faz: '15 − 20 + (−3)', porque: 'Reescrevo a linha inteira, trocando só o que resolvi. Assim nada se perde.' },
        { faz: '15 − 20 = −5', porque: 'Tenho 15 e devo 20: falta 5. Soma e subtração vão da esquerda para a direita.' },
        { faz: '−5 + (−3) = −8', porque: 'Juntar duas dívidas dá uma dívida maior.' },
      ],
    },
    guiado: {
      problema: 'Quanto é 3 × (10 − 4) − (−2)?',
      passos: [
        { pergunta: 'Comece pelos parênteses: 10 − 4.', conta: '10-4', resposta: 6, dica: 'É só a conta de dentro.', porque: '10 − 4 = 6. A linha vira 3 × 6 − (−2).' },
        { pergunta: 'Agora a multiplicação: 3 × 6.', conta: '3*6', resposta: 18, dica: 'Três vezes seis.', porque: '3 × 6 = 18. A linha vira 18 − (−2).' },
        { pergunta: 'E 18 − (−2)?', conta: '18-(-2)', resposta: 20, dica: 'Tirar uma dívida de 2 é o mesmo que ganhar 2.', porque: '18 + 2 = 20.' },
      ],
    },
    erros: [
      { errado: '6 + 3 × 4 = 9 × 4 = 36', certo: '6 + 12 = 18', porque: 'Sem parênteses, a multiplicação forma um bloco e vem antes.' },
      { errado: '−5 − 3 = 8, porque “menos com menos dá mais”', certo: '−5 − 3 = −8', porque: 'A regra dos sinais vale para multiplicar e dividir. Aqui você devia 5 e passou a dever mais 3.' },
    ],
    resumo: 'Parênteses, potências e raízes, × e ÷, + e −. Reescreva a linha inteira a cada passo.',
  },
  {
    habilidade: 'm-potencias',
    situacao: {
      texto: 'Uma mensagem é enviada a 3 pessoas. Cada uma repassa para outras 3, e cada uma dessas, para mais 3. Quantas pessoas recebem nessa última rodada?',
      conta: '3*3*3', resposta: 27,
      comentario: 'São 27: 3 na primeira rodada, 9 na segunda, 27 na terceira. A quantidade multiplica a cada rodada, não soma.',
    },
    ideia: [
      'Potência é uma multiplicação repetida. 3 × 3 × 3 se escreve 3³: o 3 de baixo é o número que se repete, o de cima diz quantas vezes ele aparece.',
      'Um número ao quadrado tem esse nome porque forma um quadrado de verdade: 5² são 5 fileiras de 5, ou 25 quadradinhos. A raiz quadrada faz a pergunta inversa: se o quadrado tem 25 quadradinhos, qual é o lado? √25 = 5.',
      'Potências de 10 contam zeros: 10⁴ = 10.000. É por isso que a ciência escreve 300.000.000 como 3 × 10⁸.',
    ],
    esquema: { tipo: 'grade', linhas: 5, colunas: [{ n: 5, rotulo: '5² = 25' }], rotuloLinhas: '5', legenda: 'Um quadrado de lado 5 tem 25 quadradinhos. Logo 5² = 25 e √25 = 5.' },
    resolvido: {
      problema: 'Uma bactéria se divide em duas a cada hora. Começando com 1, quantas haverá em 6 horas?',
      passos: [
        { faz: '2 × 2 × 2 × 2 × 2 × 2 = 2⁶', porque: 'A cada hora o total dobra. Em 6 horas, dobra 6 vezes.' },
        { faz: '2 × 2 × 2 = 8', porque: 'Faço em dois blocos de três, para não me perder.' },
        { faz: '8 × 8 = 64', porque: 'Junto os dois blocos: 2³ × 2³ = 2⁶.' },
        { faz: 'Resposta: 64 bactérias', porque: 'Conferindo: 2, 4, 8, 16, 32, 64. São seis números, um por hora.' },
      ],
    },
    guiado: {
      problema: 'Um piso quadrado tem 144 lajotas iguais. Você vai trocar só a primeira e a última fileira. Quantas lajotas precisa comprar?',
      passos: [
        { pergunta: 'Quantas lajotas tem cada fileira? (o número que, vezes ele mesmo, dá 144)', conta: 'Math.sqrt(144)', resposta: 12, dica: '10 × 10 = 100 e 13 × 13 = 169. Fica entre 10 e 13.', porque: '12 × 12 = 144, então √144 = 12.' },
        { pergunta: 'E quantas há nas duas fileiras juntas?', conta: '2*12', resposta: 24, dica: 'São duas fileiras iguais.', porque: '2 × 12 = 24 lajotas.' },
      ],
    },
    erros: [
      { errado: '2⁵ = 2 × 5 = 10', certo: '2⁵ = 2 × 2 × 2 × 2 × 2 = 32', porque: 'O número de cima diz quantas vezes a base aparece, não por quanto multiplicar.' },
      { errado: '√16 = 8, porque é a metade', certo: '√16 = 4', porque: 'Raiz não é metade. A pergunta é qual número vezes ele mesmo dá 16.' },
    ],
    resumo: 'Potência repete a multiplicação. A raiz quadrada procura o lado do quadrado.',
  },
  {
    habilidade: 'm-fracoes',
    situacao: {
      texto: 'Você leu 3/4 de um livro de 80 páginas. Quantas páginas leu?',
      conta: '80/4*3', resposta: 60,
      comentario: 'São 60 páginas. Um quarto de 80 é 20, e você leu três desses quartos.',
    },
    ideia: [
      'Uma fração são duas instruções. O número de baixo manda dividir em partes iguais; o de cima diz quantas partes pegar. 3/4 quer dizer: divida em 4 e pegue 3.',
      'O mesmo pedaço pode ter nomes diferentes. Metade de uma barra é 1/2, e também 2/4 ou 4/8: mais fatias, porém menores. Multiplicar em cima e embaixo pelo mesmo número não muda o tamanho.',
      'Para somar, as fatias precisam ser do mesmo tamanho. 1/2 + 1/4 só dá para juntar depois de trocar 1/2 por 2/4. Aí são 2 quartos mais 1 quarto: 3/4.',
    ],
    esquema: { tipo: 'fracoes', barras: [{ n: 1, d: 2, rotulo: '1/2' }, { n: 2, d: 4, rotulo: '2/4' }, { n: 3, d: 4, rotulo: '3/4' }], legenda: '1/2 e 2/4 ocupam o mesmo espaço. Com mais um quarto, chega a 3/4.' },
    resolvido: {
      problema: 'Numa receita vai 1/2 xícara de leite e 1/3 de xícara de óleo. Quanto líquido é, ao todo?',
      passos: [
        { faz: 'Procurar um número que 2 e 3 dividam: 6', porque: 'Metades e terços têm tamanhos diferentes. Preciso cortar tudo em fatias iguais.' },
        { faz: '1/2 = 3/6', porque: 'Multiplico em cima e embaixo por 3.' },
        { faz: '1/3 = 2/6', porque: 'Multiplico em cima e embaixo por 2.' },
        { faz: '3/6 + 2/6 = 5/6', porque: 'Agora as fatias são iguais: 3 sextos mais 2 sextos são 5 sextos. O de baixo não soma.' },
      ],
    },
    guiado: {
      problema: 'Um salário é de R$ 1.800. Dois terços vão para as contas. Quanto sobra?',
      passos: [
        { pergunta: 'Quanto é um terço de 1.800?', conta: '1800/3', resposta: 600, dica: 'Divida em 3 partes iguais. 18 ÷ 3 = 6.', porque: '1.800 ÷ 3 = 600.' },
        { pergunta: 'E dois terços?', conta: '600*2', resposta: 1200, dica: 'São duas dessas partes.', porque: '2 × 600 = 1.200 para as contas.' },
        { pergunta: 'Quanto sobra?', conta: '1800-1200', resposta: 600, dica: 'Tire as contas do salário.', porque: 'Sobram 600, que é justamente o terço que faltava.' },
      ],
    },
    erros: [
      { errado: '1/2 + 1/3 = 2/5', certo: '3/6 + 2/6 = 5/6', porque: '2/5 é menos que a metade. Não pode ser: você começou com metade e ainda somou algo.' },
      { errado: '1/8 é maior que 1/4, porque 8 é maior que 4', certo: '1/4 é maior', porque: 'Cortar em mais fatias deixa cada fatia menor.' },
    ],
    resumo: 'Embaixo: em quantas partes dividir. Em cima: quantas pegar. Para somar, deixe as fatias do mesmo tamanho.',
  },
  {
    habilidade: 'm-decimais',
    situacao: {
      texto: 'Você paga uma compra de R$ 13,75 com uma nota de R$ 20. Quanto recebe de troco, em reais?',
      conta: '20-13.75', resposta: 6.25,
      comentario: 'São R$ 6,25. Muita gente completa: de 13,75 até 14 faltam 0,25; de 14 até 20 faltam 6.',
    },
    ideia: [
      'A vírgula separa os inteiros dos pedaços. Depois dela vêm os décimos (1 dividido por 10) e os centésimos (1 dividido por 100). No dinheiro, 0,75 são 75 centésimos de real: 75 centavos.',
      'Por isso 0,5 é maior que 0,35. Complete as casas: 0,50 contra 0,35, como 50 centavos contra 35.',
      'Para somar ou subtrair, alinhe as vírgulas. Para multiplicar, faça a conta sem vírgula e devolva as casas no fim.',
    ],
    esquema: { tipo: 'reta', de: 0, ate: 1, pontos: [{ v: 0.05, rotulo: '0,05' }, { v: 0.35, rotulo: '0,35' }, { v: 0.5, rotulo: '0,5' }], legenda: 'Na reta, 0,5 fica à direita de 0,35: é maior, mesmo com menos algarismos.' },
    resolvido: {
      problema: 'O quilo do feijão custa R$ 8,40. Quanto custam 2,5 kg?',
      passos: [
        { faz: '84 × 25 = 2.100', porque: 'Tiro as vírgulas (8,4 e 2,5) e multiplico números inteiros.' },
        { faz: 'Uma casa em 8,4 e uma casa em 2,5: duas casas', porque: 'Conto quantas casas eu tirei, para devolver no resultado.' },
        { faz: '2.100 → 21,00', porque: 'Ando duas casas da direita para a esquerda.' },
        { faz: 'Resposta: R$ 21,00', porque: 'Faz sentido: 2 kg custariam 16,80, e meio quilo, 4,20. Somando, 21.' },
      ],
    },
    guiado: {
      problema: 'Um carro faz 12,5 km com um litro. Quantos litros gasta em 100 km?',
      passos: [
        { pergunta: 'A conta é 100 ÷ 12,5. Multiplique os dois por 10 para sumir com a vírgula. Quanto fica o 12,5?', conta: '12.5*10', resposta: 125, dica: 'A vírgula anda uma casa para a direita.', porque: '12,5 × 10 = 125. O 100 vira 1.000.' },
        { pergunta: 'Agora, quanto é 1.000 ÷ 125?', conta: '1000/125', resposta: 8, dica: '125 × 2 = 250, e 125 × 4 = 500.', porque: '125 × 8 = 1.000. São 8 litros.' },
      ],
    },
    erros: [
      { errado: '3,5 + 2,15 = 5,20 (ou 2,50)', certo: '3,50 + 2,15 = 5,65', porque: 'Complete com zero e alinhe as vírgulas: 50 centésimos mais 15 centésimos.' },
      { errado: 'Dividir sempre diminui', certo: '6 ÷ 0,5 = 12', porque: 'A pergunta é quantas metades cabem em 6. Cabem 12.' },
    ],
    resumo: 'Alinhe as vírgulas para somar. Na divisão, multiplique os dois números por 10 ou 100 até a vírgula sumir.',
  },
  {
    habilidade: 'm-porcentagem',
    situacao: {
      texto: 'Um tênis de R$ 200 está com 15% de desconto. Quanto custa agora, em reais?',
      conta: '200-200*0.15', resposta: 170,
      comentario: 'São R$ 170. De cada 100 reais saem 15. Como são dois “cem”, saem 30.',
    },
    ideia: [
      'Por cento quer dizer “de cada cem”. 15% são 15 de cada 100, ou 15/100, ou 0,15. São três jeitos de escrever a mesma coisa.',
      'O melhor atalho é o 10%: basta dividir por 10. Com ele você monta o resto. 5% é a metade de 10%; 15% é 10% + 5%; 30% é três vezes 10%.',
      'Um desconto de 15% deixa 85% do preço. Então o preço novo sai numa conta só: 200 × 0,85 = 170. Num aumento de 15%, o preço vira 115%: 200 × 1,15 = 230.',
    ],
    esquema: { tipo: 'cem', p: 15, legenda: '15% de um total: de cada 100 quadradinhos, 15 pintados. Os outros 85 são o que se paga com o desconto.' },
    resolvido: {
      problema: 'Um produto de R$ 80 subiu 25% e depois teve desconto de 25%. Voltou ao preço do começo?',
      passos: [
        { faz: '25% de 80 = 20', porque: '25% é um quarto. Um quarto de 80 é 20.' },
        { faz: '80 + 20 = 100', porque: 'Preço depois do aumento.' },
        { faz: '25% de 100 = 25', porque: 'O desconto é calculado sobre o preço novo, que é maior.' },
        { faz: '100 − 25 = 75', porque: 'Não voltou: ficou R$ 5 mais barato. As duas porcentagens são iguais, mas incidem sobre valores diferentes.' },
      ],
    },
    guiado: {
      problema: 'Numa cidade de 40.000 habitantes, 35% são jovens. Quantos são?',
      passos: [
        { pergunta: 'Quanto é 10% de 40.000?', conta: '40000/10', resposta: 4000, dica: 'Divida por 10.', porque: '40.000 ÷ 10 = 4.000.' },
        { pergunta: 'E 30%?', conta: '4000*3', resposta: 12000, dica: 'São três vezes os 10%.', porque: '3 × 4.000 = 12.000.' },
        { pergunta: 'E 5%?', conta: '4000/2', resposta: 2000, dica: 'É a metade de 10%.', porque: '4.000 ÷ 2 = 2.000.' },
        { pergunta: 'Junte: quanto é 35%?', conta: '12000+2000', resposta: 14000, dica: '30% + 5%.', porque: '12.000 + 2.000 = 14.000 jovens.' },
      ],
    },
    erros: [
      { errado: 'Dois descontos de 10% são um desconto de 20%', certo: 'São 19%', porque: 'De 100 vai para 90, e 10% de 90 é 9: fica 81.' },
      { errado: 'Passou de 20% para 30%, então cresceu 10%', certo: 'Subiu 10 pontos percentuais, que são 50% a mais', porque: '10 é a metade de 20. O ENEM cobra essa diferença em gráficos.' },
    ],
    resumo: 'Ache 10% dividindo por 10 e monte o resto. Pergunte sempre: porcentagem de quê?',
  },
  {
    habilidade: 'm-proporcao',
    situacao: {
      texto: 'Com 2 kg de farinha você faz 50 pães. Quantos pães faz com 5 kg?',
      conta: '50/2*5', resposta: 125,
      comentario: 'São 125. Com 1 kg saem 25 pães, e 5 vezes isso são 125.',
    },
    ideia: [
      'Duas grandezas são proporcionais quando dobrar uma dobra a outra. O caminho mais seguro é descobrir quanto vale uma unidade e depois multiplicar.',
      'A regra de três faz o mesmo de uma vez só. Você monta uma tabela com as duas grandezas, multiplica em cruz e divide.',
      'Cuidado: às vezes uma aumenta e a outra diminui. Mais pedreiros, menos dias de obra. Aí o que não muda é o total de trabalho: pedreiros × dias.',
    ],
    esquema: { tipo: 'tabela', cabeca: ['Farinha (kg)', 'Pães'], linhas: [['2', '50'], ['1', '25'], ['5', '125']], legenda: 'Passe por 1 kg: divida por 2, depois multiplique por 5. Faça o mesmo dos dois lados.' },
    resolvido: {
      problema: 'Quatro pedreiros fazem um muro em 6 dias. Em quantos dias 3 pedreiros, no mesmo ritmo, fariam esse muro?',
      passos: [
        { faz: 'Menos gente, mais dias', porque: 'Antes da conta, decido o sentido. A resposta tem que ser maior que 6.' },
        { faz: '4 × 6 = 24 dias de trabalho', porque: 'É o tamanho do muro, medido no trabalho de uma pessoa.' },
        { faz: '24 ÷ 3 = 8 dias', porque: 'Divido o mesmo trabalho entre 3 pessoas.' },
        { faz: 'Conferir: 8 é maior que 6', porque: 'Bate com o que eu esperava.' },
      ],
    },
    guiado: {
      problema: 'Uma torneira enche 45 litros em 3 minutos. Em quantos minutos enche 120 litros?',
      passos: [
        { pergunta: 'Quantos litros por minuto?', conta: '45/3', resposta: 15, dica: 'Reparta os 45 litros pelos 3 minutos.', porque: '45 ÷ 3 = 15 litros por minuto.' },
        { pergunta: 'Quantos minutos para 120 litros?', conta: '120/15', resposta: 8, dica: 'Quantas vezes 15 cabe em 120?', porque: '15 × 8 = 120. São 8 minutos.' },
      ],
    },
    erros: [
      { errado: 'Usar regra de três direta com pedreiros e dias: 3 × 6 ÷ 4 = 4,5', certo: '4 × 6 ÷ 3 = 8 dias', porque: 'Com menos gente a obra não pode acabar antes. Decida o sentido antes de calcular.' },
      { errado: '2 kg dão 50, então 5 kg dão 53, porque 5 é 3 a mais', certo: '125', porque: 'Proporção multiplica, não soma. Cada quilo a mais traz 25 pães.' },
    ],
    resumo: 'Ache o valor de uma unidade e multiplique. Antes, pergunte: a resposta deve ser maior ou menor?',
  },
  {
    habilidade: 'm-equacoes',
    situacao: {
      texto: 'Pensei num número, multipliquei por 3 e somei 5. Deu 26. Em que número pensei?',
      conta: '(26-5)/3', resposta: 7,
      comentario: 'É 7. Você provavelmente desfez os passos: tirou 5 (deu 21) e dividiu por 3. Isso já é resolver uma equação.',
    },
    ideia: [
      'O x é só um nome para o número que ainda não conhecemos. O enunciado acima se escreve 3x + 5 = 26, e 3x quer dizer 3 vezes x.',
      'Pense numa balança em equilíbrio. O que você fizer num prato tem que fazer no outro. Tirando 5 dos dois lados, ela continua equilibrada: 3x = 21.',
      'O objetivo é deixar o x sozinho. Desfaça na ordem contrária: primeiro o que foi somado, depois o que foi multiplicado.',
    ],
    esquema: { tipo: 'linhas', legenda: 'A mesma ação dos dois lados mantém o equilíbrio.', linhas: [
      { conta: '3x + 5 = 26', nota: 'tire 5 dos dois lados' },
      { conta: '3x = 21', nota: 'divida os dois lados por 3' },
      { conta: 'x = 7', nota: 'confira: 3 × 7 + 5 = 26' },
    ] },
    resolvido: {
      problema: 'Uma academia cobra R$ 60 de matrícula e R$ 85 por mês. Outra não cobra matrícula, mas custa R$ 100 por mês. Em quantos meses o gasto fica igual?',
      passos: [
        { faz: '60 + 85x = 100x', porque: 'Chamo de x o número de meses e igualo os dois gastos.' },
        { faz: '60 = 100x − 85x', porque: 'Tiro 85x dos dois lados, para juntar os x de um lado só.' },
        { faz: '60 = 15x', porque: '100 de um número menos 85 do mesmo número são 15 dele.' },
        { faz: 'x = 60 ÷ 15 = 4', porque: 'Em 4 meses: 60 + 340 = 400, e 4 × 100 = 400. Confere.' },
      ],
    },
    guiado: {
      problema: 'Três irmãos dividem R$ 110. O do meio recebe o dobro do mais novo, e o mais velho recebe R$ 10 a mais que o do meio. Quanto recebe o mais novo?',
      passos: [
        { pergunta: 'O mais novo recebe x, o do meio 2x e o mais velho 2x + 10. Somando os três, quantos x há?', conta: '1+2+2', resposta: 5, dica: 'x + 2x + 2x. O x sozinho vale 1.', porque: 'A equação é 5x + 10 = 110.' },
        { pergunta: 'Tire 10 dos dois lados. Quanto vale 5x?', conta: '110-10', resposta: 100, dica: '110 − 10.', porque: '5x = 100.' },
        { pergunta: 'Quanto vale x?', conta: '100/5', resposta: 20, dica: 'Divida os dois lados por 5.', porque: 'x = 20. Os três recebem 20, 40 e 50: somam 110.' },
      ],
    },
    erros: [
      { errado: '3x + 5 = 26, então 3x = 31', certo: '3x = 21', porque: 'O 5 está somando. Para tirá-lo, subtraia 5 dos dois lados.' },
      { errado: '3x = 21, então x = 21 − 3', certo: 'x = 21 ÷ 3 = 7', porque: '3x é 3 vezes x. O contrário de multiplicar é dividir.' },
    ],
    resumo: 'Dê o nome x ao que falta, escreva a igualdade e faça o mesmo dos dois lados até o x ficar sozinho.',
  },
  {
    habilidade: 'me-estatistica',
    situacao: {
      texto: 'Cinco pessoas ganham, em salários mínimos: 1, 1, 2, 2 e 14. Qual é a média?',
      conta: '(1+1+2+2+14)/5', resposta: 4,
      comentario: 'A média é 4, mas ninguém ganha perto disso: quatro das cinco pessoas ganham 1 ou 2. Um valor muito alto puxou a média.',
    },
    ideia: [
      'A média é quanto cada um teria se tudo fosse repartido igualmente. Some tudo e divida pela quantidade.',
      'A mediana é quem está no meio da fila, com os valores em ordem. Nos salários acima, ela é 2 e descreve melhor o grupo, porque o 14 não a puxa.',
      'A moda é o valor que mais aparece. Pode haver mais de uma: nos salários acima, 1 e 2 aparecem duas vezes cada.',
    ],
    esquema: { tipo: 'barras', valores: [{ rotulo: 'A', v: 1 }, { rotulo: 'B', v: 1 }, { rotulo: 'C', v: 2 }, { rotulo: 'D', v: 2 }, { rotulo: 'E', v: 14 }], linha: { v: 4, rotulo: 'média 4' }, legenda: 'Quatro pessoas ficam abaixo da média. A pessoa C, no meio da fila, dá a mediana: 2.' },
    resolvido: {
      problema: 'As notas de um aluno foram 6, 9, 4 e 7. Qual é a mediana?',
      passos: [
        { faz: '4, 6, 7, 9', porque: 'Sempre ponho em ordem primeiro. É o passo que mais gente esquece.' },
        { faz: 'No meio ficam o 6 e o 7', porque: 'Com quantidade par, há dois valores no meio.' },
        { faz: '(6 + 7) ÷ 2 = 6,5', porque: 'A mediana é a média desses dois.' },
      ],
    },
    guiado: {
      problema: 'Um aluno tirou 5, 7 e 6 em três provas. Quanto precisa tirar na quarta para a média das quatro ser 7?',
      passos: [
        { pergunta: 'Para a média de 4 provas ser 7, qual deve ser a soma das notas?', conta: '4*7', resposta: 28, dica: 'Média × quantidade = soma.', porque: '4 × 7 = 28 pontos ao todo.' },
        { pergunta: 'Quantos pontos ele já tem?', conta: '5+7+6', resposta: 18, dica: 'Some as três notas.', porque: '5 + 7 + 6 = 18.' },
        { pergunta: 'Quanto falta?', conta: '28-18', resposta: 10, dica: 'O que falta de 18 até 28.', porque: 'Precisa tirar 10. Pensar na soma é o segredo das questões de média.' },
      ],
    },
    erros: [
      { errado: 'A mediana de 6, 9, 4 é 9, que está no meio da lista', certo: 'É 6', porque: 'Ponha em ordem antes: 4, 6, 9.' },
      { errado: 'Uma turma de 10 alunos tem média 8 e outra de 30 tem média 6, então juntas têm média 7', certo: '(80 + 180) ÷ 40 = 6,5', porque: 'A turma maior pesa mais. Volte às somas.' },
    ],
    resumo: 'Média: reparta igual. Mediana: ordene e pegue o meio. Moda: o que mais repete. Média × quantidade = soma.',
  },
  {
    habilidade: 'me-contagem',
    situacao: {
      texto: 'Você tem 3 camisetas e 2 calças. De quantas formas diferentes pode se vestir?',
      conta: '3*2', resposta: 6,
      comentario: 'São 6. Cada camiseta combina com as 2 calças: 2 + 2 + 2, ou 3 × 2.',
    },
    ideia: [
      'Quando uma escolha vem depois da outra, multiplique o número de opções de cada etapa. É o princípio multiplicativo, e resolve a maior parte das questões de contagem.',
      'Pense em casas a preencher. Para uma senha de 3 algarismos há 10 opções em cada casa: 10 × 10 × 10 = 1.000. Se não puder repetir, as opções diminuem: 10 × 9 × 8 = 720.',
      'Pergunte se a ordem importa. Num pódio, importa: ouro e prata são diferentes. Numa dupla para um trabalho, não: Ana e Beto é o mesmo que Beto e Ana, então cada dupla foi contada 2 vezes, e você divide por 2.',
    ],
    esquema: { tipo: 'arvore', raiz: 'roupa', galhos: ['camiseta A', 'camiseta B', 'camiseta C'], folhas: ['calça 1', 'calça 2'], legenda: 'Cada camiseta abre 2 caminhos. No fim são 3 × 2 = 6 caminhos.' },
    resolvido: {
      problema: 'Numa turma de 6 pessoas, quantas duplas diferentes podem ser formadas?',
      passos: [
        { faz: '6 × 5 = 30', porque: 'Há 6 opções para a primeira pessoa e 5 para a segunda.' },
        { faz: 'A ordem não importa', porque: 'Ana e Beto é a mesma dupla que Beto e Ana. Contei cada uma duas vezes.' },
        { faz: '30 ÷ 2 = 15 duplas', porque: 'Divido pelo número de repetições.' },
      ],
    },
    guiado: {
      problema: 'Uma senha tem 2 vogais diferentes seguidas de 2 algarismos, que podem repetir. Quantas senhas existem?',
      passos: [
        { pergunta: 'De quantas formas se escolhem as 2 vogais, em ordem e sem repetir?', conta: '5*4', resposta: 20, dica: 'São 5 vogais. Depois da primeira sobram 4.', porque: '5 × 4 = 20.' },
        { pergunta: 'E os 2 algarismos, podendo repetir?', conta: '10*10', resposta: 100, dica: 'De 0 a 9 são 10 opções em cada casa.', porque: '10 × 10 = 100.' },
        { pergunta: 'Quantas senhas ao todo?', conta: '20*100', resposta: 2000, dica: 'As etapas se multiplicam.', porque: '20 × 100 = 2.000 senhas.' },
      ],
    },
    erros: [
      { errado: '3 camisetas e 2 calças dão 3 + 2 = 5 roupas', certo: '3 × 2 = 6', porque: 'Você escolhe uma camiseta E uma calça. “E” multiplica; “ou” soma.' },
      { errado: 'Numa dupla, contar 6 × 5 = 30', certo: '15', porque: 'Se trocar a ordem não muda o grupo, divida pelas repetições.' },
    ],
    resumo: 'Uma casa para cada escolha, e multiplique. Se a ordem não importa, divida pelas repetições.',
  },
  {
    habilidade: 'me-probabilidade',
    situacao: {
      texto: 'Numa caixa há 4 canetas azuis e 6 pretas. Você tira uma sem olhar. Qual a chance de sair azul, em porcentagem?',
      conta: '4/(4+6)*100', resposta: 40,
      comentario: 'É 40%. São 4 azuis em 10 canetas. O total inclui as azuis, e é aí que muita gente erra.',
    },
    ideia: [
      'Probabilidade compara o que você quer com tudo o que pode acontecer: casos favoráveis ÷ casos possíveis. Vale quando todos os casos têm a mesma chance.',
      'Para “um E outro”, multiplique. A chance de duas caras seguidas é 1/2 × 1/2 = 1/4, porque só metade da metade das vezes dá certo.',
      'Às vezes é mais fácil calcular o contrário. A chance de sair “pelo menos uma cara” em duas moedas é 100% menos a chance de não sair nenhuma: 1 − 1/4 = 3/4.',
    ],
    esquema: { tipo: 'arvore', raiz: 'moedas', galhos: ['cara', 'coroa'], folhas: ['cara', 'coroa'], legenda: 'Duas moedas têm 4 finais possíveis. Só 1 tem duas caras: 1/4. Três têm pelo menos uma cara: 3/4.' },
    resolvido: {
      problema: 'De 5 lâmpadas, 2 estão queimadas. Você pega 2 sem olhar e sem devolver. Qual a chance de as duas funcionarem?',
      passos: [
        { faz: 'Primeira boa: 3/5', porque: 'Há 3 lâmpadas boas entre 5.' },
        { faz: 'Segunda boa: 2/4', porque: 'Como não devolvi a primeira, restam 4 lâmpadas e só 2 boas.' },
        { faz: '3/5 × 2/4 = 6/20', porque: 'Quero a primeira E a segunda: multiplico.' },
        { faz: '6/20 = 30%', porque: 'Simplificando, 3/10.' },
      ],
    },
    guiado: {
      problema: 'Um teste tem 2 questões com 5 alternativas cada. Chutando tudo, qual a chance de errar as duas, em porcentagem?',
      passos: [
        { pergunta: 'Em cada questão, quantas alternativas estão erradas?', conta: '5-1', resposta: 4, dica: 'Só uma está certa.', porque: 'A chance de errar uma questão é 4/5, ou 0,8.' },
        { pergunta: 'Quanto é 0,8 × 0,8?', conta: '0.8*0.8', resposta: 0.64, dica: '8 × 8 = 64, com duas casas decimais.', porque: 'Errar a primeira E a segunda: multiplicamos.' },
        { pergunta: 'Em porcentagem?', conta: '0.8*0.8*100', resposta: 64, dica: 'Multiplique por 100.', porque: '64%. E a chance de acertar pelo menos uma é 100 − 64 = 36%.' },
      ],
    },
    erros: [
      { errado: '4 azuis e 6 pretas: chance de azul = 4/6', certo: '4/10', porque: 'O total são todas as canetas, inclusive as azuis.' },
      { errado: 'Saiu cara 5 vezes, então agora é mais provável sair coroa', certo: 'Continua 50%', porque: 'A moeda não tem memória. Cada lançamento é independente.' },
    ],
    resumo: 'O que quero ÷ tudo o que pode acontecer. “E” multiplica. Para “pelo menos um”, calcule o contrário.',
  },
  {
    habilidade: 'me-area',
    situacao: {
      texto: 'Uma sala tem 5 m por 4 m. Quantos metros quadrados de piso são necessários?',
      conta: '5*4', resposta: 20,
      comentario: 'São 20 m²: 4 fileiras com 5 quadrados de 1 metro em cada uma.',
    },
    ideia: [
      'Área conta quantos quadrados cabem na superfície: piso, tinta, terreno. Perímetro mede a volta: cerca, rodapé, moldura. Antes de calcular, decida qual dos dois a questão pede.',
      'O triângulo é metade de um retângulo. Por isso sua área é base × altura ÷ 2, e a altura é medida em pé, formando ângulo reto com a base.',
      'No círculo, a área é π × raio², e a volta é 2 × π × raio. O raio vai do centro à borda; o diâmetro atravessa tudo e vale dois raios.',
    ],
    esquema: { tipo: 'retangulo', base: '5 m', altura: '4 m', dentro: 'área 20 m²', diagonal: '', legenda: 'A diagonal corta o retângulo em dois triângulos iguais, de 10 m² cada um.' },
    resolvido: {
      problema: 'Um jardim retangular de 10 m por 6 m tem, no meio, um canteiro circular de raio 2 m. Usando π = 3, quantos m² sobram para a grama?',
      passos: [
        { faz: '10 × 6 = 60 m²', porque: 'Área do jardim inteiro.' },
        { faz: '3 × 2² = 3 × 4 = 12 m²', porque: 'Área do canteiro. O quadrado é só do raio, e vem antes de multiplicar por 3.' },
        { faz: '60 − 12 = 48 m²', porque: 'A grama ocupa o que resta. Tirar um pedaço do todo é a estratégia mais comum nessas questões.' },
      ],
    },
    guiado: {
      problema: 'Uma parede tem 6 m por 3 m e uma porta de 2 m². Uma lata de tinta cobre 8 m². Quantas latas são necessárias?',
      passos: [
        { pergunta: 'Qual a área da parede, em m²?', conta: '6*3', resposta: 18, dica: 'Base × altura.', porque: '6 × 3 = 18 m².' },
        { pergunta: 'E sem a porta?', conta: '18-2', resposta: 16, dica: 'A porta não será pintada.', porque: '18 − 2 = 16 m².' },
        { pergunta: 'Quantas latas?', conta: '16/8', resposta: 2, dica: 'Quantas vezes 8 cabe em 16?', porque: '16 ÷ 8 = 2 latas.' },
      ],
    },
    erros: [
      { errado: 'Dobrar os lados dobra a área', certo: 'A área fica 4 vezes maior', porque: 'Cresce nas duas direções: 2 × 2 = 4. O ENEM cobra isso com frequência.' },
      { errado: 'Usar o diâmetro no lugar do raio', certo: 'Raio = diâmetro ÷ 2', porque: 'Com o diâmetro, a área sai 4 vezes maior.' },
    ],
    resumo: 'Área cobre, perímetro contorna. Triângulo é meio retângulo. Figura complicada: some ou tire pedaços simples.',
  },
  {
    habilidade: 'me-pitagoras',
    situacao: {
      texto: 'Você anda 3 km para o leste e 4 km para o norte. Em linha reta, a quantos km está do ponto de partida?',
      conta: 'Math.sqrt(3*3+4*4)', resposta: 5,
      comentario: 'São 5 km. Em linha reta é menos que os 7 km andados. Se você só chutou “menos que 7”, já pensou bem.',
    },
    ideia: [
      'Num triângulo com um ângulo reto (o canto de uma folha), os dois lados que formam o canto se chamam catetos. O lado inclinado, em frente ao canto, é a hipotenusa, sempre o maior.',
      'O teorema de Pitágoras liga os três: cateto² + cateto² = hipotenusa². Com 3 e 4: 9 + 16 = 25, e √25 = 5.',
      'Alguns trios aparecem muito: 3, 4, 5 e seus múltiplos (6, 8, 10), e também 5, 12, 13. Procure por eles em escadas, rampas, diagonais de tela e mapas.',
    ],
    esquema: { tipo: 'triangulo', base: '3 km', altura: '4 km', lado: '5 km', legenda: 'Os catetos formam o ângulo reto. A hipotenusa fica em frente a ele: 3² + 4² = 5².' },
    resolvido: {
      problema: 'Uma escada de 10 m está encostada numa parede, com o pé a 6 m dela. A que altura a escada chega?',
      passos: [
        { faz: 'A escada é a hipotenusa: 10', porque: 'Ela é o lado inclinado. Parede e chão formam o ângulo reto.' },
        { faz: '6² + h² = 10²', porque: 'Falta um cateto, a altura h.' },
        { faz: 'h² = 100 − 36 = 64', porque: 'Tiro 36 dos dois lados. Quando falta um cateto, a conta é de menos.' },
        { faz: 'h = √64 = 8 m', porque: 'O trio 6, 8, 10 é o dobro de 3, 4, 5.' },
      ],
    },
    guiado: {
      problema: 'Uma tela retangular mede 12 cm por 5 cm. Quanto mede a diagonal, em cm?',
      passos: [
        { pergunta: 'Quanto é 12²?', conta: '12*12', resposta: 144, dica: '12 × 12.', porque: '144.' },
        { pergunta: 'Some com 5². Quanto dá?', conta: '144+25', resposta: 169, dica: '5² = 25.', porque: '144 + 25 = 169. É o quadrado da diagonal.' },
        { pergunta: 'E a diagonal?', conta: 'Math.sqrt(169)', resposta: 13, dica: 'Que número vezes ele mesmo dá 169? É um pouco maior que 12.', porque: '13 × 13 = 169. A diagonal mede 13 cm.' },
      ],
    },
    erros: [
      { errado: '3 e 4 dão hipotenusa 7', certo: '5', porque: 'Somam-se os quadrados, não os lados. Em linha reta o caminho é mais curto.' },
      { errado: 'Escada de 10 e base 6: h² = 100 + 36', certo: 'h² = 100 − 36', porque: 'A hipotenusa é o maior lado. Se a altura passasse de 10, algo estaria errado.' },
    ],
    resumo: 'Só vale com ângulo reto. Falta a hipotenusa: some os quadrados. Falta um cateto: subtraia.',
  },
  {
    habilidade: 'me-volume',
    situacao: {
      texto: 'Uma caixa-d’água mede 2 m × 1 m × 1 m. Quantos litros cabem nela?',
      conta: '2*1*1*1000', resposta: 2000,
      comentario: 'São 2.000 litros. O volume é 2 m³, e cada metro cúbico guarda 1.000 litros.',
    },
    ideia: [
      'Volume conta quantos cubinhos cabem dentro. Calcule a camada do fundo (a área da base) e multiplique pela altura, que diz quantas camadas há.',
      'Essa ideia serve para a caixa e para o cilindro: volume = área da base × altura. Só muda a forma da base. No cone e na pirâmide, divida o resultado por 3.',
      'Guarde três ligações: 1 m³ = 1.000 litros, 1 dm³ = 1 litro e 1 cm³ = 1 mL.',
    ],
    esquema: { tipo: 'caixa', comprimento: '4 cm', largura: '3 cm', altura: '2 cm', legenda: 'A camada do fundo tem 4 × 3 = 12 cubinhos. Com 2 camadas, são 24 cm³.' },
    resolvido: {
      problema: 'Um copo cilíndrico tem raio 3 cm e altura 10 cm. Usando π = 3, quantos mL cabem nele?',
      passos: [
        { faz: '3 × 3² = 27 cm²', porque: 'Área da base, que é um círculo: π × raio².' },
        { faz: '27 × 10 = 270 cm³', porque: 'Base × altura.' },
        { faz: '270 cm³ = 270 mL', porque: 'Cada cm³ vale 1 mL.' },
      ],
    },
    guiado: {
      problema: 'Um aquário mede 50 cm × 40 cm × 30 cm. Quantos litros cabem?',
      passos: [
        { pergunta: 'Qual a área do fundo, em cm²?', conta: '50*40', resposta: 2000, dica: '5 × 4 = 20, com dois zeros.', porque: '50 × 40 = 2.000 cm².' },
        { pergunta: 'Qual o volume, em cm³?', conta: '2000*30', resposta: 60000, dica: 'Multiplique pela altura.', porque: '2.000 × 30 = 60.000 cm³, ou 60.000 mL.' },
        { pergunta: 'Quantos litros?', conta: '60000/1000', resposta: 60, dica: 'Um litro tem 1.000 mL.', porque: '60.000 ÷ 1.000 = 60 litros.' },
      ],
    },
    erros: [
      { errado: '1 m³ = 100 litros', certo: '1 m³ = 1.000 litros', porque: 'Um cubo de 1 m tem 10 × 10 × 10 cubos de 10 cm, e cada um guarda 1 litro.' },
      { errado: 'Dobrar todas as medidas dobra o volume', certo: 'Fica 8 vezes maior', porque: 'Cresce em três direções: 2 × 2 × 2.' },
    ],
    resumo: 'Área da base × altura. Um metro cúbico são 1.000 litros; um cm³ é 1 mL.',
  },
  {
    habilidade: 'me-escala',
    situacao: {
      texto: 'Num mapa, 1 cm vale 2 km. Duas cidades estão a 7 cm uma da outra. Qual a distância real, em km?',
      conta: '7*2', resposta: 14,
      comentario: 'São 14 km. Escala é uma proporção: cada centímetro do papel representa sempre a mesma distância real.',
    },
    ideia: [
      'Escala 1 : 200.000 quer dizer que 1 cm no papel são 200.000 cm no mundo. As duas medidas estão na mesma unidade, por isso a escala não traz unidade.',
      'Para passar de cm a km, corte 5 zeros: 100.000 cm são 1 km. Então 200.000 cm são 2 km.',
      'Quanto maior o número da direita, mais coisa cabe no papel e menos detalhe aparece. Uma planta de casa usa 1 : 50; um mapa do Brasil, 1 : 5.000.000 ou mais.',
    ],
    esquema: { tipo: 'tabela', cabeca: ['No mapa', 'Real (cm)', 'Real (km)'], linhas: [['1 cm', '200.000', '2'], ['3 cm', '600.000', '6'], ['7 cm', '1.400.000', '14']], legenda: 'Escala 1 : 200.000. Multiplique e depois corte 5 zeros para ter quilômetros.' },
    resolvido: {
      problema: 'Uma estrada de 45 km aparece num mapa com 9 cm. Qual é a escala?',
      passos: [
        { faz: '45 ÷ 9 = 5 km por cm', porque: 'Descubro quanto vale 1 cm do mapa.' },
        { faz: '5 km = 500.000 cm', porque: 'A escala exige a mesma unidade dos dois lados. 1 km são 100.000 cm.' },
        { faz: 'Escala 1 : 500.000', porque: '1 cm no papel para 500.000 cm no mundo.' },
      ],
    },
    guiado: {
      problema: 'Numa planta de escala 1 : 50, um quarto mede 8 cm por 6 cm. Qual a área real, em m²?',
      passos: [
        { pergunta: 'Quantos cm reais tem o lado de 8 cm?', conta: '8*50', resposta: 400, dica: 'Multiplique pela escala.', porque: '8 × 50 = 400 cm, ou 4 m.' },
        { pergunta: 'E o lado de 6 cm, já em metros?', conta: '6*50/100', resposta: 3, dica: '6 × 50 = 300 cm. Divida por 100.', porque: '300 cm = 3 m.' },
        { pergunta: 'Qual a área, em m²?', conta: '4*3', resposta: 12, dica: 'Base × altura, já em metros.', porque: '4 × 3 = 12 m². Converter os lados antes evita erro com cm².' },
      ],
    },
    erros: [
      { errado: 'Área no papel 48 cm² × 50 = 2.400 cm²', certo: '12 m²', porque: 'A escala vale para comprimentos. Na área, ela entra duas vezes. Converta os lados primeiro.' },
      { errado: '1 : 5.000.000 mostra mais detalhes que 1 : 50', certo: 'Mostra menos', porque: 'Quanto mais o real foi encolhido, menos detalhe cabe.' },
    ],
    resumo: 'Papel × escala = real, na mesma unidade. De cm para km, corte 5 zeros. Em áreas, converta os lados antes.',
  },
  {
    habilidade: 'me-funcao',
    situacao: {
      texto: 'Um técnico cobra R$ 40 pela visita e R$ 30 por hora. Quanto custa um serviço de 3 horas?',
      conta: '40+30*3', resposta: 130,
      comentario: 'São R$ 130: 40 fixos mais 90 das horas. Você acabou de usar uma função do 1º grau.',
    },
    ideia: [
      'Uma função é uma máquina: entra um número (horas) e sai outro (preço). Aqui, preço = 30 × horas + 40.',
      'Há duas partes: a fixa, que você paga mesmo com zero hora, e a que cresce sempre no mesmo ritmo. No gráfico, a parte fixa é onde a reta toca o eixo vertical, e o ritmo é a inclinação.',
      'Para achar o ritmo a partir de uma tabela ou gráfico, veja quanto o resultado muda e divida por quanto a entrada mudou.',
    ],
    esquema: { tipo: 'funcao', a: 0, b: 30, c: 40, xMax: 5, yMax: 200, eixoX: 'horas', eixoY: 'preço (R$)', pontos: [{ x: 0, rotulo: '40' }, { x: 3, rotulo: '130' }], legenda: 'A reta começa em 40, a parte fixa, e sobe 30 a cada hora.' },
    resolvido: {
      problema: 'Uma vela de 20 cm queima 2 cm por hora. Em quantas horas terá 6 cm?',
      passos: [
        { faz: 'altura = 20 − 2 × horas', porque: 'Começa em 20 e diminui 2 por hora. Ritmo negativo: a reta desce.' },
        { faz: '6 = 20 − 2h', porque: 'Quero o momento em que a altura é 6.' },
        { faz: '2h = 20 − 6 = 14', porque: 'Queimaram 14 cm.' },
        { faz: 'h = 7 horas', porque: '14 ÷ 2 = 7. Conferindo: 20 − 14 = 6.' },
      ],
    },
    guiado: {
      problema: 'Uma corrida de 4 km custou R$ 17 e uma de 10 km custou R$ 35, na mesma tarifa. Quanto é a parte fixa?',
      passos: [
        { pergunta: 'Quantos reais a segunda corrida custou a mais?', conta: '35-17', resposta: 18, dica: '35 − 17.', porque: '18 reais a mais. A parte fixa é igual nas duas, então essa diferença vem só dos km.' },
        { pergunta: 'Quanto custa cada km? (foram 6 km a mais)', conta: '18/6', resposta: 3, dica: 'Divida a diferença de preço pela diferença de km.', porque: '18 ÷ 6 = 3 reais por km.' },
        { pergunta: 'Então qual é a parte fixa?', conta: '17-4*3', resposta: 5, dica: 'Os 4 km custaram 12. O resto dos 17 é fixo.', porque: '17 − 12 = 5 reais.' },
      ],
    },
    erros: [
      { errado: '3 horas custam 3 × (40 + 30) = 210', certo: '40 + 3 × 30 = 130', porque: 'A visita é paga uma vez só. Só as horas se repetem.' },
      { errado: 'Se 4 km custam 17, 8 km custam 34', certo: 'Custam 29', porque: 'Com parte fixa não há proporção direta. O fixo não dobra.' },
    ],
    resumo: 'Resultado = ritmo × quantidade + fixo. Ritmo é a mudança de um dividida pela mudança do outro.',
  },
  {
    habilidade: 'me-quadratica',
    situacao: {
      texto: 'Uma bola é chutada, e sua altura em metros, depois de t segundos, é 4t − t². A que altura ela está depois de 1 segundo?',
      conta: '4*1-1*1', resposta: 3,
      comentario: 'São 3 metros: 4 × 1 − 1² = 4 − 1. Com t = 3 também dá 3: a bola passa por essa altura subindo e descendo.',
    },
    ideia: [
      'Quando aparece um x², o gráfico não é uma reta: é uma curva chamada parábola. Se o x² tem sinal negativo, ela sobe e depois desce, como a bola. Se é positivo, desce e depois sobe.',
      'O ponto mais alto (ou mais baixo) se chama vértice. A parábola é simétrica, então o vértice fica bem no meio dos dois pontos em que a curva toca o zero.',
      'Em ax² + bx + c, o vértice fica em x = −b ÷ (2a). É ele que responde perguntas como “qual o lucro máximo?” ou “qual a maior altura?”.',
    ],
    esquema: { tipo: 'funcao', a: -1, b: 4, c: 0, xMax: 5, yMax: 5, eixoX: 'segundos', eixoY: 'altura (m)', pontos: [{ x: 1, rotulo: '3' }, { x: 2, rotulo: 'máximo: 4' }, { x: 3, rotulo: '3' }], legenda: 'A bola sai do chão em 0 e volta em 4. O ponto mais alto fica no meio, em 2 segundos.' },
    resolvido: {
      problema: 'O lucro de uma barraca é L = −x² + 10x − 9, em que x é o preço em reais. Que preço dá o maior lucro, e quanto ele é?',
      passos: [
        { faz: 'a = −1, b = 10, c = −9', porque: 'Identifico os números. Como a é negativo, existe um máximo.' },
        { faz: 'x = −10 ÷ (2 × −1) = 5', porque: 'Uso −b ÷ (2a). Menos dividido por menos dá mais.' },
        { faz: 'L = −25 + 50 − 9 = 16', porque: 'Troco x por 5. Atenção: −x² é −(5²) = −25.' },
        { faz: 'Preço R$ 5, lucro 16', porque: 'Conferindo a simetria: com 4 ou 6 reais, o lucro é 15 nos dois casos.' },
      ],
    },
    guiado: {
      problema: 'Com 20 m de cerca você faz um canteiro retangular de largura x e comprimento 10 − x. A área é x(10 − x). Qual a maior área possível, em m²?',
      passos: [
        { pergunta: 'A área é zero quando x = 0. Qual é o outro valor de x em que ela é zero?', conta: '10', resposta: 10, dica: 'Quando 10 − x = 0?', porque: 'Com x = 10, o comprimento é zero.' },
        { pergunta: 'O máximo fica no meio de 0 e 10. Qual é esse x?', conta: '(0+10)/2', resposta: 5, dica: 'A parábola é simétrica.', porque: '(0 + 10) ÷ 2 = 5.' },
        { pergunta: 'Qual é a área com x = 5?', conta: '5*(10-5)', resposta: 25, dica: '5 × (10 − 5).', porque: '5 × 5 = 25 m². O melhor retângulo é um quadrado.' },
      ],
    },
    erros: [
      { errado: 'Com x = 5, −x² = 25', certo: '−x² = −25', porque: 'O quadrado vale só para o x. O sinal de menos fica de fora.' },
      { errado: 'Responder o x do vértice quando a questão pede o lucro máximo', certo: 'Troque o x na fórmula para achar o lucro', porque: 'O x diz quando ou com que preço; o y diz quanto. Releia a pergunta.' },
    ],
    resumo: 'Com x² o gráfico é uma parábola simétrica. O máximo ou mínimo fica em −b ÷ (2a), no meio das raízes.',
  },
  {
    habilidade: 'me-juros',
    situacao: {
      texto: 'Você deve R$ 100 e a dívida cresce 10% ao mês, sempre sobre o que você deve naquele mês. Quanto deve depois de 2 meses?',
      conta: '100*1.1*1.1', resposta: 121,
      comentario: 'São R$ 121, e não 120. No segundo mês, os 10% foram calculados sobre 110.',
    },
    ideia: [
      'Nos juros simples, a taxa incide sempre sobre o valor do começo: 10% de 100 são 10 todo mês. Em 12 meses, 120 de juros.',
      'Nos juros compostos, incide sobre o valor atualizado. Cada mês multiplica por 1,10. Em 12 meses, 100 vira cerca de 314. É assim que funcionam o cartão de crédito e a maior parte dos empréstimos e aplicações.',
      'O 1,10 é 1 (o que você já tinha) mais 0,10 (o que entrou). Para 3%, use 1,03. O número de meses vai no expoente: valor × (1 + taxa)ⁿ.',
    ],
    esquema: { tipo: 'tabela', cabeca: ['Mês', 'Simples', 'Compostos'], linhas: [['0', '100', '100'], ['1', '110', '110'], ['2', '120', '121'], ['3', '130', '133,10'], ['12', '220', '313,84']], legenda: 'R$ 100 a 10% ao mês. No começo quase não há diferença; depois ela dispara.' },
    resolvido: {
      problema: 'Uma TV custa R$ 1.000 à vista ou duas parcelas de R$ 550, uma agora e outra em 30 dias. Qual é o juro mensal cobrado?',
      passos: [
        { faz: '1.000 − 550 = 450', porque: 'Pagando 550 agora, você fica devendo 450. Só esse valor foi financiado.' },
        { faz: '550 − 450 = 100', porque: 'Um mês depois você paga 550 por uma dívida de 450: são 100 de juros.' },
        { faz: '100 ÷ 450 ≈ 0,222', porque: 'Juros divididos pelo que era devido.' },
        { faz: 'Cerca de 22% ao mês', porque: 'Bem mais que os 10% que parecem ser (1.100 contra 1.000).' },
      ],
    },
    guiado: {
      problema: 'R$ 2.000 são aplicados a juros compostos de 5% ao mês por 2 meses. Quanto rendem?',
      passos: [
        { pergunta: 'Quanto há depois do 1º mês?', conta: '2000*1.05', resposta: 2100, dica: '5% de 2.000 são 100.', porque: '2.000 × 1,05 = 2.100.' },
        { pergunta: 'E depois do 2º mês?', conta: '2100*1.05', resposta: 2205, dica: '5% agora é sobre 2.100: 105.', porque: '2.100 + 105 = 2.205.' },
        { pergunta: 'Quanto rendeu?', conta: '2205-2000', resposta: 205, dica: 'Tire o que você aplicou.', porque: '2.205 − 2.000 = 205 reais. Com juros simples, seriam 200.' },
      ],
    },
    erros: [
      { errado: '10% ao mês são 120% ao ano, em juros compostos', certo: 'São cerca de 214%', porque: 'Os meses multiplicam: 1,1 doze vezes dá 3,14, ou seja, 214% a mais.' },
      { errado: 'Responder o total quando a questão pede os juros', certo: 'Juros = total − valor inicial', porque: 'Montante é tudo; juros é só o que cresceu.' },
    ],
    resumo: 'Simples: soma sempre o mesmo. Compostos: multiplica por (1 + taxa) a cada mês.',
  },
  {
    habilidade: 'me-razao',
    situacao: {
      texto: 'Numa pesquisa, 30 de 120 pessoas vão ao trabalho de bicicleta. Que porcentagem é essa?',
      conta: '30/120*100', resposta: 25,
      comentario: 'É 25%. 30 cabe 4 vezes em 120, então é um quarto.',
    },
    ideia: [
      'Razão é comparar por divisão. “30 de 120” é 30/120, que simplifica para 1/4, ou 25%. Velocidade (km por hora), densidade (habitantes por km²) e preço por quilo são razões.',
      'Quando a questão pergunta “qual é o mais econômico” ou “o mais eficiente”, calcule a razão de cada opção e compare. O valor total sozinho engana.',
      'Em gráficos, leia nesta ordem: título, eixos e unidade, legenda, e só então os números. No gráfico de pizza, o total é 100%, ou 360 graus.',
    ],
    esquema: { tipo: 'pizza', fatias: [{ pct: 50, rotulo: 'ônibus 50%' }, { pct: 25, rotulo: 'bicicleta 25%' }, { pct: 25, rotulo: 'carro 25%' }], legenda: 'Bicicleta: 25% do total, um quarto da volta, 90 graus.' },
    resolvido: {
      problema: 'O pacote A tem 500 g e custa R$ 9. O pacote B tem 800 g e custa R$ 13,60. Qual é mais barato por quilo?',
      passos: [
        { faz: 'A: 9 ÷ 0,5 = R$ 18 por kg', porque: '500 g são 0,5 kg. Meio quilo custa 9, um quilo custa 18.' },
        { faz: 'B: 13,60 ÷ 0,8 = R$ 17 por kg', porque: '800 g são 0,8 kg.' },
        { faz: 'B é mais barato', porque: 'O preço na etiqueta é maior, mas a razão preço por quilo é menor.' },
      ],
    },
    guiado: {
      problema: 'A cidade A tem 90.000 habitantes em 300 km². A cidade B tem 80.000 em 200 km². Quantos habitantes por km² a mais densa tem a mais que a outra?',
      passos: [
        { pergunta: 'Qual a densidade de A?', conta: '90000/300', resposta: 300, dica: 'Habitantes ÷ área. Corte dois zeros: 900 ÷ 3.', porque: '90.000 ÷ 300 = 300 hab/km².' },
        { pergunta: 'E a de B?', conta: '80000/200', resposta: 400, dica: '800 ÷ 2.', porque: '80.000 ÷ 200 = 400 hab/km².' },
        { pergunta: 'Qual é a diferença?', conta: '400-300', resposta: 100, dica: 'Maior menos menor.', porque: '100 hab/km². B tem menos gente, mas é mais densa.' },
      ],
    },
    erros: [
      { errado: 'Há 2 mulheres para cada 3 homens, então 2/3 do grupo são mulheres', certo: 'São 2/5', porque: 'O grupo tem 2 + 3 = 5 partes. 2/3 compara mulheres com homens, não com o total.' },
      { errado: 'Comparar duas barras sem olhar onde o eixo começa', certo: 'Leia os valores no eixo', porque: 'Se o eixo começa em 90, uma barra de 92 parece o dobro de uma de 91.' },
    ],
    resumo: 'Divida para comparar e pergunte sempre: em relação a quê? Leia título, eixos e legenda antes dos números.',
  },
];

export const aulaMatematicaPorId = new Map(AULAS_MATEMATICA.map((a) => [a.habilidade, a]));
