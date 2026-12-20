// Matemática básica: habilidades em ordem, cada uma com explicação, exemplo resolvido
// e um gerador de exercícios. Os números mudam a cada vez, para medir a habilidade
// e não a memória das respostas.
import type { Habilidade, Questao, Rng } from './tipos';

const ent = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const um = <T,>(r: Rng, xs: T[]) => xs[Math.floor(r() * xs.length)];
const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const reais = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const neg = (n: number) => (n < 0 ? `(${fmt(n)})` : fmt(n));
const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : Math.abs(a));

let seq = 0;
const num = (habilidade: string, enunciado: string, resposta: number, explicacao: string): Questao => ({
  id: `${habilidade}-${++seq}`, habilidade, enunciado, tipo: 'numero', resposta, explicacao,
});
const esc = (habilidade: string, enunciado: string, opcoes: string[], certa: number, explicacao: string): Questao => ({
  id: `${habilidade}-${++seq}`, habilidade, enunciado, tipo: 'escolha', opcoes, resposta: certa, explicacao,
});

export const MATEMATICA: Habilidade[] = [
  {
    id: 'm-operacoes',
    nome: 'As quatro operações',
    resumo: 'Somar, subtrair, multiplicar e dividir números inteiros, com conta armada.',
    explica: [
      'Na soma e na subtração, alinhe as unidades embaixo das unidades, as dezenas embaixo das dezenas, e comece pela direita. Quando passar de 9, “vai um” para a casa da esquerda; quando faltar, “empresta” da casa da esquerda.',
      'Na multiplicação de dois algarismos, separe: 23 × 4 = 20 × 4 + 3 × 4 = 80 + 12 = 92. A tabuada até 10 é a base de tudo, vale treinar até sair sem pensar.',
      'Dividir é perguntar “quantas vezes cabe”. Para conferir, multiplique o resultado pelo divisor: tem que voltar ao número do começo.',
    ],
    exemplo: '347 × 6: 300 × 6 = 1.800; 40 × 6 = 240; 7 × 6 = 42. Somando: 1.800 + 240 + 42 = 2.082.',
    gerar: (r) => {
      const h = 'm-operacoes';
      switch (ent(r, 0, 3)) {
        case 0: { const a = ent(r, 120, 9800), b = ent(r, 120, 9800); return num(h, `Quanto é ${fmt(a)} + ${fmt(b)}?`, a + b, `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}. Some casa por casa, da direita para a esquerda, levando o “vai um”.`); }
        case 1: { const b = ent(r, 120, 5000), a = b + ent(r, 50, 5000); return num(h, `Quanto é ${fmt(a)} − ${fmt(b)}?`, a - b, `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}. Para conferir: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}.`); }
        case 2: {
          const a = ent(r, 12, 99), b = ent(r, 3, 29);
          const partes = b >= 10 && b % 10 ? ` Separe: ${a} × ${b - (b % 10)} = ${fmt(a * (b - (b % 10)))} e ${a} × ${b % 10} = ${a * (b % 10)}; somando, ${fmt(a * b)}.` : '';
          return num(h, `Quanto é ${a} × ${b}?`, a * b, `${a} × ${b} = ${fmt(a * b)}.${partes}`);
        }
        default: { const b = ent(r, 3, 19), q = ent(r, 12, 250); return num(h, `Quanto é ${fmt(b * q)} ÷ ${b}?`, q, `${fmt(b * q)} ÷ ${b} = ${q}. Confira: ${q} × ${b} = ${fmt(b * q)}.`); }
      }
    },
  },
  {
    id: 'm-ordem',
    nome: 'Ordem das operações e negativos',
    resumo: 'Expressões com parênteses, multiplicação antes da soma e números negativos.',
    explica: [
      'Numa expressão, a ordem é: primeiro o que está entre parênteses, depois potências e raízes, depois multiplicação e divisão (da esquerda para a direita), e por último soma e subtração.',
      'Números negativos: somar um negativo é subtrair; subtrair um negativo é somar: 5 − (−3) = 5 + 3 = 8.',
      'Na multiplicação e na divisão, sinais iguais dão positivo e sinais diferentes dão negativo: (−4) × (−2) = 8; (−4) × 2 = −8.',
    ],
    exemplo: '6 + 4 × 3 = 6 + 12 = 18 (a multiplicação vem antes). Mas (6 + 4) × 3 = 10 × 3 = 30.',
    gerar: (r) => {
      const h = 'm-ordem';
      switch (ent(r, 0, 4)) {
        case 0: { const a = ent(r, 2, 30), b = ent(r, 2, 12), c = ent(r, 2, 9); return num(h, `Quanto é ${a} + ${b} × ${c}?`, a + b * c, `Primeiro a multiplicação: ${b} × ${c} = ${b * c}. Depois ${a} + ${b * c} = ${a + b * c}.`); }
        case 1: { const a = ent(r, 2, 20), b = ent(r, 2, 20), c = ent(r, 2, 9); return num(h, `Quanto é (${a} + ${b}) × ${c}?`, (a + b) * c, `Primeiro os parênteses: ${a} + ${b} = ${a + b}. Depois ${a + b} × ${c} = ${(a + b) * c}.`); }
        case 2: { const c = ent(r, 2, 9), b = c * ent(r, 2, 12), a = ent(r, b / c + 1, 60); return num(h, `Quanto é ${a} − ${b} ÷ ${c}?`, a - b / c, `Primeiro a divisão: ${b} ÷ ${c} = ${b / c}. Depois ${a} − ${b / c} = ${a - b / c}.`); }
        case 3: { const a = ent(r, 2, 40), b = ent(r, 2, 40); return num(h, `Quanto é ${a} − (−${b})?`, a + b, `Subtrair um negativo é somar: ${a} − (−${b}) = ${a} + ${b} = ${a + b}.`); }
        default: { const a = ent(r, 2, 12), b = ent(r, 2, 12), s = um(r, [1, -1]); return num(h, `Quanto é (−${a}) × ${s < 0 ? `(−${b})` : b}?`, -a * s * b, `${s < 0 ? 'Sinais iguais dão positivo' : 'Sinais diferentes dão negativo'}: ${a} × ${b} = ${a * b}, então o resultado é ${fmt(-a * s * b)}.`); }
      }
    },
  },
  {
    id: 'm-potencias',
    nome: 'Potências e raízes',
    resumo: 'Multiplicar um número por ele mesmo várias vezes, e o caminho de volta.',
    explica: [
      'Potência é uma multiplicação repetida: 2⁵ = 2 × 2 × 2 × 2 × 2 = 32. O número de baixo é a base; o de cima diz quantas vezes ela se repete.',
      'Potências de 10 são um 1 seguido de zeros: 10³ = 1.000. Todo número (menos o zero) elevado a 0 dá 1.',
      'A raiz quadrada pergunta: que número, vezes ele mesmo, dá este? √49 = 7, porque 7 × 7 = 49.',
    ],
    exemplo: '3⁴ = 3 × 3 × 3 × 3 = 9 × 9 = 81. E √81 = 9.',
    gerar: (r) => {
      const h = 'm-potencias';
      const sup = (n: number) => String(n).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');
      switch (ent(r, 0, 3)) {
        case 0: { const b = um(r, [2, 3, 4, 5]), e = b === 2 ? ent(r, 3, 10) : ent(r, 2, 4); return num(h, `Quanto é ${b}${sup(e)}?`, b ** e, `${b}${sup(e)} = ${Array(e).fill(b).join(' × ')} = ${fmt(b ** e)}.`); }
        case 1: { const k = ent(r, 2, 15); return num(h, `Quanto é √${k * k}?`, k, `√${k * k} = ${k}, porque ${k} × ${k} = ${k * k}.`); }
        case 2: { const e = ent(r, 2, 6); return num(h, `Quanto é 10${sup(e)}?`, 10 ** e, `É 1 seguido de ${e} zeros: ${fmt(10 ** e)}.`); }
        default: { const b = ent(r, 2, 12), c = ent(r, 2, 9); return num(h, `Quanto é ${b}² + ${c}⁰?`, b * b + 1, `${b}² = ${b * b} e todo número elevado a 0 dá 1. Então ${b * b} + 1 = ${b * b + 1}.`); }
      }
    },
  },
  {
    id: 'm-fracoes',
    nome: 'Frações',
    resumo: 'Parte de um todo: simplificar, comparar, somar e calcular fração de um número.',
    explica: [
      'Numa fração, o número de baixo (denominador) diz em quantas partes o todo foi dividido; o de cima (numerador), quantas partes você pegou. 3/4 de uma pizza são 3 fatias de uma pizza cortada em 4.',
      'Para calcular a fração de um número, divida pelo denominador e multiplique pelo numerador: 3/4 de 20 = 20 ÷ 4 × 3 = 15.',
      'Simplificar é dividir em cima e embaixo pelo mesmo número: 6/8 = 3/4 (dividindo por 2). Para somar frações com o mesmo denominador, some só os numeradores: 2/7 + 3/7 = 5/7.',
    ],
    exemplo: '2/5 de 35: 35 ÷ 5 = 7; 7 × 2 = 14.',
    gerar: (r) => {
      const h = 'm-fracoes';
      switch (ent(r, 0, 3)) {
        case 0: { const d = um(r, [3, 4, 5, 6, 8, 10]), n = ent(r, 1, d - 1), k = ent(r, 2, 15); return num(h, `Quanto é ${n}/${d} de ${d * k}?`, n * k, `${d * k} ÷ ${d} = ${k}; ${k} × ${n} = ${n * k}.`); }
        case 1: {
          const d = um(r, [5, 7, 8, 9, 11]), a = ent(r, 1, d - 2), b = ent(r, 1, d - 1 - a);
          return { ...num(h, `Quanto é ${a}/${d} + ${b}/${d}? (pode responder como fração, por exemplo 3/7)`, (a + b) / d, `Mesmo denominador: some os de cima. ${a} + ${b} = ${a + b}, então ${a + b}/${d}.`), respostaTexto: `${a + b}/${d}` };
        }
        case 2: {
          const [n, d] = um(r, [[1, 2], [2, 3], [3, 4], [3, 5], [2, 5], [5, 6], [4, 7]]), k = ent(r, 2, 5);
          const g = mdc(n, d);
          const certa = `${n / g}/${d / g}`;
          const erradas = [`${n * k - 1}/${d * k}`, `${n + 1}/${d}`, `${n}/${d * k}`].filter((x) => x !== certa);
          const ops = [certa, ...erradas.slice(0, 2)];
          const pos = ent(r, 0, 2);
          [ops[0], ops[pos]] = [ops[pos], ops[0]];
          return esc(h, `Qual é a forma simplificada de ${n * k}/${d * k}?`, ops, pos, `Divida em cima e embaixo por ${k}: ${n * k} ÷ ${k} = ${n}; ${d * k} ÷ ${k} = ${d}. Fica ${certa}.`);
        }
        default: {
          const pares: [string, string, number, string][] = [
            ['1/2', '1/3', 0, 'Dividir em 2 partes dá pedaços maiores que dividir em 3.'],
            ['2/3', '3/4', 1, '2/3 ≈ 0,67 e 3/4 = 0,75.'],
            ['3/5', '1/2', 0, '3/5 = 0,6 e 1/2 = 0,5.'],
            ['5/8', '3/4', 1, '3/4 = 6/8, que é maior que 5/8.'],
            ['2/7', '1/4', 0, '2/7 ≈ 0,29 e 1/4 = 0,25.'],
            ['4/9', '1/2', 1, '1/2 = 4,5/9, um pouco mais que 4/9.'],
          ];
          const [a, b, c, e] = um(r, pares);
          return esc(h, `Qual fração é maior?`, [a, b], c, e + ' Para comparar, transforme em decimal (divida o de cima pelo de baixo) ou use o mesmo denominador.');
        }
      }
    },
  },
  {
    id: 'm-decimais',
    nome: 'Números decimais e dinheiro',
    resumo: 'Contas com vírgula, como as de troco e de preço.',
    explica: [
      'Para somar ou subtrair decimais, alinhe as vírgulas e complete com zeros: 2,5 + 1,25 vira 2,50 + 1,25 = 3,75.',
      'Para multiplicar, faça a conta sem vírgula e depois conte quantas casas depois da vírgula havia no total: 0,4 × 3 → 4 × 3 = 12 → uma casa → 1,2.',
      'Troco é subtração: o que você pagou menos o preço.',
    ],
    exemplo: 'Pagou R$ 50,00 numa compra de R$ 32,75. Troco: 50,00 − 32,75 = 17,25.',
    gerar: (r) => {
      const h = 'm-decimais';
      switch (ent(r, 0, 3)) {
        case 0: { const a = ent(r, 10, 999) / 100, b = ent(r, 10, 999) / 10; return num(h, `Quanto é ${fmt(a)} + ${fmt(b)}?`, Math.round((a + b) * 100) / 100, `Alinhe as vírgulas: ${reais(a)} + ${reais(b)} = ${fmt(Math.round((a + b) * 100) / 100)}.`); }
        case 1: { const pago = um(r, [10, 20, 50, 100]), preco = ent(r, 100, pago * 100 - 50) / 100; const t = Math.round((pago - preco) * 100) / 100; return num(h, `Uma compra custou R$ ${reais(preco)} e você pagou com R$ ${reais(pago)}. Quanto é o troco, em reais?`, t, `${reais(pago)} − ${reais(preco)} = ${reais(t)}.`); }
        case 2: { const a = ent(r, 1, 9) / 10, b = ent(r, 2, 12); return num(h, `Quanto é ${fmt(a)} × ${b}?`, Math.round(a * b * 100) / 100, `Sem a vírgula: ${Math.round(a * 10)} × ${b} = ${Math.round(a * 10) * b}. Uma casa depois da vírgula: ${fmt(Math.round(a * b * 100) / 100)}.`); }
        default: { const b = um(r, [2, 4, 5]), a = ent(r, 3, 40); return num(h, `Quanto é ${a} ÷ ${b}? (use vírgula se precisar)`, a / b, `${a} ÷ ${b} = ${fmt(a / b)}.`); }
      }
    },
  },
  {
    id: 'm-porcentagem',
    nome: 'Porcentagem',
    resumo: 'Descontos, aumentos e “quanto por cento”.',
    explica: [
      'Porcentagem é uma fração de 100: 25% = 25/100 = 1/4. Para achar p% de um número, multiplique por p e divida por 100.',
      'Atalhos: 10% é dividir por 10; 50% é a metade; 25% é a quarta parte; 1% é dividir por 100.',
      'Desconto de p%: o preço novo é (100 − p)% do antigo. Aumento de p%: o preço novo é (100 + p)% do antigo.',
    ],
    exemplo: 'Um tênis de R$ 180 com 15% de desconto: 10% = 18 e 5% = 9, então 15% = 27. Preço final: 180 − 27 = R$ 153.',
    gerar: (r) => {
      const h = 'm-porcentagem';
      const p = um(r, [5, 10, 15, 20, 25, 30, 40, 50, 75]);
      const n = ent(r, 1, 30) * 20;
      switch (ent(r, 0, 3)) {
        case 0: return num(h, `Quanto é ${p}% de ${fmt(n)}?`, (p * n) / 100, `${p}% de ${fmt(n)} = ${fmt(n)} × ${p} ÷ 100 = ${fmt((p * n) / 100)}.`);
        case 1: return num(h, `Um produto de R$ ${fmt(n)} está com ${p}% de desconto. Quanto ele custa agora, em reais?`, n - (p * n) / 100, `${p}% de ${fmt(n)} = ${fmt((p * n) / 100)}. Preço novo: ${fmt(n)} − ${fmt((p * n) / 100)} = ${fmt(n - (p * n) / 100)}.`);
        case 2: return num(h, `Um salário de R$ ${fmt(n * 10)} teve aumento de ${p}%. Qual o novo valor, em reais?`, n * 10 + (p * n) / 10, `${p}% de ${fmt(n * 10)} = ${fmt((p * n) / 10)}. Novo valor: ${fmt(n * 10)} + ${fmt((p * n) / 10)} = ${fmt(n * 10 + (p * n) / 10)}.`);
        default: return num(h, `${fmt((p * n) / 100)} é quantos por cento de ${fmt(n)}? (responda só o número)`, p, `${fmt((p * n) / 100)} ÷ ${fmt(n)} = ${fmt(p / 100)}, que é ${p}%.`);
      }
    },
  },
  {
    id: 'm-proporcao',
    nome: 'Proporção e regra de três',
    resumo: 'Se uma coisa aumenta, a outra aumenta junto (ou diminui)?',
    explica: [
      'Grandezas diretamente proporcionais crescem juntas: o dobro de cadernos custa o dobro. Ache o valor de 1 e multiplique.',
      'Grandezas inversamente proporcionais andam ao contrário: o dobro de pedreiros termina a obra na metade do tempo.',
      'Antes de fazer a conta, pergunte: se uma aumenta, a outra aumenta ou diminui?',
    ],
    exemplo: '3 cadernos custam R$ 27. Um custa 27 ÷ 3 = 9. Então 5 custam 5 × 9 = R$ 45.',
    gerar: (r) => {
      const h = 'm-proporcao';
      switch (ent(r, 0, 2)) {
        case 0: { const k = ent(r, 2, 6), u = ent(r, 2, 25), m = ent(r, 2, 12); return num(h, `${k} cadernos custam R$ ${k * u}. Quanto custam ${m} cadernos, em reais?`, m * u, `Um caderno custa ${k * u} ÷ ${k} = ${u}. Então ${m} custam ${m} × ${u} = ${m * u}.`); }
        case 1: { const v = ent(r, 4, 12) * 10, t = ent(r, 2, 4), t2 = ent(r, 2, 7); return num(h, `Um carro anda ${v * t} km em ${t} horas. Na mesma velocidade, quantos km anda em ${t2} horas?`, v * t2, `Em 1 hora ele anda ${v * t} ÷ ${t} = ${v} km. Em ${t2} horas: ${t2} × ${v} = ${v * t2} km.`); }
        default: { const w = ent(r, 2, 6), f = um(r, [2, 3]), d = ent(r, 2, 10) * f; return num(h, `${w} pedreiros levam ${d} dias para fazer um muro. Quantos dias levariam ${w * f} pedreiros, no mesmo ritmo?`, d / f, `É inversa: ${f} vezes mais gente leva ${f} vezes menos tempo. ${d} ÷ ${f} = ${d / f} dias.`); }
      }
    },
  },
  {
    id: 'm-equacoes',
    nome: 'Equações do 1º grau',
    resumo: 'Descobrir o número escondido (x) fazendo a mesma coisa dos dois lados.',
    explica: [
      'Uma equação é uma balança em equilíbrio. O que você fizer de um lado, faça do outro, até o x ficar sozinho.',
      'Para tirar um número que está somando, subtraia dos dois lados. Para tirar um número que está multiplicando o x, divida os dois lados por ele.',
      'No fim, confira: troque o x pelo resultado na equação do começo e veja se os dois lados dão igual.',
    ],
    exemplo: '3x + 5 = 20 → tire 5 dos dois lados: 3x = 15 → divida por 3: x = 5. Conferindo: 3 × 5 + 5 = 20.',
    gerar: (r) => {
      const h = 'm-equacoes';
      const x = ent(r, -6, 15);
      switch (ent(r, 0, 3)) {
        case 0: { const a = ent(r, 2, 9), b = ent(r, -20, 20) || 4; const c = a * x + b; return num(h, `Qual o valor de x em ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(c)}?`, x, `${b < 0 ? `Some ${-b}` : `Tire ${b}`} dos dois lados: ${a}x = ${fmt(c - b)}. Divida por ${a}: x = ${fmt(x)}.`); }
        case 1: { const a = ent(r, 2, 8); return num(h, `Qual o valor de x em x ÷ ${a} = ${neg(x)}?`, x * a, `Multiplique os dois lados por ${a}: x = ${neg(x)} × ${a} = ${fmt(x * a)}.`); }
        case 2: { const a = ent(r, 2, 6), b = ent(r, 1, 9); return num(h, `Qual o valor de x em ${a}(x + ${b}) = ${fmt(a * (x + b))}?`, x, `Divida por ${a}: x + ${b} = ${fmt(x + b)}. Tire ${b}: x = ${fmt(x)}.`); }
        default: { const c = ent(r, 1, 5), a = c + ent(r, 1, 5), b = ent(r, 0, 15), d = (a - c) * x + b; return num(h, `Qual o valor de x em ${a}x + ${b} = ${c}x + ${fmt(d)}?`, x, `Junte os x de um lado: ${a}x − ${c}x = ${a - c}x. Os números do outro: ${fmt(d)} − ${b} = ${fmt(d - b)}. Então ${a - c}x = ${fmt(d - b)} e x = ${fmt(x)}.`); }
      }
    },
  },
];

/** Lê a resposta escrita: aceita vírgula, ponto de milhar, sinal e fração (3/4). */
export function lerNumero(texto: string): number | null {
  const t = texto.trim().replace(/\s+/g, '').replace(/^r\$/i, '').replace(/−/g, '-');
  if (!t) return null;
  const fr = t.match(/^(-?\d+)\/(\d+)$/);
  if (fr) return Number(fr[2]) === 0 ? null : Number(fr[1]) / Number(fr[2]);
  // "1.234,5" ou "1234,5" ou "1234.5"
  let s = t;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^[-+]?\d*\.?\d+$/.test(s)) return null;
  return Number(s);
}
