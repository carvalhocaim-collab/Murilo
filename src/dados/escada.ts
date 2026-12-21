/**
 * A escada de 5 níveis de cada área (Filosofia, Psicologia, História, Sociologia, Política, Economia, Ciências).
 * Os mesmos nomes da trilha do Rascunho, medidos com o que o app já guarda:
 * 1 Vocabulário: os cartões de conceitos das aulas da área ficam firmes.
 * 2 Mapa: você fecha cada aula respondendo de novo à pergunta dela.
 * 3 Argumento: os cartões de argumentos e críticas (níveis 2 a 4) ficam firmes.
 * 4 Crítica: você escreve a objeção mais forte a um pensador da área.
 * 5 Autoria: você escreve a sua posição, usando pensadores e respondendo a uma objeção.
 * Cada degrau abre quando todos os itens do anterior já foram começados.
 */
import { aulas, type Aula, type CartaoConteudo, type Nivel } from '../conteudo';
import { firme, type Estados, type SituacaoNivel } from './srs';

export const moduloDaArea = (area: string) => `area:${area}`;
export const ESCRITA_CRITICA = 0;
export const ESCRITA_AUTORIA = 1;

/** Mesmo formato dos níveis dos módulos, para desenhar o mesmo templo. */
export type DegrauArea = SituacaoNivel;

export type Fontes = {
  estados: Estados;
  /** true se há texto salvo para (modulo, tipo, indice) */
  temTexto: (modulo: string, tipo: 'fechamento' | 'exercicio', indice?: number) => boolean;
};

export const aulasDe = (area: string): Aula[] => aulas.filter((a) => a.area === area);

export function cartoesDaArea(area: string, niveis: number[]): CartaoConteudo[] {
  return aulasDe(area).flatMap((a) => a.cartoes.filter((c) => niveis.includes(c.nivel)));
}

function porCartoes(cs: CartaoConteudo[], e: Estados) {
  const comecados = cs.filter((c) => e.has(c.id)).length;
  const feitos = cs.filter((c) => firme(e.get(c.id))).length;
  return { total: cs.length, introduzidos: comecados, firmes: feitos };
}

export function escadaDaArea(area: string, f: Fontes): DegrauArea[] {
  const lista = aulasDe(area);
  const m = moduloDaArea(area);
  const critica = f.temTexto(m, 'exercicio', ESCRITA_CRITICA) ? 1 : 0;
  const autoria = f.temTexto(m, 'exercicio', ESCRITA_AUTORIA) ? 1 : 0;
  const fechadas = lista.filter((a) => f.temTexto(`aula:${a.id}`, 'fechamento')).length;
  const brutos = [
    porCartoes(cartoesDaArea(area, [1]), f.estados),
    { total: lista.length, introduzidos: fechadas, firmes: fechadas },
    porCartoes(cartoesDaArea(area, [2, 3, 4]), f.estados),
    { total: 1, introduzidos: critica, firmes: critica },
    { total: 1, introduzidos: autoria, firmes: autoria },
  ];
  const out: DegrauArea[] = [];
  let liberado = true;
  brutos.forEach((b, i) => {
    out.push({
      nivel: (i + 1) as Nivel,
      liberado,
      ...b,
      progresso: b.total ? b.firmes / b.total : 1,
      erguido: b.total === 0 || b.firmes === b.total,
    });
    liberado = liberado && b.introduzidos === b.total;
  });
  return out;
}

/** O degrau da área é o mais alto erguido sem lacunas abaixo dele (0 = nenhum). */
export function degrauAtual(s: DegrauArea[]): number {
  let n = 0;
  for (const x of s) {
    if (!x.erguido) break;
    n = x.nivel;
  }
  return n;
}

export const COMO_SUBIR: Record<Nivel, string> = {
  1: 'Estude os cartões de conceitos das aulas. O degrau fica de pé quando eles estão firmes nas revisões, lembrados por semanas.',
  2: 'Feche cada aula respondendo de novo à pergunta dela, depois de ler. É assim que você situa cada pensador no mapa.',
  3: 'Estude os cartões de argumentos e críticas das aulas até ficarem firmes.',
  4: 'Escolha um pensador da área e escreva a objeção mais forte contra ele. Depois, como ele responderia.',
  5: 'Escreva a sua posição sobre a pergunta da área que mais importa para você, usando pelo menos dois pensadores e respondendo a uma objeção.',
};
