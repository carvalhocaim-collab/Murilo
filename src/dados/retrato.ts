// Retrato da pessoa: a personalidade de quem você conhece, nos Cinco Grandes.
// Itens da versão de observador do BFI-2-XS (Soto e John, 2017), traduzidos pelo Claude.
// É uma hipótese sua sobre a pessoa, com grau de confiança, nunca um rótulo.

import { ORDEM_TRACOS, TRACOS, type Traco } from './meConhecer';
import type { Pessoa } from './relacoes';

export type Retrato = {
  /** 15 respostas de 1 a 5; 0 = ainda sem resposta */
  respostas: number[];
  /** pistas: o que você viu que sustenta cada impressão */
  pistas: Partial<Record<Traco, string[]>>;
  em: Date;
};

export const ITENS_RETRATO: { texto: string; traco: Traco; sinal: 1 | -1 }[] = [
  { texto: 'Costuma ficar quieta(o)', traco: 'E', sinal: -1 },
  { texto: 'Tem bom coração, se compadece dos outros', traco: 'A', sinal: 1 },
  { texto: 'Costuma ser desorganizada(o)', traco: 'C', sinal: -1 },
  { texto: 'Se preocupa muito', traco: 'S', sinal: -1 },
  { texto: 'Se encanta com arte, música ou literatura', traco: 'O', sinal: 1 },
  { texto: 'Gosta de liderar, toma a frente', traco: 'E', sinal: 1 },
  { texto: 'Às vezes é grossa(o) com os outros', traco: 'A', sinal: -1 },
  { texto: 'Tem dificuldade de começar as tarefas', traco: 'C', sinal: -1 },
  { texto: 'Costuma ficar pra baixo, triste', traco: 'S', sinal: -1 },
  { texto: 'Tem pouco interesse por ideias abstratas', traco: 'O', sinal: -1 },
  { texto: 'É cheia(o) de energia', traco: 'E', sinal: 1 },
  { texto: 'Pensa o melhor das pessoas', traco: 'A', sinal: 1 },
  { texto: 'É confiável, dá para contar com ela(e)', traco: 'C', sinal: 1 },
  { texto: 'É calma(o), não se abala fácil', traco: 'S', sinal: 1 },
  { texto: 'É original, tem ideias novas', traco: 'O', sinal: 1 },
];

export const ESCALA_RETRATO = ['Nada a ver', 'Pouco', 'Mais ou menos', 'Tem a ver', 'Muito a ver'];

/** O quanto um traço aparece por fora (Vazire, 2010): o que se vê de fora é julgado com mais acerto. */
export const VISIBILIDADE: Record<Traco, { nivel: 0 | 1 | 2; porque: string }> = {
  E: { nivel: 2, porque: 'A extroversão aparece por fora: quem convive acerta bem.' },
  A: { nivel: 1, porque: 'A amabilidade aparece no trato com os outros, mas muda com quem a pessoa está.' },
  C: { nivel: 1, porque: 'A organização aparece em combinados e prazos, que você nem sempre vê.' },
  S: { nivel: 0, porque: 'Ansiedade e tristeza ficam por dentro: a própria pessoa sabe mais que os outros.' },
  O: { nivel: 1, porque: 'A abertura aparece nos interesses e nas conversas sobre ideias.' },
};

export type Confianca = 'baixa' | 'media' | 'alta';
export const NOME_CONFIANCA: Record<Confianca, string> = { baixa: 'confiança baixa', media: 'confiança média', alta: 'confiança alta' };

export type LeituraTraco = { traco: Traco; media: number | null; respondidos: number; confianca: Confianca; pistas: string[] };

/** Média de 1 a 5 de cada traço (itens invertidos corrigidos) e o grau de confiança. */
export function lerRetrato(r: Retrato | undefined): LeituraTraco[] {
  return ORDEM_TRACOS.map((t) => {
    const valores = ITENS_RETRATO.map((it, i) => ({ it, v: r?.respostas[i] ?? 0 }))
      .filter(({ it, v }) => it.traco === t && v >= 1 && v <= 5)
      .map(({ it, v }) => (it.sinal === 1 ? v : 6 - v));
    const pistas = r?.pistas[t] ?? [];
    const pontos = VISIBILIDADE[t].nivel + (valores.length === 3 ? 1 : 0) + Math.min(pistas.length, 2);
    return {
      traco: t,
      media: valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : null,
      respondidos: valores.length,
      confianca: !valores.length ? 'baixa' : pontos >= 4 ? 'alta' : pontos >= 2 ? 'media' : 'baixa',
      pistas,
    };
  });
}

export const faixa = (m: number) => (m < 2.6 ? 'baixa' : m > 3.4 ? 'alta' : 'meio');

/** Dicas por traço: hipóteses para testar com a pessoa, não regras. */
export const DICAS_RETRATO: Record<Traco, { alta: string; baixa: string }> = {
  E: {
    alta: 'Tende a gostar de grupo, movimento e de falar pensando alto. Convites para sair e conversas animadas costumam cair bem.',
    baixa: 'Tende a preferir conversa a dois e lugares calmos. Dê tempo para responder e não leve o silêncio para o lado pessoal.',
  },
  A: {
    alta: 'Tende a evitar conflito e a ceder. Pergunte o que ela(e) quer de verdade: pode estar concordando só para agradar.',
    baixa: 'Tende a ser direta(o) e a discordar mais. Uma crítica dela(e) nem sempre é ataque: separe o tom do conteúdo.',
  },
  C: {
    alta: 'Tende a valorizar combinados e pontualidade. Avisar antes de mudar um plano mostra respeito.',
    baixa: 'Tende a ser mais solta(o) com horários. Lembretes leves ajudam mais que cobrança.',
  },
  S: {
    alta: 'Tende a se manter calma(o) sob pressão. Pode não mostrar quando algo incomoda: pergunte.',
    baixa: 'Tende a sentir preocupação e tristeza com mais força. Acolher antes de aconselhar e evitar surpresas ruins ajuda.',
  },
  O: {
    alta: 'Tende a gostar de novidade, arte e conversas sobre ideias. Programas diferentes e perguntas profundas aproximam.',
    baixa: 'Tende a preferir o conhecido e o prático. Conversas concretas e programas já testados funcionam melhor.',
  },
};

/** Compara o retrato com o seu resultado em Me conhecer: onde vocês são parecidos e onde podem se estranhar. */
export function compararComigo(leitura: LeituraTraco[], eu: Record<Traco, number> | null) {
  if (!eu) return null;
  const parecidos: Traco[] = [];
  const diferentes: { traco: Traco; dica: string }[] = [];
  for (const l of leitura) {
    if (l.media === null) continue;
    const d = Math.abs(l.media - eu[l.traco]);
    if (d < 0.8) parecidos.push(l.traco);
    else if (d >= 1.2) diferentes.push({ traco: l.traco, dica: TRACOS[l.traco].relacoes });
  }
  return { parecidos, diferentes };
}

export function novoRetrato(): Retrato {
  return { respostas: Array(ITENS_RETRATO.length).fill(0), pistas: {}, em: new Date() };
}

export const temRetrato = (p: Pessoa) => !!p.retrato?.respostas.some((v) => v > 0);
