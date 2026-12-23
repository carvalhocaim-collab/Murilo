// Línguas: lógica pura (sem banco), para poder ser testada.
// Os registros ficam guardados como escritas do módulo "linguas", tipo "questionario":
// cada registro é uma nova versão datada, nada é sobrescrito.
//   índice 1 = minutos de input; 2 = teste de nível; 3 = frases guardadas por você; 4 = pronúncia;
//   5 = exercícios; 6 = diário; 7 = caderno de erros; 8 = missões (ver professor.ts); 9 = textos lidos (ver inglesDoDia.ts).
import type { CartaoConteudo } from '../../conteudo';
import type { Escrita } from '../db';
import { State } from 'ts-fsrs';
import type { EstadoCartao, Estados, RegistroRevisao } from '../srs';
import type { Mensagem } from '../ia';
import { CONSIGO, FRASES_EN, FRASES_RU, LINGUAS, type Frase, type FraseConsigo, type IdLingua, type TipoInput } from './conteudo';
import { ETAPAS, LICOES, type Licao } from './curso';
import { cartoesDeErros, ehErro, errosDoCaderno } from './professor';

export * from './conteudo';
export * from './curso';
export * from './professor';
export * from './inglesDoDia';

// Cópias pequenas de srs.ts: este arquivo não pode importar srs.ts, que importa o conteúdo, que importa este arquivo.
const inicioDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const vencido = (e: EstadoCartao, agora: Date) => e.card.due.getTime() <= agora.getTime();
/** O mesmo critério de srs.ts: memória estimada em 14 dias ou mais. */
const firme = (e?: EstadoCartao) => !!e && e.card.state === State.Review && e.card.stability >= 14;

export const MODULO_LINGUAS = 'linguas';
export const INDICE_INPUT = 1;
export const INDICE_NIVEL = 2;
export const INDICE_FRASE = 3;
/** resultados dos treinos de pronúncia */
export const INDICE_PRONUNCIA = 4;
export const DIAS_ENTRE_TESTES = 90;

export const moduloDaLingua = (l: IdLingua) => `lingua:${l}`;
export const ehCartaoDeLingua = (id: string) => id.startsWith('l.');
export const linguaDoCartao = (id: string): IdLingua | undefined => {
  const m = id.match(/^l\.(en|ru)\./);
  return m ? (m[1] as IdLingua) : undefined;
};
export const ehFraseMinha = (id: string) => id.includes('.minha-');

/** Tira as marcas de sílaba tônica (para a voz e para comparar respostas). */
export const semAcento = (t: string) => t.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');

export const frasesDe = (l: IdLingua): Frase[] => (l === 'en' ? FRASES_EN : FRASES_RU);

function cartaoDaFrase(l: IdLingua, f: Frase, id = `l.${l}.${f.id}`): CartaoConteudo {
  const ehLetra = f.grupo === 'Alfabeto';
  return {
    id,
    modulo: moduloDaLingua(l),
    nivel: 1,
    frente: ehLetra ? f.pt : `Como se diz em ${l === 'en' ? 'inglês' : 'russo'}: "${f.pt}"`,
    verso: `${f.alvo}\nComo soa (aproximado): ${f.soa}${f.nota ? `\n${f.nota}` : ''}`,
  };
}

/** Cartão de escuta: ouvir a frase e escrever o que ouviu e o que significa. Vem depois do cartão da frase. */
export const idEscuta = (l: IdLingua, f: Frase) => `l.${l}.e-${f.id}`;
export const ehEscuta = (id: string) => /^l\.(en|ru)\.e-/.test(id);
function cartaoDeEscuta(l: IdLingua, f: Frase): CartaoConteudo {
  return {
    id: idEscuta(l, f),
    modulo: moduloDaLingua(l),
    nivel: 1,
    frente: 'Ouça e escreva o que ouviu e o que quer dizer.',
    verso: `${f.alvo}\n${f.pt}`,
  };
}

/** Cartões de uma lição de gramática: as frases de treino. */
export const idsDaLicao = (x: Licao) => x.treino.map((_, i) => `l.${x.lingua}.g-${x.id}-${i + 1}`);
export const ehDeLicao = (id: string) => /^l\.(en|ru)\.g-/.test(id);
function cartoesDaLicao(x: Licao): CartaoConteudo[] {
  const ids = idsDaLicao(x);
  return x.treino.map((t, i) => ({
    id: ids[i],
    modulo: moduloDaLingua(x.lingua),
    nivel: 1,
    frente: `Como se diz em ${x.lingua === 'en' ? 'inglês' : 'russo'}: "${t.pt}"`,
    verso: `${t.alvo}\nLição: ${x.titulo}`,
  }));
}

