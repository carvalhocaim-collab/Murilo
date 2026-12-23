// O professor de línguas: aula do dia, exercícios variados, diário corrigido,
// caderno de erros e conversas com missão. Lógica pura, para poder ser testada.
// Escrito pelo Claude em dezembro de 2026, ainda a revisar.
import type { CartaoConteudo } from '../../conteudo';
import type { Escrita } from '../db';
import type { Mensagem } from '../ia';
import type { IdLingua } from './conteudo';
import type { Exemplo, Licao } from './curso';

export const INDICE_EXERCICIOS = 5;
export const INDICE_DIARIO = 6;
export const INDICE_ERRO = 7;
export const INDICE_MISSAO = 8;
/** textos lidos até o fim (ver inglesDoDia.ts) */
export const INDICE_LEITURA = 9;

const MODULO = 'linguas';
const nomeDa = (l: IdLingua) => (l === 'en' ? 'inglês' : 'russo');

function ler<T>(texto: string): T | null {
  try {
    return JSON.parse(texto) as T;
  } catch {
    return null;
  }
}

/** Os registros válidos de um tipo, do mais antigo ao mais novo; os estragados são ignorados. */
export function registros<T extends { lingua: IdLingua }>(escritas: Escrita[], indice: number, valido: (x: T) => boolean = () => true) {
  return escritas
    .filter((e) => e.modulo === MODULO && e.tipo === 'questionario' && e.indice === indice)
    .map((e) => ({ e, x: ler<T>(e.texto) }))
    .filter((p): p is { e: Escrita; x: T } => !!p.x && (p.x.lingua === 'en' || p.x.lingua === 'ru') && valido(p.x))
    .map(({ e, x }) => ({ ...x, id: e.id ?? e.em.getTime(), em: e.em }))
    .sort((a, b) => a.em.getTime() - b.em.getTime());
}

const mesmoDia = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// ---- Conferir respostas ----

