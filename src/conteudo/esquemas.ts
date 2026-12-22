/** Esquemas visuais das aulas, por id de aula. Os textos ficam em conteudo/esquemas/<área>.json. */
import ciencias from '../../conteudo/esquemas/ciencias.json';
import economia from '../../conteudo/esquemas/economia.json';
import filosofia from '../../conteudo/esquemas/filosofia.json';
import historia from '../../conteudo/esquemas/historia.json';
import politica from '../../conteudo/esquemas/politica.json';
import psicologia from '../../conteudo/esquemas/psicologia.json';
import sociologia from '../../conteudo/esquemas/sociologia.json';

export type ItemEsquema = { t: string; d?: string };
export const DESENHOS = ['queda', 'estufa', 'dna', 'juros', 'esquecimento'] as const;
export type Esquema = { titulo: string } & (
  | { tipo: 'fluxo' | 'ciclo' | 'camadas' | 'linha' | 'eixo'; itens: ItemEsquema[] }
  | { tipo: 'rede'; centro: string; itens: ItemEsquema[] }
  | { tipo: 'comparar'; colunas: string[]; linhas: { rotulo: string; valores: string[] }[] }
  | { tipo: 'quadro'; colunas: string[]; linhas: string[]; celulas: string[][]; destaque?: number[][]; nota?: string }
  | { tipo: 'desenho'; desenho: (typeof DESENHOS)[number]; legenda: string }
);

export const esquemas = {
  ...ciencias, ...economia, ...filosofia, ...historia, ...politica, ...psicologia, ...sociologia,
} as unknown as Record<string, Esquema[] | undefined>;
