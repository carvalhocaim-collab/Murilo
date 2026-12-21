// Assistente de Relações: regras simples e explicáveis, que rodam no aparelho, sem enviar nada.
// O app sugere; você decide o que entra na ficha.

import { CATEGORIAS, PERGUNTAS, diasDesde, novoId, proximaData, quando, textoMissao, progressoPlano, ultimaConversa, type Categoria, type Pessoa } from './relacoes';

// ---- 1. Diário: do relato às sugestões para a ficha ----

export type Sugerido = { id: string; destino: 'disse' | 'evitar' | 'favorito' | 'acho' | 'data'; texto: string; categoria?: Categoria; dia?: string };

const PALAVRAS_CATEGORIA: [RegExp, Categoria][] = [
  [/\b(comida|lanche|pizza|doce|chocolate|fruta|vinho|refri|caf[eé]|sorvete|hamb[uú]rguer|a[cç]a[ií])\b/i, 'comida'],
  [/\b(m[uú]sica|banda|cantor|cantora|[aá]lbum|playlist|k-?pop|rock|funk|rap)\b/i, 'musica'],
  [/\b(filme|s[eé]rie|anime|desenho|novela|cartoon)\b/i, 'filme'],
  [/\b(jogo|jogar|game|rpg|minecraft|fortnite|valorant|peak)\b/i, 'jogo'],
  [/\b(time|futebol|v[oô]lei|basquete|academia)\b/i, 'esporte'],
  [/\b(praia|parque|shopping|cinema|museu|teatro)\b/i, 'lugar'],
];

function categoriaDe(t: string): Categoria {
  for (const [re, c] of PALAVRAS_CATEGORIA) if (re.test(t)) return c;
  return 'outro';
}

const limparFim = (t: string) => t.replace(/[\s,;.!]+$/, '').trim();

/** Lê um relato curto e sugere o que guardar. Cada frase é olhada sozinha. */
export function extrairDoRelato(relato: string): Sugerido[] {
  const out: Sugerido[] = [];
  const add = (s: Omit<Sugerido, 'id'>) => {
    if (s.texto.length < 2 || out.some((x) => x.texto.toLowerCase() === s.texto.toLowerCase())) return;
    out.push({ ...s, id: novoId() });
  };
  const frases = relato.split(/(?<=[.!?\n])\s+|\n+/).map((f) => f.trim()).filter(Boolean);
  for (const f of frases) {
    let m: RegExpMatchArray | null;
    if ((m = f.match(/\b(?:n[aã]o gosta(?: muito)? de|odeia|detesta|n[aã]o suporta|tem nojo de|tem medo de)\s+(.+)/i))) {
      add({ destino: 'evitar', texto: limparFim(`${m[0][0].toUpperCase()}${m[0].slice(1)}`) });
      continue;
    }
    if ((m = f.match(/\b(?:gosta(?: muito)? de|ama|adora|curte|é f[aã] de|viciad[ao] em)\s+(.+)/i))) {
      const coisa = limparFim(m[1]);
      add({ destino: 'favorito', texto: coisa.charAt(0).toUpperCase() + coisa.slice(1), categoria: categoriaDe(f) });
      continue;
    }
    if ((m = f.match(/anivers[aá]rio\D{0,12}(\d{1,2})\s*(?:\/|de)\s*(\d{1,2}|janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/i))) {
      const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      const mesTxt = m[2].toLowerCase().replace('marco', 'março');
      const mes = /^\d+$/.test(mesTxt) ? Number(mesTxt) : meses.indexOf(mesTxt) + 1;
      const dia = Number(m[1]);
      if (mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31) {
        add({ destino: 'data', texto: `Aniversário: ${dia}/${mes}`, dia: `${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}` });
      }
      continue;
    }
    if ((m = f.match(/\b(?:(?:ela|ele) (?:disse|contou|falou) que|me contou que|disse que|contou que)\s+(.+)/i))) {
      add({ destino: 'disse', texto: limparFim(m[1].charAt(0).toUpperCase() + m[1].slice(1)) });
      continue;
    }
    if ((m = f.match(/\b(?:acho que|parece que|talvez|senti que)\s+(.+)/i))) {
      add({ destino: 'acho', texto: limparFim(m[1].charAt(0).toUpperCase() + m[1].slice(1)) });
    }
  }
  return out;
}

/** Aplica só as sugestões que você aprovou. */
export function aplicarSugestoes(p: Pessoa, aprovadas: Sugerido[], agora = new Date()): Pessoa {
  const q = { ...p, disse: [...p.disse], acho: [...p.acho], evitar: [...p.evitar], favoritos: [...p.favoritos], datas: [...p.datas] };
  for (const s of aprovadas) {
    const nota = { id: novoId(), texto: s.texto, em: agora };
    if (s.destino === 'favorito') q.favoritos.push({ ...nota, categoria: s.categoria ?? 'outro' });
    else if (s.destino === 'data' && s.dia) q.datas.push({ id: novoId(), titulo: 'Aniversário', dia: s.dia });
    else if (s.destino === 'disse' || s.destino === 'acho' || s.destino === 'evitar') q[s.destino].push(nota);
  }
  return q;
}

// ---- 2. Analisador de conversa colada do WhatsApp ----

export type Mensagem = { autor: string; texto: string; quando: Date | null };

const LINHA_WPP = /^\[?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?,?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp]\.?\s?[Mm]\.?)?\]?\s*(?:-\s*)?([^:]{1,40}):\s?(.*)$/;