const CONTRACOES: [RegExp, string][] = [
  [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'], [/n't\b/g, ' not'],
  [/'m\b/g, ' am'], [/'re\b/g, ' are'], [/'ll\b/g, ' will'], [/'ve\b/g, ' have'], [/'d\b/g, ' would'],
];

/** Deixa uma resposta comparável: sem maiúsculas, acentos de tônica, pontuação e contrações do inglês. */
export function normalizar(t: string) {
  let s = t.normalize('NFD').replace(/\u0301/g, '').normalize('NFC').toLowerCase().replace(/[’`´]/g, "'").replace(/ё/g, 'е');
  for (const [re, por] of CONTRACOES) s = s.replace(re, por);
  return s.replace(/[.,!?;:¿¡"«»—–()]/g, ' ').replace(/\s+/g, ' ').trim();
}

export const conferir = (resposta: string, certa: string) => normalizar(resposta) === normalizar(certa);

/** As palavras de uma frase, sem a pontuação do fim (para ordenar). */
export const palavrasDe = (t: string) => t.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);

// ---- Exercícios variados ----

export type TipoExercicio = 'escolher' | 'ordenar' | 'completar' | 'ditado';
export type Exercicio =
  | { tipo: 'escolher'; pt: string; alvo: string; opcoes: string[] }
  | { tipo: 'ordenar'; pt: string; alvo: string; pecas: string[] }
  | { tipo: 'completar'; pt: string; alvo: string; antes: string; depois: string; falta: string; opcoes: string[] }
  | { tipo: 'ditado'; pt: string; alvo: string };

export const NOMES_EXERCICIO: Record<TipoExercicio, string> = {
  escolher: 'Escolha a tradução',
  ordenar: 'Monte a frase',
  completar: 'Complete a frase',
  ditado: 'Ouça e escreva',
};

function embaralhar<T>(xs: T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Sorteia n itens diferentes de uma lista, sem repetir o texto (comparado já normalizado). */
function distintos(xs: string[], n: number, evitar: string[], r: () => number) {
  const vistos = new Set(evitar.map(normalizar));
  const out: string[] = [];
  for (const x of embaralhar(xs, r)) {
    const k = normalizar(x);
    if (!k || vistos.has(k)) continue;
    vistos.add(k);
    out.push(x);
    if (out.length === n) break;
  }
  return out;
}

/** A palavra que some no "complete": a mais longa que não seja nome próprio nem número. */
function palavraParaLacuna(alvo: string, r: () => number) {
  const ps = palavrasDe(alvo).map((p, i) => ({ p: p.replace(/[,;:]+$/, ''), i }));
  const boas = ps.filter(({ p, i }) => p.length >= 2 && !/\d/.test(p) && (i === 0 || !/^[A-ZА-ЯЁ]/.test(p)));
  if (!boas.length) return null;
  const maior = Math.max(...boas.map((b) => [...b.p].length));
  const candidatas = boas.filter((b) => [...b.p].length >= Math.min(maior, 3));
  return candidatas[Math.floor(r() * candidatas.length)];
}

/**
 * Monta uma série de exercícios a partir das frases de uma lição.
 * Os tipos se alternam; o ditado só entra quando há voz para ler a frase.
 * As opções erradas vêm das outras frases e palavras da mesma língua.
 */
export function montarExercicios(
  frases: Exemplo[],
  outras: Exemplo[],
  opcoes: { quantos?: number; comVoz?: boolean; r?: () => number } = {},
): Exercicio[] {
  const { quantos = 10, comVoz = true, r = Math.random } = opcoes;
  const base = frases.filter((f) => f.alvo.trim() && f.pt.trim());
  if (!base.length) return [];
  const todas = [...base, ...outras];
  const vocab = [...new Set(todas.flatMap((f) => palavrasDe(f.alvo).map((p) => p.replace(/[,;:]+$/, ''))))];
  const tipos: TipoExercicio[] = comVoz ? ['escolher', 'ordenar', 'completar', 'ditado'] : ['escolher', 'ordenar', 'completar'];
  const ordem = embaralhar(base, r);
  const out: Exercicio[] = [];
  for (let i = 0; i < quantos; i++) {
    const f = ordem[i % ordem.length];
    let tipo = tipos[i % tipos.length];
    if (tipo === 'ordenar' && palavrasDe(f.alvo).length < 3) tipo = 'escolher';
    if (tipo === 'completar') {
      const lac = palavraParaLacuna(f.alvo, r);
      const ps = palavrasDe(f.alvo);
      if (lac) {
        const antes = ps.slice(0, lac.i).join(' ');
        const resto = ps.slice(lac.i + 1).join(' ');
        const sufixo = ps[lac.i].slice(lac.p.length); // vírgula grudada na palavra
        const fim = f.alvo.match(/[.!?]+$/)?.[0] ?? '';
        const erradas = distintos(vocab, 3, [lac.p], r);
        out.push({
          tipo, pt: f.pt, alvo: f.alvo, antes, depois: `${sufixo}${resto ? ` ${resto}` : ''}${fim}`, falta: lac.p,
          opcoes: embaralhar([lac.p, ...erradas], r),
        });
        continue;
      }
      tipo = 'escolher';
    }
    if (tipo === 'ordenar') {
      const pecas = palavrasDe(f.alvo);
      let mistura = embaralhar(pecas, r);
      for (let k = 0; k < 5 && mistura.join(' ') === pecas.join(' '); k++) mistura = embaralhar(pecas, r);
      out.push({ tipo, pt: f.pt, alvo: f.alvo, pecas: mistura });
    } else if (tipo === 'ditado') {
      out.push({ tipo, pt: f.pt, alvo: f.alvo });
    } else {
      const erradas = distintos(todas.map((x) => x.alvo), 3, [f.alvo], r);
      out.push({ tipo: 'escolher', pt: f.pt, alvo: f.alvo, opcoes: embaralhar([f.alvo, ...erradas], r) });
    }
  }
  return out;
}

export type ResultadoExercicios = { lingua: IdLingua; licao: string; acertos: number; total: number };

export function resultadosExercicios(escritas: Escrita[], l: IdLingua) {
  return registros<ResultadoExercicios>(escritas, INDICE_EXERCICIOS, (x) => x.total > 0).filter((x) => x.lingua === l);
}

// ---- Caderno de erros ----

export type Erro = { lingua: IdLingua; errado: string; certo: string; explicacao: string; origem: string };

export function errosDoCaderno(escritas: Escrita[], l?: IdLingua) {
  return registros<Erro>(escritas, INDICE_ERRO, (x) => !!x.certo?.trim() && !!x.errado?.trim())
    .filter((x) => !l || x.lingua === l)
    .map((x) => ({ ...x, cartao: `l.${x.lingua}.erro-${x.id}` }));
}

/** Cada erro corrigido vira um cartão: a frase errada na frente, a certa e a regra no verso. */
export function cartoesDeErros(escritas: Escrita[]): CartaoConteudo[] {
  return errosDoCaderno(escritas).map((x) => ({
    id: x.cartao,
    modulo: `lingua:${x.lingua}`,
    nivel: 1,
    frente: `Corrija em ${nomeDa(x.lingua)}: "${x.errado.trim()}"`,
    verso: `${x.certo.trim()}${x.explicacao.trim() ? `\n${x.explicacao.trim()}` : ''}${x.origem ? `\nDe: ${x.origem}` : ''}`,
  }));
}

export const ehErro = (id: string) => /^l\.(en|ru)\.erro-/.test(id);

/** Lê as linhas "errado → certo: explicação" que a IA escreve na correção da conversa. */
export function errosDaCorrecao(texto: string): { errado: string; certo: string; explicacao: string }[] {
  const out: { errado: string; certo: string; explicacao: string }[] = [];
  for (const linha of texto.split('\n')) {
    const l = linha.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').replace(/\*\*/g, '').trim();
    const m = l.match(/^(.+?)\s*(?:→|->)\s*(?:forma certa:\s*)?(.+?)(?::\s+(.+))?$/i);
    if (!m) continue;
    const limpar = (s: string) => s.trim().replace(/^["“'«]+|["”'»]+$/g, '').trim();
    const errado = limpar(m[1]);
    const certo = limpar(m[2]);
    if (errado && certo && normalizar(errado) !== normalizar(certo)) out.push({ errado, certo, explicacao: (m[3] ?? '').trim() });
  }
  return out;
}

// ---- Diário corrigido ----

export type CorrecaoDiario = {
  frases: { original: string; certa: string; explicacao: string }[];
  comentario: string;
};
export type EntradaDiario = { lingua: IdLingua; texto: string; correcao: CorrecaoDiario | null };

export function diarioDe(escritas: Escrita[], l: IdLingua) {
  return registros<EntradaDiario>(escritas, INDICE_DIARIO, (x) => !!x.texto?.trim()).filter((x) => x.lingua === l);
}

export const TEMAS_DIARIO: Record<IdLingua, string[]> = {
  en: [
    'O que você fez hoje (use o passado: I went, I studied…).',
    'Descreva o seu quarto ou a sua casa (there is, there are).',
    'Do que você gosta e do que não gosta (I like, I don\'t like).',
    'O que você vai fazer amanhã (I am going to…).',
    'Uma pessoa importante para você: como ela é?',
    'Uma ideia de filosofia que você estudou, em frases simples.',
    'A sua rotina de estudo (every day, usually, sometimes).',
  ],
  ru: [
    'Apresente-se: nome, cidade, o que estuda (Меня́ зову́т…, Я из…).',
    'O que tem no seu quarto (Здесь есть…, Это…).',
    'Do que você gosta (Я люблю́…, Мне нра́вится…).',
    'Onde você está e onde mora (Я в…, Я живу́ в…).',
    'O que você fez ontem (Я чита́л, Я смотре́л…).',
  ],
};

export function pedidoCorrecaoDiario(l: IdLingua, nivel: string, texto: string) {
  const nome = nomeDa(l);
  return [
    `Você é professor de ${nome} num app de estudos. O aluno é brasileiro, fala português e está no nível ${nivel}. Ele escreveu este diário curto em ${nome}:`,
    '"""',
    texto.trim(),
    '"""',
    'Corrija frase por frase. Responda só com um JSON neste formato:',
    '{"frases":[{"original":"frase como ele escreveu","certa":"a frase corrigida, natural e no nível dele","explicacao":"em português, a regra do erro em uma linha; vazio se estava certa"}],"comentario":"2 ou 3 frases em português: o que ele já faz bem e a UMA coisa mais importante para treinar"}',
    'Regras: inclua todas as frases, também as certas (com "certa" igual à original e "explicacao" vazia). Não reescreva o estilo dele se estiver correto. Não elogie frase errada.',
    l === 'ru' ? 'Em russo, marque a sílaba tônica com acento agudo nas frases certas (por exemplo, спаси́бо).' : 'Se usar uma palavra nova na correção, explique-a em português.',
    'Se uma frase estiver em português, mostre em "certa" como dizê-la em ' + nome + ' e explique.',
  ].join('\n');
}

/** Confere o JSON da IA e descarta o que vier quebrado. */
export function lerCorrecaoDiario(x: unknown): CorrecaoDiario | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as { frases?: unknown; comentario?: unknown };
  if (!Array.isArray(o.frases)) return null;
  const frases = o.frases
    .filter((f): f is Record<string, unknown> => !!f && typeof f === 'object')
    .map((f) => ({ original: String(f.original ?? '').trim(), certa: String(f.certa ?? '').trim(), explicacao: String(f.explicacao ?? '').trim() }))
    .filter((f) => f.original && f.certa);
  if (!frases.length) return null;
  return { frases, comentario: String(o.comentario ?? '').trim() };
}

/** As frases que tinham erro: as que viram cartões no caderno. */
export const errosDoDiario = (c: CorrecaoDiario) =>
  c.frases.filter((f) => normalizar(f.original) !== normalizar(f.certa)).map((f) => ({ errado: f.original, certo: f.certa, explicacao: f.explicacao }));

// ---- Conversas com missão ----

export type Missao = {
  id: string;
  lingua: IdLingua;
  etapa: number;
  titulo: string;
  /** a cena, em português, para o aluno */
  cena: string;
  /** quem a IA interpreta */
  papel: string;
  /** o que o aluno precisa conseguir na conversa */
  objetivos: string[];
  /** a primeira fala da IA, na língua */
  abertura: string;
  /** palavras e frases que ajudam */
  ajuda: string[];
};

export const MISSOES: Missao[] = [
  {
    id: 'cafe', lingua: 'en', etapa: 1, titulo: 'Pedir um café',
    cena: 'Você está numa cafeteria em Londres. Peça uma bebida e algo para comer, e pergunte o preço.',
    papel: 'atendente simpático de uma cafeteria em Londres', abertura: 'Hi there! What can I get you?',
    objetivos: ['Pedir uma bebida', 'Pedir algo para comer', 'Perguntar quanto custa', 'Agradecer e se despedir'],
    ajuda: ['I would like a coffee, please.', 'Can I have a muffin?', 'How much is it?', 'Thank you! Bye!'],
  },
  {
    id: 'apresentar', lingua: 'en', etapa: 1, titulo: 'Conhecer alguém',
    cena: 'Num encontro de troca de idiomas, uma pessoa puxa conversa com você.',
    papel: 'estudante canadense num encontro de troca de idiomas, curioso sobre o Brasil', abertura: 'Hi! I\'m Sam. What\'s your name?',
    objetivos: ['Dizer seu nome', 'Dizer de onde você é', 'Dizer o que você estuda ou faz', 'Fazer uma pergunta para a outra pessoa'],
    ajuda: ['My name is…', 'I am from Brazil.', 'I study philosophy.', 'What about you?'],
  },
  {
    id: 'caminho', lingua: 'en', etapa: 2, titulo: 'Perguntar o caminho',
    cena: 'Você está perdido em Nova York e precisa chegar à estação de metrô.',
    papel: 'pessoa que mora em Nova York, andando na rua', abertura: 'You look lost. Can I help you?',
    objetivos: ['Dizer para onde quer ir', 'Entender a direção (esquerda, direita, em frente)', 'Perguntar se é longe', 'Agradecer'],
    ajuda: ['Where is the subway station?', 'Is it far?', 'Turn left / turn right', 'Go straight.'],
  },
  {
    id: 'hotel', lingua: 'en', etapa: 2, titulo: 'Check-in no hotel',
    cena: 'Você chega ao hotel com uma reserva de 3 noites.',
    papel: 'recepcionista de hotel', abertura: 'Good evening! Welcome. Do you have a reservation?',
    objetivos: ['Dizer que tem reserva e o seu nome', 'Confirmar o número de noites', 'Perguntar a hora do café da manhã', 'Pedir a senha do Wi-Fi'],
    ajuda: ['I have a reservation for three nights.', 'What time is breakfast?', 'What is the Wi-Fi password?'],
  },
  {
    id: 'fim-de-semana', lingua: 'en', etapa: 3, titulo: 'Contar o fim de semana',
    cena: 'Na segunda-feira, um colega pergunta como foi o seu fim de semana.',
    papel: 'colega de estudo, simpático e curioso', abertura: 'Hey! How was your weekend?',
    objetivos: ['Contar duas coisas que você fez (no passado)', 'Dizer se gostou e por quê', 'Perguntar sobre o fim de semana dele'],
    ajuda: ['I went to…', 'I watched…', 'It was fun because…', 'What did you do?'],
  },
  {
    id: 'combinar', lingua: 'en', etapa: 3, titulo: 'Combinar um programa',
    cena: 'Você quer chamar um amigo para estudar juntos ou ir ao cinema neste fim de semana.',
    papel: 'amigo ocupado, que só tem uma tarde livre', abertura: 'Hey, what\'s up?',
    objetivos: ['Fazer o convite', 'Combinar o dia e a hora', 'Combinar o lugar', 'Confirmar o combinado'],
    ajuda: ['Do you want to…?', 'Are you free on Saturday?', 'How about at 3 pm?', 'See you there!'],
  },
  {
    id: 'opiniao', lingua: 'en', etapa: 4, titulo: 'Dar uma opinião',
    cena: 'Numa aula on-line, o professor pergunta o que você acha das redes sociais.',
    papel: 'professor de inglês que faz perguntas abertas e discorda um pouco para puxar conversa', abertura: 'So, what do you think about social media? Is it good or bad?',
    objetivos: ['Dar sua opinião com "I think"', 'Dar um motivo com "because"', 'Dar um exemplo', 'Responder quando ele discordar'],
    ajuda: ['I think that…', 'because…', 'For example,…', 'I see your point, but…'],
  },
  {
    id: 'entrevista', lingua: 'en', etapa: 5, titulo: 'Entrevista curta',
    cena: 'Você está numa entrevista para um intercâmbio de estudos.',
    papel: 'entrevistador de um programa de intercâmbio, educado e objetivo', abertura: 'Thank you for coming. Could you tell me a little about yourself?',
    objetivos: ['Falar de você e dos seus estudos', 'Explicar por que quer o intercâmbio', 'Falar de uma experiência (present perfect: I have…)', 'Fazer uma pergunta ao entrevistador'],
    ajuda: ['I have studied… for…', 'I would like to… because…', 'One thing I have learned is…', 'Could I ask a question?'],
  },
  {
    id: 'ru-conhecer', lingua: 'ru', etapa: 1, titulo: 'Conhecer alguém',
    cena: 'Numa conversa on-line, uma estudante russa se apresenta.',
    papel: 'estudante russa de Moscou, paciente com iniciantes', abertura: 'Приве́т! Меня́ зову́т А́нна. А тебя́?',
    objetivos: ['Dizer seu nome', 'Dizer de onde você é', 'Dizer "muito prazer"'],
    ajuda: ['Меня́ зову́т…', 'Я из Брази́лии.', 'О́чень прия́тно!'],
  },
  {
    id: 'ru-cafe', lingua: 'ru', etapa: 2, titulo: 'Pedir no café',
    cena: 'Você está num café em São Petersburgo.',
    papel: 'garçom de um café em São Petersburgo', abertura: 'Здра́вствуйте! Что вы хоти́те?',
    objetivos: ['Pedir uma bebida', 'Pedir algo para comer', 'Pedir a conta'],
    ajuda: ['Я хочу́ ко́фе, пожа́луйста.', 'И блин, пожа́луйста.', 'Счёт, пожа́луйста.'],
  },
  {
    id: 'ru-morar', lingua: 'ru', etapa: 2, titulo: 'Onde você mora',
    cena: 'Um colega russo quer saber onde você mora e o que você faz.',
    papel: 'colega russo, curioso sobre o Brasil', abertura: 'Где ты живёшь?',
    objetivos: ['Dizer onde mora (Я живу́ в…)', 'Dizer o que estuda ou faz', 'Perguntar onde ele mora'],
    ajuda: ['Я живу́ в Брази́лии.', 'Я изуча́ю филосо́фию.', 'А где ты живёшь?'],
  },
  {
    id: 'ru-loja', lingua: 'ru', etapa: 3, titulo: 'Na loja',
    cena: 'Você quer comprar pão e água numa lojinha.',
    papel: 'vendedora de uma lojinha de bairro', abertura: 'Здра́вствуйте! Что вам?',
    objetivos: ['Pedir duas coisas (acusativo)', 'Perguntar o preço (Ско́лько сто́ит?)', 'Dizer que não tem troco ou que tem cartão'],
    ajuda: ['Мо́жно хлеб и во́ду?', 'Ско́лько сто́ит?', 'У меня́ есть ка́рта.'],
  },
  {
    id: 'ru-ontem', lingua: 'ru', etapa: 3, titulo: 'O que você fez ontem',
    cena: 'Sua amiga russa pergunta o que você fez ontem.',
    papel: 'amiga russa que conta também o que ela fez', abertura: 'Что ты де́лал вчера́?',
    objetivos: ['Contar duas coisas no passado', 'Perguntar o que ela fez'],
    ajuda: ['Вчера́ я чита́л…', 'Я смотре́л фильм.', 'А что ты де́лала?'],
  },
];

export const missoesDe = (l: IdLingua) => MISSOES.filter((m) => m.lingua === l);
export const missaoPorId = (id: string) => MISSOES.find((m) => m.id === id);

export function instrucoesMissao(m: Missao, nivel: string) {
  const nome = nomeDa(m.lingua);
  return [
    `Você interpreta um papel numa conversa para um aluno brasileiro treinar ${nome}. Nível do aluno: ${nivel}.`,
    `Seu papel: ${m.papel}. A cena: ${m.cena}`,
    `O aluno precisa conseguir: ${m.objetivos.join('; ')}. Não diga isso a ele: deixe a conversa levar até lá, com perguntas naturais.`,
    'Regras:',
    `- Fale só em ${nome}, no papel, com frases curtas (1 ou 2) e palavras simples, no nível dele.`,
    m.lingua === 'ru' ? '- Marque sempre a sílaba tônica com acento agudo (спаси́бо).' : '- Use palavras muito comuns.',
    '- Depois da sua fala, numa parte com o título "Correção", em português, liste cada erro da última mensagem do aluno no formato "o que ele escreveu → forma certa: explicação curta". Se não houver erros, escreva "Sem erros."',
    '- Se o aluno escrever em português, responda no papel em ' + nome + ' simples e, na Correção, mostre como dizer aquilo.',
    `Sua primeira fala já foi: "${m.abertura}"`,
  ].join('\n');
}

/** Monta a conversa da missão: as instruções e a abertura da IA vão antes da primeira fala do aluno. */
export function montarConversaMissao(m: Missao, nivel: string, historico: Mensagem[]): Mensagem[] {
  if (!historico.length) return [];
  return [
    { role: 'user', content: `${instrucoesMissao(m, nivel)}\n\nPrimeira mensagem do aluno:\n${historico[0].content}` },
    ...historico.slice(1),
  ];
}

export type AvaliacaoMissao = {
  objetivos: boolean[];
  nota: number;
  bom: string;
  melhorar: string;
  erros: { errado: string; certo: string; explicacao: string }[];
};

export function pedidoAvaliacaoMissao(m: Missao, historico: Mensagem[]) {
  const dialogo = [`IA: ${m.abertura}`, ...historico.map((x) => `${x.role === 'user' ? 'ALUNO' : 'IA'}: ${x.content}`)].join('\n');
  return [
    `Avalie a conversa de um aluno brasileiro de ${nomeDa(m.lingua)} na missão "${m.titulo}" (${m.cena}).`,
    `Objetivos, em ordem: ${m.objetivos.map((o, i) => `${i + 1}. ${o}`).join(' ')}`,
    'Conversa:',
    dialogo,
    'Responda só com um JSON:',
    '{"objetivos":[true ou false para cada objetivo, na ordem],"nota":número de 0 a 10 para a comunicação (se ele se fez entender e cumpriu a missão, não só a gramática),"bom":"uma frase em português sobre o que ele fez bem","melhorar":"uma frase em português com a coisa mais importante para melhorar","erros":[{"errado":"trecho que o ALUNO escreveu","certo":"forma certa","explicacao":"regra em uma linha, em português"}]}',
    'Liste no máximo 5 erros, só do aluno, os mais importantes. Seja honesto: não dê nota alta se ele não cumpriu os objetivos.',
  ].join('\n');
}

export function lerAvaliacaoMissao(x: unknown, m: Missao): AvaliacaoMissao | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const nota = Number(o.nota);
  if (!Number.isFinite(nota)) return null;
  const objs = Array.isArray(o.objetivos) ? o.objetivos : [];
  const erros = (Array.isArray(o.erros) ? o.erros : [])
    .filter((e): e is Record<string, unknown> => !!e && typeof e === 'object')
    .map((e) => ({ errado: String(e.errado ?? '').trim(), certo: String(e.certo ?? '').trim(), explicacao: String(e.explicacao ?? '').trim() }))
    .filter((e) => e.errado && e.certo && normalizar(e.errado) !== normalizar(e.certo))
    .slice(0, 5);
  return {
    objetivos: m.objetivos.map((_, i) => objs[i] === true),
    nota: Math.max(0, Math.min(10, Math.round(nota))),
    bom: String(o.bom ?? '').trim(),
    melhorar: String(o.melhorar ?? '').trim(),
    erros,
  };
}

export type ResultadoMissao = { lingua: IdLingua; missao: string; nota: number; objetivos: boolean[] };

export function resultadosMissoes(escritas: Escrita[], l: IdLingua) {
  return registros<ResultadoMissao>(escritas, INDICE_MISSAO, (x) => typeof x.missao === 'string').filter((x) => x.lingua === l);
}

/** Melhor nota de cada missão. */
export function melhorPorMissao(rs: ResultadoMissao[]) {
  const m = new Map<string, number>();
  for (const r of rs) m.set(r.missao, Math.max(m.get(r.missao) ?? 0, r.nota));
  return m;
}

// ---- Aula do dia ----

export type PassoAula = {
  id: 'revisar' | 'licao' | 'som' | 'escuta' | 'produzir';
  titulo: string;
  texto: string;
  minutos: number;
  href: string;
  feito: boolean;
};

export type EntradaAula = {
  l: IdLingua;
  agora: Date;
  /** revisões e frases novas que ainda faltam hoje */
  pendentesFrases: number;
  /** cartões da língua respondidos hoje */
  revisadasHoje: number;
  proximaLicao?: Licao;
  licaoHoje: boolean;
  proximoSom?: { id: string; titulo: string };
  somHoje: boolean;
  minutosInputHoje: number;
  diarioHoje: boolean;
  missaoHoje: boolean;
  proximaMissao?: Missao;
};

/**
 * A aula do dia, na ordem que a pesquisa recomenda: primeiro lembrar (revisões),
 * depois uma coisa nova (lição), um som, escuta e, no fim, produzir (escrever ou conversar).
 * Dias pares pedem o diário; dias ímpares, uma conversa com missão.
 */
export function aulaDoDia(x: EntradaAula): PassoAula[] {
  const base = `#/linguas/${x.l}`;
  const passos: PassoAula[] = [
    {
      id: 'revisar', titulo: 'Revisões', minutos: 10, href: `${base}/frases`,
      texto: x.pendentesFrases ? `${x.pendentesFrases} cartões esperando: tente lembrar antes de virar.` : 'Nada pendente nas revisões.',
      feito: x.pendentesFrases === 0,
    },
  ];
  if (x.proximaLicao) {
    passos.push({
      id: 'licao', titulo: 'Lição nova', minutos: 8, href: `${base}/gramatica/${x.proximaLicao.id}`,
      texto: `${x.proximaLicao.titulo}: leia, ouça os exemplos e faça os exercícios.`, feito: x.licaoHoje,
    });
  }
  if (x.proximoSom) {
    passos.push({
      id: 'som', titulo: 'Som do dia', minutos: 4, href: `${base}/pronuncia/${x.proximoSom.id}`,
      texto: `${x.proximoSom.titulo}: uma rodada do treino de ouvido.`, feito: x.somHoje,
    });
  }
  passos.push({
    id: 'escuta', titulo: 'Escuta', minutos: 10, href: `${base}/videos`,
    texto: x.minutosInputHoje >= 10 ? `${x.minutosInputHoje} min hoje.` : `Um vídeo com legenda em ${nomeDa(x.l)}; registre os minutos.`,
    feito: x.minutosInputHoje >= 10,
  });
  const par = x.agora.getDate() % 2 === 0;
  passos.push(
    par || !x.proximaMissao
      ? { id: 'produzir', titulo: 'Diário', minutos: 5, href: `${base}/diario`, texto: 'Escreva 3 a 5 frases e receba a correção.', feito: x.diarioHoje || x.missaoHoje }
      : { id: 'produzir', titulo: 'Missão de conversa', minutos: 8, href: `${base}/missoes/${x.proximaMissao.id}`, texto: x.proximaMissao.titulo, feito: x.missaoHoje || x.diarioHoje },
  );
  return passos;
}

export const feitoHoje = (datas: Date[], agora: Date) => datas.some((d) => mesmoDia(d, agora));
