import dados from './trilha.json';
import dadosAulas from './aulas.json';
import dadosMundo from './mundo.json';
import { CARTOES_RELACOES } from '../dados/relacoes';
import { CARTOES_TRILHA_REL } from '../dados/trilhaRelacoes';
import type { Selo } from '../dados/evidencia';
import { CARTOES_PSI, MODULO_PSI } from '../dados/psicologiaRelacoes';
import { CARTOES_DEFESA, MODULO_DEFESA } from '../dados/defesa';
import { CARTOES_CAP, MODULO_CAP } from '../dados/capacidades';
import { CARTOES_LINGUAS, ehFraseMinha } from '../dados/linguas';
import dadosEnem from './enem.json';
import dadosBrasil from './brasil.json';
import dadosDireitos from './direitos.json';
import dadosPartidos from './partidos.json';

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

/** Partes extras das aulas de história recente, que precisam de fonte com link em cada fato. */
export type Fonte = { id: string; nome: string; url: string };
export type FatoDatado = { data: string; titulo: string; texto: string; fontes: string[] };
/** Uma pergunta em disputa, com leituras de linhas diferentes. "limite" é o que pesa contra cada uma. */
export type Leituras = { pergunta: string; itens: { nome: string; quem: string; texto: string; limite: string; fontes: string[] }[] };
export type Comparacao = { tema: string; antes: string; quandoAntes: string; depois: string; quandoDepois: string; fontes: string[] };

/** Conferência de uma aula: as fontes abertas e cada trecho corrigido. */
export type RevisaoAula = {
  /** AAAA-MM-DD */
  em: string;
  fontes: { nome: string; url: string }[];
  /** fonte: endereço de uma das fontes acima; falta quando a frase foi só suavizada por não ter como provar */
  correcoes: { antes: string; depois: string; fonte?: string }[];
};

export type Aula = {
  id: string;
  area: string;
  nome: string;
  datas: string;
  /** ano de nascimento (negativo = antes de Cristo), usado na linha do tempo */
  ano: number;
  /** id da ficha do pensador na Biblioteca ("" nas aulas de tema) */
  ficha: string;
  /** aula de um tema (como Era Vargas ou Memória), não de um pensador */
  tema?: boolean;
  contexto: string[];
  pergunta: string;
  /** selo: o quanto a ideia se sustenta hoje (por enquanto, só nas aulas de Psicologia) */
  conceitos: { nome: string; explicacao: string; exemplo: string; selo?: Selo; seloNota?: string }[];
  argumento: { titulo: string; passos: string[]; fonte: string };
  criticas: { quem: string; texto: string }[];
  ligacao: string;
  leia: string;
  cartoes: CartaoConteudo[];
  /** roteiro da aula guiada pela Coruja (conteudo/guiadas; uma aula nova pode ainda não ter) */
  guiada?: Guiada;
  /** dia em que os fatos foram conferidos (só nas aulas de história recente) */
  conferido?: string;
  /** conferência dos fatos nas outras aulas, matéria por matéria */
  revisao?: RevisaoAula;
  linha?: FatoDatado[];
  comparacao?: Comparacao[];
  leituras?: Leituras[];
  /** outras páginas do app que aprofundam o assunto */
  ver?: { texto: string; rota: string }[];
  fontes?: Fonte[];
};

/** Um passo da aula guiada: um conceito, a pergunta de verificação e o que a Coruja usa para corrigir. */
export type PassoGuiado = {
  conceito: string;
  pergunta: string;
  /** o que uma boa resposta precisa conter */
  esperadas: string[];
  /** equívocos comuns e a correção de cada um */
  erros: { erro: string; correcao: string }[];
  /** a palavra-chave pedida no terceiro degrau de ajuda */
  palavra: string;
};
export type Guiada = { passos: PassoGuiado[]; pratica: { pergunta: string; esperadas: string[] } };

/** Aulas dos pensadores, em ordem cronológica. Os cartões delas entram nas revisões, mas não no templo. */
export const aulas = (dadosAulas as Aula[]).slice().sort((a, b) => a.ano - b.ano);
export const aulaPorId = new Map(aulas.map((a) => [a.id, a]));
export const cartoesDeAulas = aulas.flatMap((a) => a.cartoes);