const temEscuta = (f: Frase) => f.grupo !== 'Alfabeto';

export const CARTOES_LINGUAS: CartaoConteudo[] = [
  ...LINGUAS.flatMap((l) => frasesDe(l.id).map((f) => cartaoDaFrase(l.id, f))),
  ...LINGUAS.flatMap((l) => frasesDe(l.id).filter(temEscuta).map((f) => cartaoDeEscuta(l.id, f))),
  ...LICOES.flatMap(cartoesDaLicao),
];

/** O texto para a voz ler, de cada cartão de língua. */
const falaPorCartao = new Map<string, string>([
  ...LINGUAS.flatMap((l) => frasesDe(l.id).map((f) => [`l.${l.id}.${f.id}`, f.alvo] as const)),
  ...LINGUAS.flatMap((l) => frasesDe(l.id).filter(temEscuta).map((f) => [idEscuta(l.id, f), f.alvo] as const)),
  ...LICOES.flatMap((x) => idsDaLicao(x).map((id, i) => [id, x.treino[i].alvo] as const)),
]);
/** O cartão de frase de onde veio um cartão de escuta. */
const baseDaEscuta = (id: string) => id.replace('.e-', '.');

// ---- Frases guardadas por você (de vídeos e leituras) ----

export type FraseMinha = { lingua: IdLingua; alvo: string; pt: string; origem: string };

export function lerJson<T>(texto: string): T | null {
  try {
    return JSON.parse(texto) as T;
  } catch {
    return null;
  }
}

const doModulo = (escritas: Escrita[], indice: number) =>
  escritas.filter((e) => e.modulo === MODULO_LINGUAS && e.tipo === 'questionario' && e.indice === indice);

export function frasesMinhas(escritas: Escrita[]): (FraseMinha & { id: string; em: Date })[] {
  return doModulo(escritas, INDICE_FRASE)
    .map((e) => ({ e, f: lerJson<FraseMinha>(e.texto) }))
    .filter((x): x is { e: Escrita; f: FraseMinha } => !!x.f && (x.f.lingua === 'en' || x.f.lingua === 'ru') && !!x.f.alvo?.trim())
    .map(({ e, f }) => ({ ...f, id: `l.${f.lingua}.minha-${e.id ?? e.em.getTime()}`, em: e.em }));
}

export function cartoesMinhas(escritas: Escrita[]): CartaoConteudo[] {
  return frasesMinhas(escritas).map((f) => ({
    id: f.id,
    modulo: moduloDaLingua(f.lingua),
    nivel: 1,
    frente: f.pt.trim() ? `Como se diz em ${f.lingua === 'en' ? 'inglês' : 'russo'}: "${f.pt.trim()}"` : `O que significa: "${f.alvo.trim()}"`,
    verso: `${f.alvo.trim()}${f.pt.trim() ? '' : '\n(Você não escreveu a tradução: confira o sentido no contexto.)'}${f.origem ? `\nDe: ${f.origem}` : ''}`,
  }));
}

/**
 * Põe as frases guardadas por você no mapa de cartões do app, para elas aparecerem nas revisões.
 * Pode ser chamada várias vezes: só acrescenta.
 */
export function registrarFrasesMinhas(escritas: Escrita[], mapa: Map<string, CartaoConteudo>) {
  for (const f of frasesMinhas(escritas)) falaPorCartao.set(f.id, f.alvo);
  for (const c of cartoesMinhas(escritas)) mapa.set(c.id, c);
  for (const x of errosDoCaderno(escritas)) falaPorCartao.set(x.cartao, x.certo);
  for (const c of cartoesDeErros(escritas)) mapa.set(c.id, c);
}

export const falaDoCartao = (id: string) => falaPorCartao.get(id);

// ---- Sessão de frases ----

/** Quantos cartões de uma língua você viu pela primeira vez hoje. */
export function novosHoje(estados: Estados, l: IdLingua, agora: Date) {
  const ini = inicioDoDia(agora).getTime();
  return [...estados.values()].filter((e) => linguaDoCartao(e.id) === l && e.introduzidoEm.getTime() >= ini).length;
}

/**
 * A sessão do dia de uma língua: as revisões vencidas (mais antigas primeiro) e,
 * depois, as frases novas na ordem do baralho, até o limite do dia.
 */
