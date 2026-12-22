// Matemática do ENEM: os assuntos que mais aparecem na prova (estatística, probabilidade,
// geometria, escalas e unidades, funções e juros), com gerador de exercícios.
// Escrito pelo Claude, ainda a revisar.
import type { Habilidade, Questao, Rng } from './tipos';

const ent = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const um = <T,>(r: Rng, xs: T[]) => xs[Math.floor(r() * xs.length)];
const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const reais = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : Math.abs(a));

let seq = 0;
const num = (habilidade: string, enunciado: string, resposta: number, explicacao: string, respostaTexto?: string): Questao => ({
  id: `${habilidade}-${++seq}`, habilidade, enunciado, tipo: 'numero', resposta, explicacao, respostaTexto,
});
const esc = (habilidade: string, enunciado: string, opcoes: string[], certa: number, explicacao: string): Questao => ({
  id: `${habilidade}-${++seq}`, habilidade, enunciado, tipo: 'escolha', opcoes, resposta: certa, explicacao,
});

export const MATEMATICA_ENEM: Habilidade[] = [
  {
    id: 'me-estatistica',
    nome: 'Média, mediana e moda',
    resumo: 'Os três jeitos de resumir uma lista de números, que caem em quase toda prova.',
    explica: [
      'Média: some tudo e divida pela quantidade de valores.',
      'Mediana: ponha os valores em ordem e pegue o do meio. Se a quantidade for par, é a média dos dois do meio.',
      'Moda: o valor que mais se repete. A mediana é menos afetada por um valor muito fora da curva do que a média.',
    ],
    exemplo: 'Notas 4, 7, 7, 8, 9. Média: 35 ÷ 5 = 7. Mediana: 7 (o do meio). Moda: 7 (aparece duas vezes).',
    gerar: (r) => {
      const h = 'me-estatistica';
      const n = um(r, [5, 6, 7]);
      const xs = Array.from({ length: n }, () => ent(r, 2, 20));
      const tipo = ent(r, 0, 2);
      if (tipo === 0) {
        const soma = xs.reduce((a, b) => a + b, 0);
        const ajuste = (n - (soma % n)) % n;
        xs[0] += ajuste;
        const s = soma + ajuste;
        return num(h, `Qual a média dos valores ${xs.join(', ')}?`, s / n, `Soma: ${s}. Dividindo por ${n} valores: ${s} ÷ ${n} = ${fmt(s / n)}.`);
      }
      if (tipo === 1) {
        const o = xs.slice().sort((a, b) => a - b);
        const med = n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2;
        return num(h, `Qual a mediana dos valores ${xs.join(', ')}?`, med, `Em ordem: ${o.join(', ')}. ${n % 2 ? `O do meio é ${med}.` : `Os dois do meio são ${o[n / 2 - 1]} e ${o[n / 2]}; a média deles é ${fmt(med)}.`}`);
      }
      const m = ent(r, 3, 15);
      const ys = [m, m, m, ...Array.from({ length: n - 3 }, (_, i) => m + 1 + i * 2)];
      const emb = ys.sort(() => r() - 0.5);
      return num(h, `Qual a moda dos valores ${emb.join(', ')}?`, m, `${m} aparece três vezes, mais do que qualquer outro valor.`);
    },
  },
  {
    id: 'me-contagem',
    nome: 'Contagem',
    resumo: 'De quantas formas algo pode acontecer: senhas, roupas, duplas, filas.',
    explica: [
      'Quando uma escolha vem depois da outra, multiplique o número de opções de cada etapa.',
      'Se não pode repetir, as opções diminuem a cada etapa: 10 × 9 × 8.',
      'Se a ordem não importa, como numa dupla, divida pelo número de vezes que cada grupo foi contado.',
    ],
    exemplo: 'Com 4 pratos e 3 sucos, há 4 × 3 = 12 refeições. Com 5 pessoas, há 5 × 4 ÷ 2 = 10 duplas.',
    gerar: (r) => {
      const h = 'me-contagem';
      switch (ent(r, 0, 3)) {
        case 0: { const a = ent(r, 2, 8), b = ent(r, 2, 6), c = ent(r, 2, 5); return num(h, `Um restaurante oferece ${a} pratos, ${b} sucos e ${c} sobremesas. Quantas refeições diferentes, com um de cada, são possíveis?`, a * b * c, `As etapas se multiplicam: ${a} × ${b} × ${c} = ${a * b * c}.`); }
        case 1: { const n = ent(r, 5, 9); return num(h, `Usando os algarismos de 1 a ${n}, sem repetir, quantas senhas de 3 algarismos existem?`, n * (n - 1) * (n - 2), `Sem repetir, sobra uma opção a menos em cada casa: ${n} × ${n - 1} × ${n - 2} = ${n * (n - 1) * (n - 2)}.`); }
        case 2: { const n = ent(r, 4, 12); return num(h, `Num grupo de ${n} pessoas, quantas duplas diferentes podem ser formadas?`, (n * (n - 1)) / 2, `${n} × ${n - 1} = ${n * (n - 1)}, mas cada dupla foi contada duas vezes. ${n * (n - 1)} ÷ 2 = ${(n * (n - 1)) / 2}.`); }
        default: { const n = ent(r, 3, 6); const f = Array.from({ length: n }, (_, i) => n - i); const t = f.reduce((a, b) => a * b, 1); return num(h, `De quantas formas ${n} pessoas podem se organizar numa fila?`, t, `A primeira posição tem ${n} opções, a seguinte ${n - 1}, e assim por diante: ${f.join(' × ')} = ${t}.`); }
      }
    },
  },
  {
    id: 'me-probabilidade',
    nome: 'Probabilidade',
    resumo: 'A chance de algo acontecer: casos favoráveis sobre casos possíveis.',
    explica: [
      'Probabilidade = casos que você quer ÷ casos possíveis, quando todos têm a mesma chance.',
      'O resultado fica entre 0 (impossível) e 1 (certo). Para virar porcentagem, multiplique por 100.',
      'Dois eventos independentes juntos (um E outro): multiplique as probabilidades.',
    ],
    exemplo: 'Uma urna tem 3 bolas azuis e 7 vermelhas. A chance de tirar azul é 3 ÷ 10 = 0,3, ou 30%.',
    gerar: (r) => {
      const h = 'me-probabilidade';
      switch (ent(r, 0, 2)) {
        case 0: {
          const a = ent(r, 1, 9), v = ent(r, 1, 15), t = a + v;
          const p = (a / t) * 100;
          return num(h, `Uma urna tem ${a} bolas azuis e ${v} vermelhas. Qual a probabilidade, em porcentagem, de tirar uma azul? (arredonde para duas casas)`, Math.round(p * 100) / 100, `Favoráveis: ${a}. Possíveis: ${t}. ${a} ÷ ${t} = ${fmt(a / t)}, ou ${fmt(p)}%.`);
        }
        case 1: {
          const k = ent(r, 1, 3);
          return num(h, `Num dado comum de 6 faces, qual a probabilidade, em porcentagem, de sair um número maior que ${6 - k}? (arredonde para duas casas)`, Math.round((k / 6) * 10000) / 100, `Favoráveis: ${k} (${Array.from({ length: k }, (_, i) => 6 - k + 1 + i).join(', ')}). Possíveis: 6. ${k} ÷ 6 ≈ ${fmt((k / 6) * 100)}%.`);
        }
        default: {
          return num(h, 'Lançando uma moeda duas vezes, qual a probabilidade, em porcentagem, de sair cara nas duas?', 25, 'São eventos independentes: ½ × ½ = ¼ = 25%. Os casos possíveis são CC, CK, KC, KK; só um é cara-cara.');
        }
      }
    },
  },
  {
    id: 'me-area',
    nome: 'Área e perímetro',
    resumo: 'Contorno e tamanho da superfície de retângulos, triângulos e círculos.',
    explica: [
      'Perímetro é a medida do contorno: some todos os lados. Área é o tamanho da superfície, em unidades quadradas (m², cm²).',
      'Retângulo: área = base × altura. Triângulo: área = base × altura ÷ 2.',
      'Círculo: área = π × raio²; comprimento da volta = 2 × π × raio. O ENEM costuma dar π = 3 ou 3,14.',
    ],
    exemplo: 'Um terreno de 12 m por 8 m tem área 12 × 8 = 96 m² e perímetro 12 + 8 + 12 + 8 = 40 m.',
    gerar: (r) => {
      const h = 'me-area';
      switch (ent(r, 0, 3)) {
        case 0: { const b = ent(r, 3, 30), a = ent(r, 3, 20); return num(h, `Um terreno retangular mede ${b} m por ${a} m. Qual a área, em m²?`, a * b, `Área = base × altura = ${b} × ${a} = ${a * b} m².`); }
        case 1: { const b = ent(r, 3, 30), a = ent(r, 3, 20); return num(h, `Quantos metros de cerca são necessários para contornar um terreno retangular de ${b} m por ${a} m?`, 2 * (a + b), `Perímetro = ${b} + ${a} + ${b} + ${a} = ${2 * (a + b)} m.`); }
        case 2: { const b = ent(r, 2, 20) * 2, a = ent(r, 3, 15); return num(h, `Um triângulo tem base ${b} cm e altura ${a} cm. Qual a área, em cm²?`, (b * a) / 2, `Área = base × altura ÷ 2 = ${b} × ${a} ÷ 2 = ${fmt((b * a) / 2)} cm².`); }
        default: { const ra = ent(r, 2, 10); return num(h, `Uma praça circular tem raio de ${ra} m. Usando π = 3, qual a área, em m²?`, 3 * ra * ra, `Área = π × r² = 3 × ${ra}² = 3 × ${ra * ra} = ${3 * ra * ra} m².`); }
      }
    },
  },
  {
    id: 'me-pitagoras',
    nome: 'Teorema de Pitágoras',
    resumo: 'Escadas, rampas, diagonais e distâncias em linha reta.',
    explica: [
      'Num triângulo com ângulo reto: cateto² + cateto² = hipotenusa². A hipotenusa é o lado em frente ao ângulo reto, sempre o maior.',
      'Falta a hipotenusa: some os quadrados e tire a raiz. Falta um cateto: subtraia os quadrados e tire a raiz.',
    ],
    exemplo: 'Catetos 6 e 8: 36 + 64 = 100, e √100 = 10. A hipotenusa mede 10.',
    gerar: (r) => {
      const h = 'me-pitagoras';
      const [a0, b0, c0] = um(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [3, 4, 5]]), k = c0 === 5 ? ent(r, 1, 6) : ent(r, 1, 2);
      const [a, b, c] = [a0 * k, b0 * k, c0 * k];
      switch (ent(r, 0, 2)) {
        case 0: return num(h, `Um terreno retangular mede ${a} m por ${b} m. Quanto mede a diagonal, em metros?`, c, `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}. A raiz de ${c * c} é ${c}.`);
        case 1: return num(h, `Uma escada de ${c} m está encostada numa parede, com o pé a ${a} m dela. A que altura chega, em metros?`, b, `A escada é a hipotenusa: ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}. A raiz é ${b}.`);
        default: return num(h, `Um barco navega ${b} km para o norte e ${a} km para o leste. A quantos km, em linha reta, está do ponto de partida?`, c, `${b}² + ${a}² = ${b * b} + ${a * a} = ${c * c}. A raiz é ${c} km.`);
      }
    },
  },
  {
    id: 'me-volume',
    nome: 'Volume e capacidade',
    resumo: 'Quanto cabe numa caixa ou num cilindro, e a ligação entre m³ e litros.',
    explica: [
      'Volume de uma caixa (paralelepípedo) = comprimento × largura × altura. Cubo: aresta × aresta × aresta.',
      'Cilindro: volume = área da base (π × r²) × altura.',
      '1 m³ = 1.000 litros. 1 dm³ = 1 litro. 1 litro = 1.000 mL.',
    ],
    exemplo: 'Uma caixa-d’água de 2 m × 1 m × 1,5 m tem 3 m³, ou seja, 3.000 litros.',
    gerar: (r) => {
      const h = 'me-volume';
      switch (ent(r, 0, 2)) {
        case 0: { const a = ent(r, 2, 12), b = ent(r, 2, 12), c = ent(r, 2, 12); return num(h, `Uma caixa mede ${a} cm × ${b} cm × ${c} cm. Qual o volume, em cm³?`, a * b * c, `${a} × ${b} × ${c} = ${a * b * c} cm³.`); }
        case 1: { const a = ent(r, 1, 4), b = ent(r, 1, 3), c = ent(r, 1, 2); return num(h, `Uma piscina tem ${a} m de comprimento, ${b} m de largura e ${c} m de profundidade. Quantos litros cabem nela?`, a * b * c * 1000, `Volume: ${a} × ${b} × ${c} = ${a * b * c} m³. Como 1 m³ = 1.000 L, são ${fmt(a * b * c * 1000)} litros.`); }
        default: { const ra = ent(r, 1, 5), al = ent(r, 2, 10); return num(h, `Um cilindro tem raio ${ra} cm e altura ${al} cm. Usando π = 3, qual o volume, em cm³?`, 3 * ra * ra * al, `Base: 3 × ${ra}² = ${3 * ra * ra} cm². Volume: ${3 * ra * ra} × ${al} = ${3 * ra * ra * al} cm³.`); }
      }
    },
  },
  {
    id: 'me-escala',
    nome: 'Escala e unidades',
    resumo: 'Mapas, plantas e conversão de medidas: um dos temas mais cobrados.',
    explica: [
      'Escala 1 : 100.000 quer dizer que 1 cm no mapa vale 100.000 cm no real, ou seja, 1 km (100.000 cm = 1.000 m = 1 km).',
      'Para converter: km → m multiplica por 1.000; m → cm por 100. Horas → minutos por 60.',
      'Faça a conta na mesma unidade e só no fim converta para a unidade que a questão pede.',
    ],
    exemplo: 'Num mapa 1 : 50.000, duas cidades estão a 6 cm. Distância real: 6 × 50.000 = 300.000 cm = 3.000 m = 3 km.',
    gerar: (r) => {
      const h = 'me-escala';
      switch (ent(r, 0, 2)) {
        case 0: { const e = um(r, [100000, 200000, 500000]), d = ent(r, 2, 15); const km = (d * e) / 100000; return num(h, `Num mapa de escala 1 : ${fmt(e)}, duas cidades estão a ${d} cm. Qual a distância real, em km?`, km, `${d} × ${fmt(e)} = ${fmt(d * e)} cm. Dividindo por 100.000 (cm em 1 km): ${fmt(km)} km.`); }
        case 1: { const e = um(r, [50, 100]), d = ent(r, 2, 20); const m = (d * e) / 100; return num(h, `Numa planta de escala 1 : ${e}, uma parede mede ${d} cm. Qual o comprimento real, em metros?`, m, `${d} × ${e} = ${d * e} cm = ${fmt(m)} m.`); }
        default: { const v = ent(r, 4, 12) * 10, min = um(r, [15, 30, 45, 90]); return num(h, `Um ônibus anda a ${v} km/h. Quantos km ele percorre em ${min} minutos?`, (v * min) / 60, `${min} minutos = ${fmt(min / 60)} hora. ${v} × ${fmt(min / 60)} = ${fmt((v * min) / 60)} km.`); }
      }
    },
  },
  {
    id: 'me-funcao',
    nome: 'Função do 1º grau',
    resumo: 'Quando uma coisa depende da outra em linha reta: táxi, conta de luz, salário com comissão.',
    explica: [
      'Uma função do 1º grau tem a forma f(x) = a·x + b. O b é o valor fixo (quando x = 0); o a é quanto aumenta a cada unidade de x.',
      'Exemplo clássico: táxi com bandeirada de R$ 5 e R$ 2 por km: preço = 2·km + 5.',
      'Para achar x dado o valor final, resolva a equação: tire o fixo e divida pela taxa.',
    ],
    exemplo: 'Plano de celular: R$ 30 fixos + R$ 0,50 por minuto extra. Com 40 minutos extras: 30 + 0,5 × 40 = R$ 50.',
    gerar: (r) => {
      const h = 'me-funcao';
      const b = ent(r, 3, 15), a = ent(r, 2, 6), x = ent(r, 2, 30);
      if (r() < 0.5) return num(h, `Um táxi cobra R$ ${b} de bandeirada mais R$ ${a} por km. Quanto custa, em reais, uma corrida de ${x} km?`, a * x + b, `Preço = ${a} × ${x} + ${b} = ${a * x} + ${b} = ${a * x + b} reais.`);
      return num(h, `Um táxi cobra R$ ${b} de bandeirada mais R$ ${a} por km. Uma corrida custou R$ ${a * x + b}. Quantos km foram percorridos?`, x, `${a * x + b} − ${b} = ${a * x}. Dividindo por ${a}: ${x} km.`);
    },
  },
  {
    id: 'me-quadratica',
    nome: 'Função do 2º grau',
    resumo: 'Parábolas: a maior altura, o lucro máximo, a área máxima.',
    explica: [
      'Com x² na fórmula, o gráfico é uma parábola. Se o número que acompanha o x² é negativo, ela tem um ponto máximo; se é positivo, um mínimo.',
      'Em ax² + bx + c, esse ponto (o vértice) fica em x = −b ÷ (2a). Troque esse x na fórmula para achar o valor máximo ou mínimo.',
    ],
    exemplo: 'f(x) = −x² + 6x. Vértice em x = −6 ÷ (−2) = 3, e o máximo é −9 + 18 = 9.',
    gerar: (r) => {
      const h = 'me-quadratica';
      const v = ent(r, 2, 9), b = 2 * v, c = ent(r, 0, 12);
      const f = `−x² + ${b}x${c ? ` + ${c}` : ''}`;
      switch (ent(r, 0, 2)) {
        case 0: return num(h, `O lucro de uma loja é L = ${f}, em que x é o preço em reais. Que preço dá o maior lucro?`, v, `O vértice fica em −b ÷ (2a) = −${b} ÷ (−2) = ${v}.`);
        case 1: return num(h, `Qual é o valor máximo de f(x) = ${f}?`, v * v + c, `O máximo acontece em x = ${v}. Trocando: −${v * v} + ${b * v}${c ? ` + ${c}` : ''} = ${v * v + c}.`);
        default: { const x = ent(r, 1, v); return num(h, `Se f(x) = ${f}, quanto é f(${x})?`, -x * x + b * x + c, `Troque x por ${x}: −${x * x} + ${b * x}${c ? ` + ${c}` : ''} = ${-x * x + b * x + c}.`); }
      }
    },
  },
  {
    id: 'me-juros',
    nome: 'Juros simples e compostos',
    resumo: 'Quanto uma dívida ou um investimento cresce com o tempo.',
    explica: [
      'Juros simples: os juros de cada mês são sempre calculados sobre o valor inicial. Juros = capital × taxa × tempo.',
      'Juros compostos: os juros de cada mês entram na conta do mês seguinte (juros sobre juros). Montante = capital × (1 + taxa)^tempo.',
      'Cartão de crédito e cheque especial usam juros compostos altos: a dívida cresce muito rápido.',
    ],
    exemplo: 'R$ 1.000 a 10% ao mês por 2 meses. Simples: 1.000 + 2 × 100 = R$ 1.200. Compostos: 1.000 × 1,1 × 1,1 = R$ 1.210.',
    gerar: (r) => {
      const h = 'me-juros';
      const c = ent(r, 2, 20) * 100, t = um(r, [2, 5, 10]), n = ent(r, 2, 6);
      if (r() < 0.6) return num(h, `Quanto rendem de juros simples R$ ${fmt(c)} a ${t}% ao mês durante ${n} meses, em reais?`, (c * t * n) / 100, `Juros por mês: ${t}% de ${fmt(c)} = ${fmt((c * t) / 100)}. Em ${n} meses: ${fmt((c * t * n) / 100)} reais.`);
      const nn = 2;
      const m = Math.round(c * (1 + t / 100) ** nn * 100) / 100;
      return num(h, `R$ ${fmt(c)} aplicados a juros compostos de ${t}% ao mês. Quanto haverá, em reais, depois de 2 meses?`, m, `Mês 1: ${fmt(c)} × ${fmt(1 + t / 100)} = ${reais(c * (1 + t / 100))}. Mês 2: × ${fmt(1 + t / 100)} = ${reais(m)}.`);
    },
  },
  {
    id: 'me-razao',
    nome: 'Razão, frações do total e gráficos',
    resumo: 'Ler partes de um todo, como nas tabelas e gráficos de pizza da prova.',
    explica: [
      'Razão compara duas quantidades por divisão: 12 meninas para 18 meninos é 12 : 18, que simplifica para 2 : 3.',
      'Parte de um total em porcentagem: parte ÷ total × 100.',
      'Num gráfico de pizza, a volta inteira (360°) é 100%. Cada 1% vale 3,6°.',
    ],
    exemplo: 'Numa turma de 40 alunos, 10 usam ônibus. São 10 ÷ 40 = 25% da turma, ou um quarto do gráfico (90°).',
    gerar: (r) => {
      const h = 'me-razao';
      switch (ent(r, 0, 2)) {
        case 0: { const tot = um(r, [20, 25, 40, 50, 80]), p = ent(r, 1, tot - 1); const pc = Math.round((p / tot) * 10000) / 100; return num(h, `Numa pesquisa com ${tot} pessoas, ${p} disseram que leem todo dia. Que porcentagem isso representa?`, pc, `${p} ÷ ${tot} = ${fmt(p / tot)}, ou ${fmt(pc)}%.`); }
        case 1: { const pc = um(r, [10, 20, 25, 30, 40, 50]); return num(h, `Num gráfico de pizza, uma fatia representa ${pc}% do total. Quantos graus tem essa fatia?`, pc * 3.6, `100% = 360°, então 1% = 3,6°. ${pc} × 3,6 = ${fmt(pc * 3.6)}°.`); }
        default: {
          const a = ent(r, 2, 12) * 2, b = ent(r, 2, 12) * 3; const d = mdc(a, b);
          return esc(h, `Numa sala há ${a} meninas e ${b} meninos. Qual a razão de meninas para meninos, simplificada?`, [`${a / d} : ${b / d}`, `${b / d} : ${a / d}`, `${a} : ${a + b}`], 0, `${a} : ${b}; dividindo os dois por ${d}: ${a / d} : ${b / d}.`);
        }
      }
    },
  },
];