export type Pais = {
  id: string;
  /** código numérico ISO 3166, o mesmo do mapa */
  codigo: string;
  nome: string;
  continente: string;
  resumo: string;
  porque: string[];
  linha: { ano: string; titulo: string; texto: string }[];
  conexoes: { area: string; texto: string }[];
  aulas: string[];
  leia?: string;
  cartoes: CartaoConteudo[];
  /** dados rápidos: capital, população, línguas, área… */
  ficha?: { rotulo: string; valor: string }[];
  geografia?: string[];
  capitulos?: { titulo: string; periodo: string; paragrafos: string[] }[];
  /** livros do mais fácil (1) ao mais difícil (3) */
  livros?: { titulo: string; autor: string; nivel: 1 | 2 | 3; sobre: string }[];
};

export type Marco = {
  id: string;
  /** ano para ordenar (negativo = antes de Cristo) */
  ano: number;
  /** como a data aparece, ex.: "1789" ou "c. 3200 a.C." */
  data: string;
  titulo: string;
  texto: string;
  porque: string;
  /** a primeira é a área principal; as outras são as que o marco também toca */
  areas: string[];
  paises: string[];
  aulas: string[];
};

export const paises = (dadosMundo.paises as Pais[]).slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
export const paisPorId = new Map(paises.map((p) => [p.id, p]));
export const paisPorCodigo = new Map(paises.map((p) => [p.codigo, p]));
export const marcos = dadosMundo.marcos as Marco[];
export const cartoesDePaises = paises.flatMap((p) => p.cartoes);

/** Uma pessoa que mudou a história: a sub-história de um momento ou de um país. */
export type Pessoa = {
  id: string;
  nome: string;
  vida: string;
  paises: string[];
  areas: string[];
  papel: string;
  historia: string[];
  mudou: string;
  marcos: string[];
  aulas: string[];
  cartoes: CartaoConteudo[];
};
export const pessoas = ((dadosMundo as { pessoas: Pessoa[] }).pessoas).slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
export const pessoaPorId = new Map(pessoas.map((p) => [p.id, p]));
export const pessoasDoMarco = (id: string) => pessoas.filter((p) => p.marcos.includes(id));
export const pessoasDoPais = (id: string) => pessoas.filter((p) => p.paises.includes(id));
export const cartoesDePessoas = pessoas.flatMap((p) => p.cartoes);

/** Um tema de Brasil hoje: números com fonte, causas, soluções de lados diferentes e a proposta do estudante. */
export type TemaBrasil = {
  id: string;
  titulo: string;
  pergunta: string;
  /** a matéria em que o estudo conta */
  area: string;
  /** dia em que os números foram conferidos (AAAA-MM-DD) */
  conferido: string;
  resumo: string;
  numeros: { valor: string; texto: string; ano: string; fonte: string }[];
  cuidado: string;
  cuidadoFontes?: string[];
  causas: { tipo: 'fato' | 'debate'; titulo: string; texto: string; fonte?: string }[];
  /** selo: o quanto as pesquisas apoiam que a medida funciona, não se ela é justa */
  solucoes: { nome: string; quem: string; ideia: string; selo: Selo; evidencia: string; custo: string; critica: string; fontes: string[] }[];
  intervencao: { pergunta: string; dica: string };
  /** mudança recente na lei, ainda sem resultado medido */
  recente?: { texto: string; fonte: string };
  ligacoes: { aulas: string[]; temas: string[] };
  cartoes: CartaoConteudo[];
  fontes: Fonte[];
};
export const temasBrasil = dadosBrasil as TemaBrasil[];
export const temaBrasilPorId = new Map(temasBrasil.map((t) => [t.id, t]));
export const cartoesDoBrasil = temasBrasil.flatMap((t) => t.cartoes);

