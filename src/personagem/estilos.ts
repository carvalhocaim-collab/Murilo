// Os estilos sugeridos e o porquê de cada um. Estilo é gosto: aqui se separa o que tem pesquisa,
// o que é convenção da moda e o que é só opinião.
import type { Tracos, Visual } from './tipos';

export type Base = 'pesquisa' | 'convencao' | 'gosto';
export const BASES: Record<Base, string> = { pesquisa: 'Pesquisa', convencao: 'Convenção da moda', gosto: 'Gosto' };
export type Motivo = { base: Base; texto: string };
export type Estilo = { id: string; nome: string; ideia: string; visual: Partial<Visual>; motivos: Motivo[]; cuidado: string; comece: string };

/** Claridade da cor, de 0 (preto) a 1 (branco). */
export function claridade(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export function estilosPara(t: Tracos): Estilo[] {
  // O estudo de St Andrews comparou só pele clara e pele bronzeada; o corte aqui é uma aproximação.
  const clara = claridade(t.pele) > 0.76;
  const volumoso = t.penteado !== 'raspado' && t.penteado !== 'curto' && (t.textura === 'cacheado' || t.textura === 'crespo');
  const barba = t.barba !== 'nenhuma';
  const corViva = clara ? '#3f618f' : '#a84f2c';
  const cor: Motivo = {
    base: 'pesquisa',
    texto: clara
      ? 'Num estudo com 160 pessoas, a maioria preferiu roupas azuis em rostos de pele clara. Por isso a camisa é azul. Só havia rostos de mulheres brancas no estudo, então trate como pista, não como regra.'
      : 'Num estudo com 160 pessoas, a maioria preferiu tons de laranja e vermelho em rostos de pele mais bronzeada. Por isso a camisa é terracota. Só havia rostos de mulheres brancas no estudo, então trate como pista, não como regra.',
  };
  return [
    {
      id: 'rua', nome: 'Streetwear', ideia: 'Peças largas, tênis claro e uma corrente.',
      visual: {
        topo: 'larga', corTopo: '#efeae0', sobre: 'nada', baixo: 'larga', corBaixo: '#3c4d69', tecidoBaixo: 'jeans', sapato: 'tenis', corSapato: '#f1eee8',
        metal: 'prata', corrente: 'fina', oculos: 'nenhum', extras: ['pulseira'], piercings: ['lobulo'],
      },
      motivos: [
        { base: 'convencao', texto: volumoso ? 'Seu cabelo tem volume. A roupa larga equilibra esse volume, e a cabeça não parece grande para o corpo.' : 'A roupa larga cria volume no corpo; com cabelo mais contido, o destaque vai para a silhueta.' },
        { base: 'gosto', texto: 'Camiseta lisa e clara deixa a corrente e o rosto aparecerem. Uma estampa grande disputaria a atenção.' },
      ],
      cuidado: 'Largo é diferente de tamanho errado: a costura do ombro pode cair um pouco, mas a barra não deve cobrir as mãos nem arrastar no chão.',
      comece: 'Uma calça larga que você goste. Camiseta lisa e tênis claro você talvez já tenha.',
    },
    {
      id: 'casual', nome: 'Casual com cor', ideia: 'Camisa aberta por cima de uma camiseta clara.',
      visual: {
        topo: 'camiseta', corTopo: '#f2ece0', sobre: 'camisa', corSobre: corViva, tecidoSobre: 'linho', baixo: 'reta', corBaixo: '#2f3b50', tecidoBaixo: 'jeans',
        sapato: 'tenis', corSapato: '#f1eee8', metal: 'dourado', corrente: 'fina', oculos: 'nenhum', extras: ['relogio'], piercings: ['pino'],
      },
      motivos: [
        cor,
        { base: 'pesquisa', texto: 'Em outro estudo, com 239 pessoas, os conjuntos mais bem avaliados combinavam as cores só em parte: nem tudo igual, nem tudo brigando. Aqui há uma cor viva e o resto é neutro.' },
        { base: 'convencao', texto: 'A camisa aberta forma duas linhas verticais na frente do corpo, o que costuma alongar a figura.' },
      ],
      cuidado: 'É o mais fácil de usar no dia a dia, e também o menos marcante dos quatro.',
      comece: 'Uma camisa de botão numa cor de que você goste, para usar aberta.',
    },
    {
      id: 'rock', nome: 'Alternativo', ideia: 'Preto, couro, bota e metal prateado.',
      visual: {
        topo: 'camiseta', corTopo: '#d9d4ca', sobre: 'jaqueta', corSobre: '#1b1a1c', tecidoSobre: 'couro', baixo: 'reta', corBaixo: '#25272e', tecidoBaixo: 'jeans',
        sapato: 'bota', corSapato: '#1f1815', metal: 'prata', corrente: 'grossa', oculos: 'nenhum', extras: ['aneis'], piercings: ['lobulo', 'helix', 'nostril'],
      },
      motivos: [
        { base: 'convencao', texto: claridade(t.corCabelo) < 0.25 ? `Seu cabelo ${barba ? 'e sua barba já são escuros' : 'já é escuro'}. O preto da jaqueta repete essa cor, e o conjunto parece pensado.` : 'O preto faz contraste com o seu cabelo mais claro e chama atenção para o rosto.' },
        { base: 'convencao', texto: 'A jaqueta curta termina perto da cintura e faz as pernas parecerem mais longas. Jaquetas curtas também estão entre as tendências apontadas para 2027.' },
        { base: 'gosto', texto: 'É o estilo em que mais piercings conversam com a roupa. Todos em prata, para não parecer mistura.' },
      ],
      cuidado: 'Couro esquenta. No calor, troque por uma camisa preta aberta e guarde a jaqueta para a noite.',
      comece: 'Uma bota ou uma jaqueta usada, de brechó. Couro sintético custa menos, mas costuma descascar.',
    },
    {
      id: 'alfaiataria', nome: 'Alfaiataria macia', ideia: 'Blazer solto, camiseta e calça de linho.',
      visual: {
        topo: 'camiseta', corTopo: '#f3ecdf', sobre: 'blazer', corSobre: '#6a4a36', tecidoSobre: 'linho', baixo: 'alfaiataria', corBaixo: '#cdbb98', tecidoBaixo: 'linho',
        sapato: 'mocassim', corSapato: '#3a2218', metal: 'dourado', corrente: 'nenhuma', oculos: 'nenhum', extras: ['relogio', 'aneis'], piercings: ['pino'],
      },
      motivos: [
        { base: 'convencao', texto: 'O blazer dá forma aos ombros, e o corte solto evita cara de uniforme. Ternos macios e largos estão entre as tendências apontadas para 2027.' },
        { base: 'gosto', texto: volumoso ? 'O cabelo solto tira a formalidade do blazer. O contraste entre os dois é a graça deste visual.' : 'Camiseta no lugar da camisa social tira a formalidade do blazer.' },
        { base: 'gosto', texto: 'Marrom, creme e dourado são todos tons quentes, então as peças combinam entre si sem esforço.' },
      ],
      cuidado: 'É o que mais depende de caimento. Se o ombro do blazer ficar errado, o ajuste custa caro.',
      comece: 'A calça de alfaiataria, que também funciona com camiseta e tênis.',
    },
  ];
}

export const FONTES_ESTILO = [
  { texto: 'Gray, Schmitt, Strohminger e Kassam (2014). The Science of Style. PLOS ONE.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4102554' },
  { texto: 'Perrett e Sprengelmeyer (2021), Universidade de St Andrews: cor da roupa e tom de pele.', url: 'https://news.st-andrews.ac.uk/archive/not-always-back-in-black/' },
  { texto: 'Highsnobiety: tendências masculinas para a primavera e o verão de 2027 (página patrocinada por uma loja).', url: 'https://www.highsnobiety.com/p/menswear-trends-of-2026/' },
];

/** Tempo médio de cicatrização; o corpo de cada pessoa varia. */
export const CICATRIZACAO: Record<string, string> = {
  lobulo: '6 a 8 semanas', pino: '6 a 8 semanas', sobrancelha: '6 a 8 semanas', labio: '6 a 8 semanas', helix: '2 a 4 meses', nostril: '2 a 8 meses', septo: 'pergunte ao profissional',
};
export const FONTES_PIERCING = [
  { texto: 'MyHealth Alberta: tempos de cicatrização', url: 'https://myhealth.alberta.ca/Health/pages/conditions.aspx?hwid=not250521' },
  { texto: 'Mayo Clinic: como evitar complicações', url: 'https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/art-20047317' },
];