export function sessaoDoDia(l: IdLingua, estados: Estados, cartoes: CartaoConteudo[], agora: Date, novosPorDia: number) {
  const daLingua = cartoes.filter((c) => linguaDoCartao(c.id) === l);
  const revisar = daLingua
    .filter((c) => estados.has(c.id) && vencido(estados.get(c.id)!, agora))
    .sort((a, b) => estados.get(a.id)!.card.due.getTime() - estados.get(b.id)!.card.due.getTime());
  const vagas = Math.max(0, novosPorDia - novosHoje(estados, l, agora));
  const hoje = inicioDoDia(agora).getTime();
  // Escuta: só depois que a frase já foi vista num dia anterior; no máximo metade das vagas.
  const escutas = daLingua.filter((c) => {
    if (!ehEscuta(c.id) || estados.has(c.id)) return false;
    const base = estados.get(baseDaEscuta(c.id));
    return !!base && base.introduzidoEm.getTime() < hoje;
  });
  // As frases de gramática entram pela lição, não aqui.
  // Os erros do seu caderno vêm antes das frases do baralho: são o que você mais precisa.
  const novas = daLingua.filter((c) => !ehEscuta(c.id) && !ehDeLicao(c.id) && !estados.has(c.id));
  const frases = [...novas.filter((c) => ehErro(c.id)), ...novas.filter((c) => !ehErro(c.id))];
  const deEscuta = escutas.slice(0, Math.floor(vagas / 2));
  const novos = [...frases.slice(0, vagas - deEscuta.length), ...deEscuta];
  if (novos.length < vagas) novos.push(...escutas.slice(deEscuta.length, deEscuta.length + vagas - novos.length));
  return { revisar, novos };
}

export function resumoFrases(l: IdLingua, estados: Estados, cartoes: CartaoConteudo[]) {
  const daLingua = cartoes.filter((c) => linguaDoCartao(c.id) === l);
  return {
    total: daLingua.length,
    vistas: daLingua.filter((c) => estados.has(c.id)).length,
    firmes: daLingua.filter((c) => firme(estados.get(c.id))).length,
  };
}

/** No russo, as frases só começam depois de todas as letras: o alfabeto vem primeiro. */
export function alfabetoCompleto(estados: Estados) {
  return FRASES_RU.filter((f) => f.grupo === 'Alfabeto').every((f) => estados.has(`l.ru.${f.id}`));
}

/** Revisões de cartões de uma língua feitas hoje. */
export const revisoesHoje = (registros: RegistroRevisao[], l: IdLingua, agora: Date) => {
  const ini = inicioDoDia(agora).getTime();
  return registros.filter((r) => linguaDoCartao(r.cartao) === l && r.em.getTime() >= ini).length;
};

// ---- Registro de input ----

export type RegistroInput = { lingua: IdLingua; tipo: TipoInput; titulo: string; minutos: number; entendi: number };
export type RegistroInputDatado = RegistroInput & { em: Date };

export function registrosInput(escritas: Escrita[], l?: IdLingua): RegistroInputDatado[] {
  return doModulo(escritas, INDICE_INPUT)
    .map((e) => ({ e, r: lerJson<RegistroInput>(e.texto) }))
    .filter((x): x is { e: Escrita; r: RegistroInput } => !!x.r && x.r.minutos > 0 && (!l || x.r.lingua === l))
    .map(({ e, r }) => ({ ...r, em: e.em }))
    .sort((a, b) => b.em.getTime() - a.em.getTime());
}

export const MARCOS_HORAS = [10, 25, 50, 100, 200, 300, 500];

export function resumoInput(regs: RegistroInputDatado[], agora: Date) {
  const minutos = regs.reduce((s, r) => s + r.minutos, 0);
  const ini = inicioDoDia(agora).getTime();
  const semana = agora.getTime() - 7 * 864e5;
  const hoje = regs.filter((r) => r.em.getTime() >= ini).reduce((s, r) => s + r.minutos, 0);
  const ultimos7 = regs.filter((r) => r.em.getTime() >= semana).reduce((s, r) => s + r.minutos, 0);
  const recentes = regs.slice(0, 5);
  const entendi = recentes.length ? Math.round(recentes.reduce((s, r) => s + r.entendi, 0) / recentes.length) : null;
  const horas = minutos / 60;
  const proximo = MARCOS_HORAS.find((m) => m > horas) ?? null;
  return { minutos, horas, hoje, ultimos7, entendi, proximo };
}