/** Uma lei explicada: o que diz, por que existe, exemplos, limites e como usar. */
export type LeiExplicada = {
  id: string;
  nome: string;
  norma: string;
  /** quando a regra mudou há pouco, o que o leitor precisa saber */
  nova?: string;
  diz: string;
  porque: string;
  exemplos: { caso: string; vale: string }[];
  limites: string;
  usar: string[];
  fontes: string[];
};
export type TemaDireito = {
  id: string;
  /** "dever": o que a lei proíbe ou obriga. "direito": o que a pessoa pode exigir */
  tipo: 'direito' | 'dever';
  titulo: string;
  pergunta: string;
  /** dia em que as leis foram conferidas (AAAA-MM-DD) */
  conferido: string;
  resumo: string;
  leis: LeiExplicada[];
  debate: { pergunta: string; lados: { nome: string; texto: string }[]; pensar: string; fontes: string[] };
  ligacoes: { aulas: string[]; temas: string[] };
  cartoes: CartaoConteudo[];
};
export type Cargo = {
  id: string; nome: string; nivel: string; poder: string; chega: string; tempo: string;
  faz: string[]; naoFaz: string; recente?: string; debate?: string; fontes: string[];
};
type Rotulo = { nome: string; texto: string };
export type Direitos = {
  temas: TemaDireito[];
  poderes: { conferido: string; cargos: Cargo[]; quem: { situacao: string; opcoes: string[]; certa: string; porque: string }[]; cartoes: CartaoConteudo[] };
  comoFunciona: {
    conferido: string; piramide: Rotulo[]; caminho: { passo: string; texto: string; exemplo: string }[]; ler: Rotulo[]; regras: Rotulo[];
    escola: { titulo: string; texto: string[]; debate: string; fontes: string[] }; fontes: string[]; cartoes: CartaoConteudo[];
  };
  judiciario: {
    conferido: string; tipos: Rotulo[]; ramos: Rotulo[]; degraus: Rotulo[]; quem: Rotulo[];
    caminho: { passo: string; texto: string; exemplo: string }[]; palavras: Rotulo[]; fontes: string[]; cartoes: CartaoConteudo[];
  };
  /** "Aconteceu comigo": leva da situação à lei, no formato tema/lei */
  situacoes: { texto: string; ir: string }[];
  fontes: Record<string, { nome: string; url: string }>;
};
export const direitos = dadosDireitos as Direitos;
export const temaDireitoPorId = new Map(direitos.temas.map((t) => [t.id, t]));
export const cargoPorId = new Map(direitos.poderes.cargos.map((c) => [c.id, c]));
export const cartoesDeDireitos = [...direitos.temas.flatMap((t) => t.cartoes), ...direitos.poderes.cartoes, ...direitos.comoFunciona.cartoes, ...direitos.judiciario.cartoes];

type ComFonte = { texto: string; fontes: string[] };
type NomeComFonte = ComFonte & { nome: string };
/** Em que pé está um caso. Os rótulos e explicações ficam em src/dados/partidos.ts. */
export type SituacaoCaso = 'condenacao' | 'denuncia' | 'investigacao' | 'absolvicao' | 'anulada' | 'arquivada' | 'prescrita' | 'punicao' | 'acordo' | 'recurso';
export type Partido = {
  id: string; sigla: string; nome: string; numero: number; registro: number;
  deputados: number; senadores: number;
  /** Fundo Eleitoral de 2026, em milhões de reais */
  fundo: number;
  /** média dos cientistas políticos em 2018: 0 é esquerda, 10 é direita. null: o partido não existia */
  nota: number | null;
  /** quando a nota é de um nome antigo ou dos partidos que se juntaram */
  notaDe?: string;
  origem: ComFonte; diz: ComFonte; em2026: string;
  casos: (ComFonte & { status: SituacaoCaso; titulo: string })[];
  /** compara o que o partido diz com o que fez, e deixa uma pergunta */
  cobrar: ComFonte;
  federacao?: string;
  agora?: ComFonte;
};
/** Votos por partido, sempre [sim, não]. */
export type VotacaoPartidos = {
  id: string; data: string; nome: string; oque: string; sim: string; nao: string; total: number[];
  votos: Record<string, number[]>;
  /** partidos que já não existem */
  outros: { nome: string; votos: number[] }[];
  fontes: string[]; repare?: string; depois?: string;
  ver?: { texto: string; rota: string };
};
/** Doações de pessoas na campanha, em milhões de reais: ao partido e aos candidatos dele. */
export type DoacoesPartido = { partido: number; candidatos: number; pessoas: number; maiores: { nome: string; valor: number }[] };
export type DadosPartidos = {
  conferido: string;
  partidos: Partido[];
  semDeputado: { id: string; sigla: string; numero: number; nota: number | null; notaDe?: string; texto: string; fontes: string[]; fundo: number }[];
  votacoes: VotacaoPartidos[];
  votacoesSenado: VotacaoPartidos[];
  doacoes: { conferido: string; porPartido: Record<string, DoacoesPartido>; fontes: string[] };
  juntos: (ComFonte & { titulo: string; data: string })[];
  comoFunciona: NomeComFonte[];
  dinheiro: NomeComFonte[];
  polarizacao: {
    numeros: (ComFonte & { valor: string; ano: string })[];
    imagina: ComFonte & { limite: string; itens: { de: string; por: string; frase: string; real: number; imaginado: number }[] };
    ideia: { titulo: string; texto: string[]; fontes: string[] };
    leituras: (NomeComFonte & { limite: string })[];
    historia: (ComFonte & { titulo: string; parecido: string; diferente: string })[];
    melhora: ComFonte;
  };
  julgar: { passos: Rotulo[]; pergunta: string };
  cartoes: CartaoConteudo[];
  fontes: Fonte[];
};
export const dadosDosPartidos = dadosPartidos as unknown as DadosPartidos;
export const partidoPorId = new Map(dadosDosPartidos.partidos.map((p) => [p.id, p]));

