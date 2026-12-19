import dados from './trilha.json';

export type Rotulado = { rotulo: string; texto: string };
export type Conceito = { nome: string; disciplina: string; definicao: string };
export type Bloco = { titulo: string; paragrafos: string[]; itens: string[] };
export type Etapa = { numero: number; nome: string; subtitulo: string };
export type Nivel = 1 | 2 | 3 | 4 | 5;

export type Modulo = {
  id: string;
  numero: number;
  titulo: string;
  livro: string;
  etapa: number;
  disciplinas: string;
  perguntaCurta: string;
  pergunta: string;
  sentencas: string;
  conceitos: Conceito[];
  autores: Rotulado[];
  evidencias: string[];
  criticas: string[];
  tensoes: string[];
  exercicios: Rotulado[];
};

export type CartaoConteudo = {
  id: string;
  modulo: string;
  nivel: Nivel;
  frente: string;
  verso: string;
};

export const introducao = dados.introducao as Bloco[];
export const mapaIntro = dados.mapaIntro as string;
export const etapas = dados.etapas as Etapa[];
export const modulos = dados.modulos as Modulo[];
export const cartoes = dados.cartoes as CartaoConteudo[];
export const bibliografia = dados.bibliografia as Bloco[];

export const moduloPorId = new Map(modulos.map((m) => [m.id, m]));
export const cartaoPorId = new Map(cartoes.map((c) => [c.id, c]));

export const NIVEIS: { nivel: Nivel; nome: string; parte: string; descricao: string }[] = [
  { nivel: 1, nome: 'Vocabulário', parte: 'o alicerce', descricao: 'Explicar com suas palavras os conceitos centrais do módulo.' },
  { nivel: 2, nome: 'Mapa', parte: 'as colunas', descricao: 'Situar os autores e as posições diante da pergunta central.' },
  { nivel: 3, nome: 'Argumento', parte: 'a viga', descricao: 'Reconstruir as críticas que as teorias recebem.' },
  { nivel: 4, nome: 'Crítica', parte: 'o frontão', descricao: 'Avaliar as tensões entre a tradição e o Rascunho.' },
  { nivel: 5, nome: 'Autoria', parte: 'a estátua', descricao: 'Escrever os exercícios do módulo com a sua própria posição.' },
];

/** Perguntas de nível 3 e 4 foram escritas a partir da trilha e ainda esperam revisão de Murilo. */
export const perguntaARevisar = (c: CartaoConteudo) => c.nivel === 3 || c.nivel === 4;
