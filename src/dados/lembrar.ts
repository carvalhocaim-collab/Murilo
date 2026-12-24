// Lembrar de perguntar depois: quando a pessoa conta que algo vai acontecer ("tenho prova na quinta"),
// o app guarda e, no dia seguinte, lembra você de perguntar como foi.
// Perguntar sobre o que o outro contou é uma das formas mais simples de mostrar que você prestou atenção
// (Huang e colegas, 2017; Reis e Shaver, responsividade).

import type { Pessoa } from './relacoes';

export type Lembrete = {
  id: string;
  /** o que vai acontecer, como a pessoa contou: "prova de história" */
  assunto: string;
  /** o trecho de onde veio */
  trecho: string;
  /** dia do acontecimento (meia-noite) */
  dia: Date;
  /** dia de perguntar (normalmente o dia seguinte) */
  perguntarEm: Date;
  feitoEm?: Date;
  origem: 'anotacao' | 'diario' | 'conversa' | 'manual';
};

const sem = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const meiaNoite = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const somaDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Acontecimentos que valem uma pergunta depois. */
const EVENTOS = [
  'prova', 'provao', 'simulado', 'vestibular', 'enem', 'fuvest', 'recuperacao', 'trabalho da escola', 'seminario', 'apresentacao', 'tcc',
  'entrevista', 'processo seletivo', 'primeiro dia', 'estagio', 'reuniao', 'teste',
  'medico', 'medica', 'consulta', 'exame', 'dentista', 'cirurgia', 'psicologa', 'psicologo', 'terapia',
  'viagem', 'viajar', 'viajo', 'show', 'festa', 'aniversario', 'casamento', 'formatura', 'churrasco', 'jogo', 'campeonato', 'competicao',
  'peca', 'ensaio', 'audicao', 'estreia', 'tatuagem', 'tatuar', 'piercing', 'mudanca', 'mudar de casa', 'encontro', 'date', 'cinema', 'passeio',
];
const RE_EVENTO = new RegExp(`\\b(${EVENTOS.map((e) => e.replace(/ /g, '\\s+')).join('|')})\\b`, 'i');
const DIAS_SEMANA = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];

/** Acha o dia a que o texto se refere, a partir de `base` (quando foi dito). Só datas de hoje até 60 dias à frente. */
export function acharDia(texto: string, base: Date): Date | null {
  const t = sem(texto);
  const b = meiaNoite(base);
  if (/\bdepois de amanha\b/.test(t)) return somaDias(b, 2);
  if (/\bamanha\b/.test(t)) return somaDias(b, 1);
  if (/\b(hoje|hj|agora a noite|essa noite|hoje a noite)\b/.test(t)) return b;
  const dm = t.match(/\b(?:dia\s+)?(\d{1,2})\/(\d{1,2})\b/);
  if (dm) {
    let d = new Date(b.getFullYear(), +dm[2] - 1, +dm[1]);
    if (d < b) d = new Date(b.getFullYear() + 1, +dm[2] - 1, +dm[1]);
    return (+d - +b) / 864e5 <= 60 ? d : null;
  }
  const dia = t.match(/\bdia\s+(\d{1,2})\b/);
  if (dia) {
    let d = new Date(b.getFullYear(), b.getMonth(), +dia[1]);
    if (d < b) d = new Date(b.getFullYear(), b.getMonth() + 1, +dia[1]);
    return d;
  }
  const sm = t.match(/\b(?:na|no|nessa|nesse|essa|esse|proxima|proximo|semana que vem,?\s*(?:na|no)?)?\s*(domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:-feira)?\b/);
  if (sm) {
    const alvo = DIAS_SEMANA.indexOf(sm[1]);
    let n = (alvo - b.getDay() + 7) % 7;
    if (n === 0) n = 7; // "na quinta" dito numa quinta = a próxima
    if (/semana que vem|proxim/.test(t) && n < 7) n += n <= 2 ? 7 : 0;
    return somaDias(b, n);
  }
  if (/\b(semana que vem|proxima semana)\b/.test(t)) return somaDias(b, 7);
  if (/\b(fim de semana|final de semana|fds)\b/.test(t)) return somaDias(b, (6 - b.getDay() + 7) % 7 || 7);
  return null;
}