export const moduloPorId = new Map(modulos.map((m) => [m.id, m]));
export const cartaoPorId = new Map<string, CartaoConteudo>([...cartoes, ...cartoesDeAulas, ...cartoesDePaises, ...cartoesDePessoas, ...cartoesDoBrasil, ...cartoesDeDireitos, ...dadosDosPartidos.cartoes, ...CARTOES_RELACOES, ...CARTOES_TRILHA_REL, ...CARTOES_PSI, ...CARTOES_DEFESA, ...CARTOES_CAP, ...CARTOES_LINGUAS].map((c) => [c.id, c]));
/** Cartões da trilha (os que erguem o templo), sem os das aulas, dos países, das pessoas, de Brasil hoje, de Direitos, de Relações, de Capacidades e de Línguas. */
export const ehCartaoDaTrilha = (id: string) => !id.startsWith('p.') && !id.startsWith('g.') && !id.startsWith('h.') && !id.startsWith('b.') && !id.startsWith('d.') && !id.startsWith('r.') && !id.startsWith('c.') && !id.startsWith('l.');
/** O país de onde veio um cartão, se ele for de país. */
export const paisDoCartao = (c: CartaoConteudo) =>
  c.modulo.startsWith('pais:') ? paisPorId.get(c.modulo.slice(5)) : undefined;
/** A pessoa de onde veio um cartão, se ele for de uma pessoa da história. */
export const pessoaDoCartao = (c: CartaoConteudo) =>
  c.modulo.startsWith('pessoa:') ? pessoaPorId.get(c.modulo.slice(7)) : undefined;
/** O tema de Brasil hoje de onde veio um cartão, se ele for de lá. */
export const temaBrasilDoCartao = (c: CartaoConteudo) =>
  c.modulo.startsWith('brasil:') ? temaBrasilPorId.get(c.modulo.slice(7)) : undefined;
/** O nome da parte de Direitos de onde veio um cartão, se ele for de lá. */
/** Páginas de Política que ficam em conteudo/direitos, mas não são temas de lei. */
const NOME_DA_POLITICA: Record<string, string> = { poderes: 'Quem faz o quê', leis: 'Como a lei funciona', judiciario: 'Como a Justiça funciona', partidos: 'Os partidos' };
export const direitoDoCartao = (c: CartaoConteudo) => {
  if (!c.modulo.startsWith('direito:')) return undefined;
  const id = c.modulo.slice(8);
  return NOME_DA_POLITICA[id] ?? temaDireitoPorId.get(id)?.titulo;
};
/** A aula de onde veio um cartão, se ele for de aula. */
export const aulaDoCartao = (c: CartaoConteudo) =>
  c.modulo.startsWith('aula:') ? aulaPorId.get(c.modulo.slice(5)) : undefined;

export const NIVEIS: { nivel: Nivel; nome: string; parte: string; descricao: string }[] = [
  { nivel: 1, nome: 'Vocabulário', parte: 'o alicerce', descricao: 'Explicar com suas palavras os conceitos centrais do módulo.' },
  { nivel: 2, nome: 'Mapa', parte: 'as colunas', descricao: 'Situar os autores e as posições diante da pergunta central.' },
  { nivel: 3, nome: 'Argumento', parte: 'a viga', descricao: 'Reconstruir as críticas que as teorias recebem.' },
  { nivel: 4, nome: 'Crítica', parte: 'o frontão', descricao: 'Avaliar as tensões entre a tradição e o Rascunho.' },
  { nivel: 5, nome: 'Autoria', parte: 'a estátua', descricao: 'Escrever os exercícios do módulo com a sua própria posição.' },
];

