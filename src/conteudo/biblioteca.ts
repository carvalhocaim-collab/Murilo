import dados from './biblioteca.json';

export type Pensador = { id: string; nome: string; biografia: string; ideia: string; ligacao: string; cuidados: string[] };
export type Livro = { id: string; nivel: number; titulo: string; autor: string; edicao: string; porque: string };
export type Area = {
  id: string;
  numero: number;
  nome: string;
  intro: string;
  pensadores: Pensador[];
  leituras: Livro[];
  criticas: string[];
  fontes: string;
};

// A tabela dos níveis do guia já aparece em Método; aqui ficam o texto e as listas.
export const introBiblioteca = (dados.intro as string[]).filter(
  (l) => !l.startsWith('|') && l !== 'Os cinco níveis e o tipo de livro de cada um',
);
export const areas = dados.areas as Area[];
export const planoAnual = dados.plano as { mes: number; foco: string; leituras: string; nivel: number }[];
export const dialogos = dados.dialogos as { conceito: string; pensadores: string; porque: string }[];
export const comecarSemana = dados.comecar as string[];

export const areaPorId = new Map(areas.map((a) => [a.id, a]));
export const livroPorId = new Map(areas.flatMap((a) => a.leituras.map((l) => [l.id, { ...l, area: a }] as const)));