/** Lê o texto exportado ou copiado do WhatsApp. Linhas sem cabeçalho continuam a mensagem anterior. */
export function lerConversa(texto: string, ano = new Date().getFullYear()): Mensagem[] {
  const msgs: Mensagem[] = [];
  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta.trim();
    if (!linha) continue;
    // o WhatsApp às vezes cola várias mensagens numa linha só: separa em cada "[dd/mm, ..."
    const pedacos = linha.split(/(?=\[\d{1,2}\/\d{1,2}(?:\/\d{2,4})?,\s)/).map((x) => x.trim()).filter(Boolean);
    for (const pedaco of pedacos) {
      const m = pedaco.match(LINHA_WPP);
      if (m) {
        let h = Number(m[4]);
        const ampm = m[6]?.toLowerCase().replace(/[.\s]/g, '');
        if (ampm === 'pm' && h < 12) h += 12;
        if (ampm === 'am' && h === 12) h = 0;
        const a = m[3] ? (m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])) : ano;
        msgs.push({ autor: m[7].trim(), texto: m[8].trim(), quando: new Date(a, Number(m[2]) - 1, Number(m[1]), h, Number(m[5])) });
      } else if (msgs.length) {
        msgs[msgs.length - 1].texto += `\n${pedaco}`;
      }
    }
  }
  return msgs;
}

export type Achado = { tipo: 'nome-so' | 'sem-fim' | 'pergunta-solta' | 'rajada' | 'retomar'; texto: string; exemplo?: string };
export type Analise = {
  autores: { nome: string; mensagens: number; perguntas: number }[];
  achados: Achado[];
  proxima: string[];
};

const ABERTURA_SEM_FIM = /(posso te (perguntar|falar)|se pode me responder|queria (te )?falar uma coisa|tenho que te contar|preciso te (falar|contar))/i;
const RELATO = /(dor de cabe[cç]a|doente|mal|triste|cansad[ao]|prova|curso|trabalho|entrevista|anivers[aá]rio|viagem|m[eé]dico)/i;