/** Perguntas de nível 3 e 4 foram escritas a partir da trilha e ainda esperam revisão de Murilo. */
export const perguntaARevisar = (c: CartaoConteudo) =>
  c.nivel === 3 || c.nivel === 4 || !!aulaDoCartao(c) || !!paisDoCartao(c) || !!pessoaDoCartao(c) || !!temaBrasilDoCartao(c) || !!direitoDoCartao(c) || c.modulo === MODULO_PSI || c.modulo === MODULO_DEFESA || c.modulo === MODULO_CAP || (c.modulo.startsWith('lingua:') && !ehFraseMinha(c.id));

// ---- ENEM ----

export type AreaEnem = 'linguagens' | 'humanas' | 'natureza' | 'matematica';
export const AREAS_ENEM: { id: AreaEnem; nome: string; resumo: string }[] = [
  { id: 'matematica', nome: 'Matemática', resumo: '45 questões, no 2º dia' },
  { id: 'natureza', nome: 'Ciências da Natureza', resumo: '45 questões, no 2º dia' },
  { id: 'linguagens', nome: 'Linguagens', resumo: '45 questões e a redação, no 1º dia' },
  { id: 'humanas', nome: 'Ciências Humanas', resumo: '45 questões, no 1º dia' },
];
export type DisciplinaEnem =
  | 'historia' | 'geografia' | 'filosofia' | 'sociologia'
  | 'portugues' | 'literatura' | 'ingles'
  | 'biologia' | 'fisica' | 'quimica'
  | 'matematica';
export const DISCIPLINAS_ENEM: { id: DisciplinaEnem; nome: string; area: AreaEnem }[] = [
  { id: 'historia', nome: 'História', area: 'humanas' },
  { id: 'geografia', nome: 'Geografia', area: 'humanas' },
  { id: 'filosofia', nome: 'Filosofia', area: 'humanas' },
  { id: 'sociologia', nome: 'Sociologia', area: 'humanas' },
  { id: 'portugues', nome: 'Português', area: 'linguagens' },
  { id: 'literatura', nome: 'Literatura e artes', area: 'linguagens' },
  { id: 'ingles', nome: 'Inglês', area: 'linguagens' },
  { id: 'biologia', nome: 'Biologia', area: 'natureza' },
  { id: 'fisica', nome: 'Física', area: 'natureza' },
  { id: 'quimica', nome: 'Química', area: 'natureza' },
  { id: 'matematica', nome: 'Matemática', area: 'matematica' },
];
export type TemaEnem = {
  id: string;
  disciplina: DisciplinaEnem;
  titulo: string;
  peso: string;
  competencia: string;
  comoCai: string;
  saber: string[];
  armadilhas: string[];
  /** exemplo resolvido, mostrado passo a passo */
  exemplo?: { problema: string; passos: { faz: string; porque: string }[]; resposta: string };
  ligacoes: { marcos: string[]; pessoas: string[]; paises: string[]; aulas: string[]; /** degraus de matemática */ capacidades?: string[] };
};
export type QuestaoEnem = {
  id: string;
  tema: string;
  texto: string;
  fonte: string;
  enunciado: string;
  alternativas: string[];
  correta: number;
  explicacao: string;
  /** de que prova do Inep a questão saiu; sem isso, foi escrita para treino */
  oficial?: { ano: number; numero: number; caderno: string };
  /** figura da prova, em public/, com a descrição para quem não vê */
  imagem?: { arquivo: string; descricao: string };
};
export const temasEnem = dadosEnem.temas as TemaEnem[];
export const temaEnemPorId = new Map(temasEnem.map((t) => [t.id, t]));
export const questoesEnem = dadosEnem.questoes as QuestaoEnem[];
export const questaoEnemPorId = new Map(questoesEnem.map((q) => [q.id, q]));
const areaDaDisciplina = new Map(DISCIPLINAS_ENEM.map((d) => [d.id, d.area]));
export const areaDoTemaEnem = (id: string): AreaEnem => areaDaDisciplina.get(temaEnemPorId.get(id)!.disciplina)!;
/** As questões de uma área: as oficiais primeiro. */
export const questoesDaAreaEnem = (area: AreaEnem) =>
  questoesEnem.filter((q) => areaDoTemaEnem(q.tema) === area).sort((a, b) => Number(!!b.oficial) - Number(!!a.oficial));
/** Temas do ENEM que usam um momento, para marcar "cai no ENEM". */
export const temasDoMarco = (id: string) => temasEnem.filter((t) => t.ligacoes.marcos.includes(id));