/** "tenho prova de história na quinta" → { assunto: "prova de história", dia }. Sem acontecimento ou sem dia, nada. */
export function acharCompromisso(texto: string, base: Date): { assunto: string; dia: Date } | null {
  const t = texto.replace(/\s+/g, ' ').trim();
  if (t.length < 6 || t.length > 400 || /\?\s*$/.test(t) && !/\b(tenho|vou|vai|terei)\b/i.test(t)) return null;
  const tSem = sem(t);
  const m = tSem.match(RE_EVENTO);
  if (!m || m.index === undefined) return null;
  // fala do passado ("fui no médico ontem", "a prova foi difícil") não vira lembrete
  if (/\b(ontem|foi|fui|fiz|teve|tive|passou|acabei|acabou|deu certo|deu errado)\b/.test(tSem) && !/\b(amanha|vou|vai|tenho|terei)\b/.test(tSem)) return null;
  const dia = acharDia(t, base);
  if (!dia) return null;
  // assunto: a palavra do evento e até 3 palavras seguintes de complemento ("prova de história")
  const resto = t.slice(m.index).split(' ');
  const assunto: string[] = [resto[0]];
  for (const w of resto.slice(1, 4)) {
    if (/^(?:na|no|nessa|nesse|amanhã|amanha|hoje|dia|segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo|que|e|às|as|pra|para|com|mas|socorro|kkk+)[,.!?]*$/i.test(w)) break;
    assunto.push(w);
    if (/[,.!?;]$/.test(w)) break;
  }
  return { assunto: assunto.join(' ').replace(/[.,!?;:]+$/, '').toLowerCase(), dia };
}

/** Junta os lembretes novos achados no texto, sem repetir o mesmo assunto no mesmo dia. */
export function comLembretes(p: Pessoa, textos: { texto: string; em: Date }[], origem: Lembrete['origem'], novoId: () => string, hoje = new Date()): { pessoa: Pessoa; novos: Lembrete[] } {
  const atuais = p.lembretes ?? [];
  const novos: Lembrete[] = [];
  const limite = somaDias(meiaNoite(hoje), -2);
  for (const { texto, em } of textos) {
    const c = acharCompromisso(texto, em);
    if (!c) continue;
    const perguntarEm = somaDias(c.dia, 1);
    if (perguntarEm < limite) continue; // já passou faz tempo
    const repetido = [...atuais, ...novos].some((l) => sem(l.assunto) === sem(c.assunto) && Math.abs(+new Date(l.dia) - +c.dia) < 2 * 864e5);
    if (repetido) continue;
    novos.push({ id: novoId(), assunto: c.assunto, trecho: texto.slice(0, 200), dia: c.dia, perguntarEm, origem });
  }
  return { pessoa: novos.length ? { ...p, lembretes: [...atuais, ...novos] } : p, novos };
}

/** Lembretes para hoje (ou atrasados até 3 dias), do mais antigo para o mais novo. */
export function lembretesDeHoje(p: Pessoa, hoje = new Date()): Lembrete[] {
  const h = meiaNoite(hoje);
  return (p.lembretes ?? [])
    .filter((l) => !l.feitoEm && meiaNoite(new Date(l.perguntarEm)) <= h && (+h - +meiaNoite(new Date(l.perguntarEm))) / 864e5 <= 3)
    .sort((a, b) => +new Date(a.perguntarEm) - +new Date(b.perguntarEm));
}

/** Próximos lembretes (ainda não chegou o dia). */
export function lembretesFuturos(p: Pessoa, hoje = new Date()): Lembrete[] {
  const h = meiaNoite(hoje);
  return (p.lembretes ?? []).filter((l) => !l.feitoEm && meiaNoite(new Date(l.perguntarEm)) > h).sort((a, b) => +new Date(a.perguntarEm) - +new Date(b.perguntarEm));
}

const SEMANA_PT = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export function quandoTexto(d: Date, hoje = new Date()): string {
  const n = Math.round((+meiaNoite(new Date(d)) - +meiaNoite(hoje)) / 864e5);
  if (n === 0) return 'hoje';
  if (n === 1) return 'amanhã';
  if (n === -1) return 'ontem';
  if (n > 1 && n < 7) return SEMANA_PT[new Date(d).getDay()];
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

/** "a prova", "o show": artigo pela terminação da primeira palavra. */
export function comArtigo(assunto: string): string {
  const w = sem(assunto.split(' ')[0]);
  const fem = /(a|cao|gem|dade|ice)$/.test(w) && !/^(dia|problema|sistema|tema|cinema)$/.test(w);
  return `${fem ? 'a' : 'o'} ${assunto}`;
}

/** Uma pergunta aberta sobre o acontecimento, para você adaptar ao seu jeito. */
export function perguntaSobre(l: Lembrete): string {
  const a = sem(l.assunto);
  const x = comArtigo(l.assunto);
  if (/prova|simulado|vestibular|enem|fuvest|recuperacao|teste/.test(a)) return `E aí, como foi ${x}? Foi do jeito que você esperava?`;
  if (/entrevista|processo|estagio|primeiro dia/.test(a)) return `Como foi ${x}? Me conta como você se sentiu lá.`;
  if (/medic|consulta|exame|dentista|cirurgia|psicolog|terapia/.test(a)) return `Como você tá depois d${x}? Deu tudo certo?`;
  if (/tatua|piercing/.test(a)) return `E ${x}? Ficou como você queria? Manda foto!`;
  if (/viag|viaj/.test(a)) return 'E a viagem? Qual foi a melhor parte?';
  return `E aí, como foi ${x}? Qual foi a melhor parte?`;
}