/** Mostra padrões da conversa. "eu" é o nome com que você aparece na conversa. */
export function analisarConversa(msgs: Mensagem[], eu: string): Analise {
  const nomes = [...new Set(msgs.map((m) => m.autor))];
  const meu = (a: string) => a.toLowerCase() === eu.trim().toLowerCase();
  const outro = nomes.find((n) => !meu(n)) ?? '';
  const autores = nomes.map((nome) => ({
    nome,
    mensagens: msgs.filter((m) => m.autor === nome).length,
    perguntas: msgs.filter((m) => m.autor === nome && m.texto.includes('?')).length,
  }));
  const achados: Achado[] = [];

  // chamar só pelo nome
  const soNome = msgs.filter((m) => meu(m.autor) && outro && m.texto.replace(/[^\p{L}]/gu, '').toLowerCase() === outro.replace(/[^\p{L}]/gu, '').toLowerCase());
  if (soNome.length >= 2) achados.push({ tipo: 'nome-so', texto: `Você chamou só pelo nome ${soNome.length} vezes. Mande o nome e o assunto juntos.`, exemplo: soNome[0].texto });

  // aberturas sem fim
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    if (!meu(m.autor) || !ABERTURA_SEM_FIM.test(m.texto)) continue;
    const resto = msgs.slice(i + 1, i + 8).filter((x) => meu(x.autor));
    const desenvolveu = resto.some((x) => x.texto.length > 25 || x.texto.includes('?'));
    if (!desenvolveu) achados.push({ tipo: 'sem-fim', texto: 'Você abriu um assunto e ele não chegou. Escreva a pergunta inteira de uma vez.', exemplo: m.texto });
  }

  // perguntas da outra pessoa sem resposta (você não respondeu nas 3 mensagens seguintes suas e mudou de assunto)
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    if (meu(m.autor) || !m.texto.includes('?')) continue;
    const prox = msgs.slice(i + 1).find((x) => meu(x.autor));
    const gap = prox?.quando && m.quando ? (prox.quando.getTime() - m.quando.getTime()) / 3600000 : 0;
    if (!prox || gap > 24) achados.push({ tipo: 'pergunta-solta', texto: `${m.autor} perguntou e a resposta não veio${prox ? ' no mesmo dia' : ''}.`, exemplo: m.texto });
  }

  // rajadas de mensagens curtas
  let seq = 0;
  let maior = 0;
  for (const m of msgs) {
    if (meu(m.autor)) { seq++; maior = Math.max(maior, seq); } else seq = 0;
  }
  if (maior >= 6) achados.push({ tipo: 'rajada', texto: `Você chegou a mandar ${maior} mensagens seguidas. Juntar numa ou duas fica mais fácil de responder.` });

  // coisas que a outra pessoa contou e merecem retorno
  const relatos = msgs.filter((m) => !meu(m.autor) && RELATO.test(m.texto)).slice(-3);
  for (const r of relatos) achados.push({ tipo: 'retomar', texto: `${r.autor} contou algo pessoal. Pergunte depois como ficou.`, exemplo: r.texto });

  // próxima mensagem
  const proxima: string[] = [];
  const ultimaDela = [...msgs].reverse().find((m) => !meu(m.autor));
  if (relatos.length) proxima.push(`Oi ${outro}! Lembrei do que você falou (“${relatos[relatos.length - 1].texto.slice(0, 40)}”). Como ficou?`);
  if (ultimaDela?.texto.includes('?')) proxima.push(`Respondendo sua pergunta (“${ultimaDela.texto.slice(0, 40)}”): …`);
  proxima.push(`${outro}, vi uma coisa que lembrou você: … O que você acha?`);
  proxima.push(`Bora marcar algo? Que tal [dia] às [hora]?`);

  return { autores, achados: achados.slice(0, 8), proxima: proxima.slice(0, 3) };
}

// ---- 3. Preparar encontro ----

export function prepararEncontro(p: Pessoa, hoje = new Date()) {
  const recentes = [...p.disse].sort((a, b) => b.em.getTime() - a.em.getTime()).slice(0, 3).map((n) => n.texto);
  const assuntos = p.favoritos.filter((f) => f.categoria !== 'presente').slice(-6).map((f) => f.texto.replace(/\s*\([^)]*\)/g, ''));
  const evitar = p.evitar.map((n) => n.texto);
  const reflexao = [...p.conversas].sort((a, b) => b.em.getTime() - a.em.getTime()).find((c) => c.reflexao.trim());
  const prox = proximaData(p, hoje);
  const prog = progressoPlano(p);
  const feitas = new Set((p.missoes ?? []).map((m) => m.id));
  const missao = prog.atual.missoes.find((m) => !feitas.has(m.id));
  const medias = PERGUNTAS[1].itens;
  const pergunta = medias[(p.conversas.length + p.disse.length) % medias.length];
  return {
    recentes,
    assuntos,
    evitar,
    retomar: reflexao?.reflexao ?? null,
    data: prox && prox.dias <= 30 ? `${prox.data.titulo} ${quando(prox.dias)}` : null,
    missao: missao ? textoMissao(missao, p) : null,
    pergunta,
  };
}

// ---- 4. Ideia para retomar contato ----