/** Minutos de input por semana (segunda a domingo), da mais antiga para a atual. */
export function minutosPorSemana(regs: RegistroInputDatado[], agora: Date, semanas = 8) {
  const ini = inicioDoDia(agora);
  ini.setDate(ini.getDate() - ((ini.getDay() + 6) % 7));
  const out: { inicio: Date; minutos: number }[] = [];
  for (let i = semanas - 1; i >= 0; i--) {
    const a = new Date(ini);
    a.setDate(a.getDate() - 7 * i);
    const b = new Date(a);
    b.setDate(b.getDate() + 7);
    out.push({ inicio: a, minutos: regs.filter((r) => r.em >= a && r.em < b).reduce((s, r) => s + r.minutos, 0) });
  }
  return out;
}

// ---- Teste de nível ----

/** 0 = não consigo, 1 = com dificuldade, 2 = consigo */
export type RespostaConsigo = 0 | 1 | 2;
export type TesteNivel = {
  lingua: IdLingua;
  respostas: RespostaConsigo[];
  /** resultado de um teste de fora, se fez (por exemplo, EF SET) */
  externo?: string;
  /** medidas tiradas do app no dia do teste */
  frasesFirmes: number;
  horasInput: number;
};
export type TesteNivelDatado = TesteNivel & { em: Date; nivel: string };

/** Nível estimado: o mais alto em que você marcou "consigo" em pelo menos 4 das 5 frases, sem pular níveis. */
export function nivelEstimado(respostas: RespostaConsigo[], frases: FraseConsigo[] = CONSIGO) {
  let nivel = 'Pré-A1';
  for (const n of ['A1', 'A2', 'B1'] as const) {
    const idx = frases.map((f, i) => (f.nivel === n ? i : -1)).filter((i) => i >= 0);
    const consigo = idx.filter((i) => respostas[i] === 2).length;
    if (consigo >= Math.min(4, idx.length)) nivel = n;
    else break;
  }
  return nivel;
}

export function testesNivel(escritas: Escrita[], l: IdLingua): TesteNivelDatado[] {
  return doModulo(escritas, INDICE_NIVEL)
    .map((e) => ({ e, t: lerJson<TesteNivel>(e.texto) }))
    .filter((x): x is { e: Escrita; t: TesteNivel } => !!x.t && x.t.lingua === l && Array.isArray(x.t.respostas))
    .map(({ e, t }) => ({ ...t, em: e.em, nivel: nivelEstimado(t.respostas) }))
    .sort((a, b) => a.em.getTime() - b.em.getTime());
}

/** Quando fazer o próximo teste: 90 dias depois do último; sem teste, agora. */
export function proximoTeste(testes: TesteNivelDatado[], agora: Date) {
  const ultimo = testes[testes.length - 1];
  if (!ultimo) return { data: agora, vencido: true, dias: 0 };
  const data = new Date(ultimo.em.getTime() + DIAS_ENTRE_TESTES * 864e5);
  const dias = Math.ceil((data.getTime() - agora.getTime()) / 864e5);
  return { data, vencido: dias <= 0, dias };
}

// ---- Mês de estudo e plano do dia ----

/** Primeiro dia em que você estudou a língua (cartão, input ou teste); null se ainda não começou. */
export function comecoDaLingua(l: IdLingua, estados: Estados, escritas: Escrita[]): Date | null {
  const datas = [
    ...[...estados.values()].filter((e) => linguaDoCartao(e.id) === l).map((e) => e.introduzidoEm),
    ...registrosInput(escritas, l).map((r) => r.em),
    ...testesNivel(escritas, l).map((t) => t.em),
  ];
  if (!datas.length) return null;
  return new Date(Math.min(...datas.map((d) => d.getTime())));
}

export function mesDeEstudo(comeco: Date | null, agora: Date) {
  if (!comeco) return 1;
  return Math.max(1, Math.floor((agora.getTime() - comeco.getTime()) / (30 * 864e5)) + 1);
}

export type PassoDoDia = { titulo: string; minutos: string; texto: string; href: string };

/** O plano do dia, conforme o mês de estudo (segue o relatório "Como aprender russo e inglês"). */
export function planoDoDia(l: IdLingua, mes: number): { fase: string; passos: PassoDoDia[] } {
  const base = `#/linguas/${l}`;
  if (l === 'en') {
    const fase = mes <= 1 ? 'Mês 1: sons e as 100 palavras e frases mais usadas'
      : mes <= 3 ? 'Meses 2 e 3: muito input e as primeiras frases escritas'
        : mes <= 6 ? 'Meses 4 a 6: conteúdo do seu interesse e conversa toda semana'
          : 'Depois do mês 6: inglês para estudar as outras matérias';
    return {
      fase,
      passos: [
        { titulo: 'Frases', minutos: '10 a 15 min', texto: 'As revisões do dia e no máximo 8 frases novas.', href: `${base}/frases` },
        { titulo: 'Input', minutos: '20 a 30 min', texto: mes <= 1 ? 'Vídeos para iniciantes absolutos, com legenda em inglês.' : 'Vídeo, podcast ou leitura que você entende quase tudo.', href: `${base}/videos` },
        { titulo: 'Saída', minutos: '5 a 10 min', texto: mes <= 1 ? 'Repita em voz alta as frases do dia.' : 'Escreva 3 frases e peça correção à IA.', href: mes <= 1 ? `${base}/frases` : `${base}/conversa` },
      ],
    };
  }
  const fase = mes <= 2 ? 'Meses 1 e 2: só o alfabeto e os sons'
    : mes <= 3 ? 'Mês 3: as primeiras 500 palavras e frases'
      : mes <= 6 ? 'Meses 4 a 6: os casos, um de cada vez'
        : 'Depois do mês 6: as primeiras conversas';
  return {
    fase,
    passos: [
      { titulo: mes <= 2 ? 'Alfabeto' : 'Frases', minutos: '10 min', texto: mes <= 2 ? 'Cartões das letras, lendo em voz alta com o áudio.' : 'As revisões do dia e até 5 frases novas.', href: `${base}/frases` },
      { titulo: 'Ouvir', minutos: '10 a 15 min', texto: mes <= 2 ? 'Vídeos do alfabeto e de russo para iniciantes, só para acostumar o ouvido.' : 'Vídeos para iniciantes, com legenda em russo.', href: `${base}/videos` },
      ...(mes > 2 ? [{ titulo: 'Ler', minutos: '5 min', texto: 'Um texto curto, em voz alta.', href: `${base}/leitura` }] : []),
    ],
  };
}

// ---- Conversa com a IA ----

export function instrucoesConversa(l: IdLingua, nivel: string) {
  const nome = l === 'en' ? 'inglês' : 'russo';
  return [
    `Você é parceiro de conversa e professor de ${nome} num app de estudos. O aluno é um jovem brasileiro que fala português e está no nível ${nivel} (começou praticamente do zero).`,
    'Regras:',
    `- Responda primeiro em ${nome}, com no máximo 2 ou 3 frases curtas e palavras muito comuns, no nível do aluno. Termine com uma pergunta simples para a conversa continuar.`,
    l === 'ru'
      ? '- Em russo, marque sempre a sílaba tônica com acento agudo (por exemplo, спаси́бо) e, na linha de baixo, escreva como se lê em letras do português, entre parênteses.'
      : '- Se usar uma palavra nova, ponha a tradução em português entre parênteses.',
    '- Depois, numa parte com o título "Correção", em português: liste cada erro da última mensagem do aluno no formato "o que ele escreveu → forma certa: explicação curta da regra". Se não houver erros, escreva "Sem erros." e nada mais nessa parte.',
    '- Não elogie frase errada e não diga que está ótimo quando não está. Seja gentil e direto.',
    `- Se o aluno escrever em português, mostre como dizer aquilo em ${nome}, explique em uma linha e peça para ele repetir escrevendo.`,
    '- Não invente regras. Se houver mais de um jeito certo de dizer, diga isso.',
  ].join('\n');
}

/** Monta a conversa: as instruções vão na primeira mensagem, porque a IA não tem memória. */
export function montarConversaLingua(l: IdLingua, nivel: string, historico: Mensagem[]): Mensagem[] {
  if (!historico.length) return [];
  const abertura = `${instrucoesConversa(l, nivel)}\n\nPrimeira mensagem do aluno:\n${historico[0].content}`;
  return [{ role: 'user', content: abertura }, ...historico.slice(1)];
}