export function ideiaRetomar(p: Pessoa, hoje = new Date()) {
  const ult = ultimaConversa(p);
  const favs = p.favoritos.filter((f) => f.categoria === 'filme' || f.categoria === 'jogo' || f.categoria === 'assunto');
  const f = favs.length ? favs[hoje.getDate() % favs.length].texto.replace(/\s*\([^)]*\)/g, '') : null;
  const base = f ? `Mande algo sobre ${f}: “vi isso e lembrei de você”.` : 'Mande um “lembrei de você” com algo que vocês viveram juntos.';
  return { dias: ult ? diasDesde(ult, hoje) : null, texto: base };
}

// ---- 6. Treino de conversa difícil ----

export const CENARIOS = [
  { id: 'desculpa', titulo: 'Pedir desculpas', situacao: 'Você esqueceu um combinado e a pessoa ficou chateada.', dica: 'Diga o que fez, sem “mas”. Mostre que entende o efeito. Diga o que vai fazer diferente.' },
  { id: 'incomodou', titulo: 'Dizer que algo te incomodou', situacao: 'Uma brincadeira no grupo te deixou mal.', dica: 'Fale do fato, do que você sentiu e do que pede. Evite “você sempre” e “você nunca”.' },
  { id: 'apoiar', titulo: 'Apoiar quem está mal', situacao: 'A pessoa conta que algo deu muito errado (como uma peça que não saiu bem).', dica: 'Primeiro acolha. Pergunte o que ela precisa antes de dar conselho.' },
  { id: 'recusar', titulo: 'Recusar um convite sem magoar', situacao: 'Te chamaram para sair, mas você não pode ou não quer.', dica: 'Agradeça, diga não com clareza e, se quiser, proponha outra coisa.' },
  { id: 'carinho', titulo: 'Falar de sentimentos com quem é reservado', situacao: 'Você quer saber como a pessoa gosta de receber carinho, sem pressionar.', dica: 'Fale de você primeiro, pergunte de leve e aceite uma resposta curta.' },
] as const;

export type Retorno = { ok: boolean; texto: string };

/** Confere a mensagem que você escreveu com uma lista de pontos. Não é nota: é um espelho. */
export function avaliarMensagem(cenario: (typeof CENARIOS)[number]['id'], msg: string): Retorno[] {
  const t = msg.toLowerCase();
  const r: Retorno[] = [];
  const tem = (re: RegExp) => re.test(t);
  const sentimento = tem(/\b(me senti|fiquei|sinto|senti|estou|tô|to)\b/);
  const absolutos = tem(/\bvoc[eê] (sempre|nunca)\b/);
  const pergunta = t.includes('?');
  if (cenario === 'desculpa') {
    r.push({ ok: tem(/desculp|perd[aã]o/), texto: 'Pede desculpas com todas as letras' });
    r.push({ ok: !tem(/\bmas\b/), texto: 'Sem “mas” logo depois do pedido' });
    r.push({ ok: tem(/entendo|imagino|sei que (voc[eê]|isso)/), texto: 'Mostra que entende o efeito no outro' });
    r.push({ ok: tem(/vou |da pr[oó]xima|prometo|a partir de/), texto: 'Diz o que vai fazer diferente' });
  } else if (cenario === 'incomodou') {
    r.push({ ok: tem(/quando|aquela|ontem|hoje|no grupo/), texto: 'Fala do fato, sem julgar a pessoa' });
    r.push({ ok: sentimento, texto: 'Diz o que você sentiu' });
    r.push({ ok: tem(/pode|queria que|gostaria|prefiro|pe[cç]o/), texto: 'Faz um pedido claro' });
    r.push({ ok: !absolutos, texto: 'Evita “você sempre” e “você nunca”' });
  } else if (cenario === 'apoiar') {
    r.push({ ok: tem(/sinto muito|que chato|imagino|entendo|deve ter sido/), texto: 'Acolhe antes de qualquer coisa' });
    r.push({ ok: pergunta, texto: 'Pergunta como a pessoa está ou do que precisa' });
    r.push({ ok: !tem(/\b(devia|deveria|tem que|era s[oó])\b/), texto: 'Não começa com conselho ou correção' });
  } else if (cenario === 'recusar') {
    r.push({ ok: tem(/obrigad|valeu|que legal|amei o convite/), texto: 'Agradece o convite' });
    r.push({ ok: tem(/n[aã]o (vou|consigo|d[aá]|posso)/), texto: 'Diz não com clareza' });
    r.push({ ok: tem(/outro dia|semana que vem|que tal|bora|depois/), texto: 'Propõe outra coisa (se quiser)' });
  } else {
    r.push({ ok: tem(/\beu\b|pra mim|me sinto/), texto: 'Fala de você primeiro' });
    r.push({ ok: pergunta, texto: 'Faz uma pergunta leve' });
    r.push({ ok: tem(/sem press[aã]o|tudo bem se|se quiser|quando quiser/), texto: 'Deixa claro que não precisa responder agora' });
  }
  r.push({ ok: msg.trim().length >= 40 && msg.trim().length <= 400, texto: 'Tamanho bom: nem seco, nem textão' });
  return r;
}