/** Separa a resposta da IA na parte da conversa e na parte da correção. */
export function separarCorrecao(texto: string): { conversa: string; correcao: string } {
  const m = texto.match(/^[#*\s]*Corre[çc][ãa]o\b[*:\s]*$/im) ?? texto.match(/(?:^|\n)[#*\s]*Corre[çc][ãa]o[*]*:/i);
  if (!m || m.index === undefined) return { conversa: texto.trim(), correcao: '' };
  return { conversa: texto.slice(0, m.index).trim(), correcao: texto.slice(m.index + m[0].length).trim() };
}

// ---- Vídeos ----

/** Tira o id de um link do YouTube (watch, youtu.be, shorts, embed); null se não for um link válido. */
export function idDoYoutube(link: string): string | null {
  const t = link.trim();
  const m = t.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(t) ? t : null;
}

/** Endereço do vídeo embutido, com a legenda ligada na língua que você está aprendendo. */
export const embutirYoutube = (id: string, legenda: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?cc_load_policy=1&cc_lang_pref=${legenda}&hl=${legenda}&rel=0`;

export const buscaYoutube = (busca: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(busca)}`;

// ---- Lições, pronúncia e etapas ----

/** Uma lição está feita quando todas as frases de treino já foram estudadas uma vez. */
export const licaoFeita = (x: Licao, estados: Estados) => idsDaLicao(x).every((id) => estados.has(id));

export type ResultadoPronuncia = { lingua: IdLingua; topico: string; acertos: number; total: number };
export type ResultadoPronunciaDatado = ResultadoPronuncia & { em: Date };

export function resultadosPronuncia(escritas: Escrita[], l: IdLingua): ResultadoPronunciaDatado[] {
  return doModulo(escritas, INDICE_PRONUNCIA)
    .map((e) => ({ e, r: lerJson<ResultadoPronuncia>(e.texto) }))
    .filter((x): x is { e: Escrita; r: ResultadoPronuncia } => !!x.r && x.r.lingua === l && x.r.total > 0)
    .map(({ e, r }) => ({ ...r, em: e.em }))
    .sort((a, b) => a.em.getTime() - b.em.getTime());
}

/** Taxa de acerto da última sessão de cada tópico. */
export function ultimoPorTopico(rs: ResultadoPronunciaDatado[]) {
  const m = new Map<string, ResultadoPronunciaDatado>();
  for (const r of rs) m.set(r.topico, r);
  return m;
}

/** Sorteia um treino de pares mínimos: em cada rodada, toca uma das duas palavras. */
export function montarPares(pares: [string, string][], rodadas: number, r: () => number = Math.random) {
  const out: { par: [string, string]; certa: 0 | 1 }[] = [];
  for (let i = 0; i < rodadas; i++) {
    const par = pares[Math.floor(r() * pares.length)];
    out.push({ par, certa: r() < 0.5 ? 0 : 1 });
  }
  return out;
}

/** Sílabas de uma palavra russa (cada uma com uma vogal) e o índice da tônica. */
export function silabasRu(palavra: string): { silabas: string[]; tonica: number } {
  const vogais = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';
  const letras = [...palavra.normalize('NFC')];
  const silabas: string[] = [];
  let atual = '';
  let tonica = -1;
  for (let i = 0; i < letras.length; i++) {
    const c = letras[i];
    if (c === '\u0301') {
      tonica = silabas.length - 1; // o acento vem logo depois da vogal que acabou de fechar a sílaba
      continue;
    }
    atual += c;
    if (vogais.includes(c)) {
      if (c === 'ё' || c === 'Ё') tonica = silabas.length;
      silabas.push(atual);
      atual = '';
    }
  }
  if (atual) {
    if (silabas.length) silabas[silabas.length - 1] += atual;
    else silabas.push(atual);
  }
  return { silabas, tonica };
}

export type SituacaoEtapa = {
  numero: number;
  licoes: { total: number; feitas: number };
  horas: { meta: number; feitas: number };
  completa: boolean;
};

/** Situação de cada etapa: lições feitas e horas de input. A etapa atual é a primeira incompleta. */
export function situacaoEtapas(l: IdLingua, estados: Estados, escritas: Escrita[], agora: Date): SituacaoEtapa[] {
  const horasFeitas = Math.round(resumoInput(registrosInput(escritas, l), agora).horas * 10) / 10;
  return ETAPAS[l].map((e) => {
    const ls = LICOES.filter((x) => x.lingua === l && x.etapa === e.numero);
    const feitas = ls.filter((x) => licaoFeita(x, estados)).length;
    const extra = l === 'ru' && e.numero === 1 ? alfabetoCompleto(estados) : true;
    return {
      numero: e.numero,
      licoes: { total: ls.length, feitas },
      horas: { meta: e.horas, feitas: horasFeitas },
      completa: extra && feitas === ls.length && horasFeitas >= e.horas,
    };
  });
}

export const etapaAtual = (s: SituacaoEtapa[]) => s.find((x) => !x.completa)?.numero ?? s[s.length - 1].numero;