// ---- 7. Termômetro ----

/** Média de proximidade por mês, nos últimos meses com registro. */
export function termometro(p: Pessoa, meses = 6, hoje = new Date()) {
  const out: { rotulo: string; media: number | null; n: number }[] = [];
  const nomes = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  for (let i = meses - 1; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const doMes = p.conversas.filter((c) => c.proximidade && c.em.getFullYear() === d.getFullYear() && c.em.getMonth() === d.getMonth());
    const media = doMes.length ? doMes.reduce((s, c) => s + (c.proximidade ?? 0), 0) / doMes.length : null;
    out.push({ rotulo: nomes[d.getMonth()], media, n: doMes.length });
  }
  return out;
}

// ---- 8. Mapa de descobertas ----

export const AREAS: { id: string; nome: string; pista: RegExp; categorias?: Categoria[]; pergunta: string }[] = [
  { id: 'comida', nome: 'Comida', pista: /comida|lanche|fruta|doce|vinho|pizza|come/i, categorias: ['comida'], pergunta: 'Se você só pudesse comer uma coisa pro resto do ano, o que seria?' },
  { id: 'musica', nome: 'Música', pista: /m[uú]sica|banda|cantor|escuta/i, categorias: ['musica'], pergunta: 'Coloca uma música que você tá ouvindo muito?' },
  { id: 'telas', nome: 'Filmes e séries', pista: /filme|s[eé]rie|anime|desenho/i, categorias: ['filme'], pergunta: 'Qual foi a última coisa que você viu e não parou de pensar?' },
  { id: 'jogos', nome: 'Jogos', pista: /jog/i, categorias: ['jogo'], pergunta: 'Que jogo você jogaria comigo hoje?' },
  { id: 'sonhos', nome: 'Sonhos e planos', pista: /sonho|quer ser|plano|futuro|faculdade|carreira/i, pergunta: 'Se desse tudo certo, onde você queria estar daqui a uns anos?' },
  { id: 'medos', nome: 'Medos e inseguranças', pista: /medo|insegur|autoestima|ansied/i, pergunta: 'Tem alguma coisa que te deixa nervosa(o) e pouca gente sabe?' },
  { id: 'familia', nome: 'Família', pista: /m[aã]e|pai|irm[aã]|fam[ií]lia|av[oó]/i, pergunta: 'Com quem da sua família você é mais próxima(o)?' },
  { id: 'apoio', nome: 'Como gosta de ser apoiada(o)', pista: /quando (est[aá]|t[aá]) mal|apoi|conversou comigo/i, pergunta: 'Quando você tá mal, prefere conversar, se distrair ou ficar quieta(o)?' },
  { id: 'carinho', nome: 'Como gosta de receber carinho', pista: /carinho|abra[cç]o|presente|elogio/i, pergunta: 'O que alguém faz que te faz sentir querida(o)?' },
  { id: 'evitar', nome: 'O que não gosta', pista: /^$/, pergunta: 'Qual coisa que todo mundo ama e você não suporta?' },
];

export function mapaDescobertas(p: Pessoa) {
  const textos = [...p.disse, ...p.acho].map((n) => n.texto).join(' \n ');
  return AREAS.map((a) => {
    const porCategoria = a.categorias ? p.favoritos.some((f) => a.categorias!.includes(f.categoria)) : false;
    const conhecida = a.id === 'evitar' ? p.evitar.length > 0 : porCategoria || a.pista.test(textos);
    return { ...a, conhecida };
  });
}

export const nomeCategoria = (c: Categoria) => CATEGORIAS.find((x) => x.id === c)?.rotulo ?? 'Outro';
