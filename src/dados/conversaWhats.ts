// Importar a conversa inteira exportada do WhatsApp (arquivo .txt ou .zip, "sem mídia").
// Tudo é lido no próprio aparelho. Da conversa ficam guardados só: um resumo (quantas mensagens, de quando a quando),
// o estilo contado nas mensagens dela (com mais peso no que é recente) e uma amostra de até 40 mensagens.
// À IA vai só essa amostra, e só quando você toca no botão.

import { lerHorarios } from './horarios';
import { lerEstilo, type Estilo, type Exemplo, type JeitoFalar } from './jeitoFalar';

export type MensagemWhats = { quem: string; texto: string; em?: Date; /** áudio enviado na conversa: o texto não vem no arquivo */ audio?: boolean };
export type Remetente = { nome: string; mensagens: number };
export type ResumoConversa = NonNullable<JeitoFalar['conversa']>;

/** Quantas mensagens da conversa ficam guardadas como exemplo (o resto das 40 fica para o que você guardar à mão). */
export const AMOSTRA_CONVERSA = 30;

// ---------------------------------------------------------------------------
// .zip: o WhatsApp às vezes entrega a conversa compactada
// ---------------------------------------------------------------------------

async function inflar(dados: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate-raw');
  const saida = new Blob([dados as BlobPart]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(saida).arrayBuffer());
}

/** Acha o primeiro .txt de um arquivo .zip e devolve o texto. Usa o diretório central, que sempre tem os tamanhos certos. */
export async function textoDoZip(buf: ArrayBuffer): Promise<string> {
  const b = new Uint8Array(buf);
  const v = new DataView(buf);
  let fim = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { fim = i; break; }
  if (fim < 0) throw new Error('Esse arquivo .zip parece estar incompleto.');
  const total = v.getUint16(fim + 10, true);
  let p = v.getUint32(fim + 16, true);
  for (let k = 0; k < total && v.getUint32(p, true) === 0x02014b50; k++) {
    const metodo = v.getUint16(p + 10, true);
    const comprimido = v.getUint32(p + 20, true);
    const nLen = v.getUint16(p + 28, true), xLen = v.getUint16(p + 30, true), cLen = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const nome = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nLen));
    p += 46 + nLen + xLen + cLen;
    if (!/\.txt$/i.test(nome)) continue;
    const ini = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    const bruto = b.subarray(ini, ini + comprimido);
    const dados = metodo === 0 ? bruto : metodo === 8 ? await inflar(bruto) : null;
    if (!dados) throw new Error('Não consegui abrir a compactação desse .zip.');
    return new TextDecoder('utf-8').decode(dados);
  }
  throw new Error('Não achei a conversa (.txt) dentro do .zip.');
}

/** Lê o arquivo escolhido: .txt direto, .zip abrindo o .txt de dentro. */
export async function lerArquivoConversa(f: File): Promise<string> {
  const buf = await f.arrayBuffer();
  const b = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
  if (b[0] === 0x50 && b[1] === 0x4b) return textoDoZip(buf);
  return new TextDecoder('utf-8').decode(buf);
}

// ---------------------------------------------------------------------------
// Separar quem disse o quê
// ---------------------------------------------------------------------------

// Android: "24/12/2026 14:05 - Nome: texto" ou "24/12/26, 14:05 - Nome: texto". iPhone: "[24/12/2026, 14:05:33] Nome: texto".
// Android em português também escreve "5:25 da tarde", "12:38 da madrugada".
const LINHA = /^\u200e?\s*\[?(\d{1,2})\/(\d{1,2})\/(\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*(?:(?:da|de)\s+(madrugada|manh[ãa]|tarde|noite)|([ap])\.?\s?m\.?)?\]?\s*(?:-\s*)?([^:]{1,60}?):\s?(.*)$/i;
const LINHA_SISTEMA = /^\u200e?\s*\[?\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}/;
const IGNORAR = /^\u200e?\s*(?:<[^<>]{3,40}(?:omitted|oculta|ocultad[oa]|omitid[oa])>|<?\s*(?:m[íi]dia oculta|media omitted|arquivo de m[íi]dia oculto)\s*>?|mensagem apagada|esta mensagem foi apagada|voc[êe] apagou esta mensagem|this message was deleted|null|.*\(arquivo anexado\)|imagem ocultada|figurinha omitida|v[íi]deo omitido|[áa]udio ocultado|sticker omitted|image omitted|audio omitted|video omitted|<esta mensagem foi editada>)\s*$/i;

const AUDIO = /^(?:PTT-\S+\.opus \(arquivo anexado\)|<?\s*[áa]udio (?:ocultado|omitido)\s*>?|audio omitted|\S+\.opus \(file attached\))$/i;

/** "12:38 da madrugada" = 0:38; "5:25 da tarde" = 17:25; "12:10 da tarde" = 12:10; "8 pm" = 20. */
function hora24(h: number, periodo?: string, ampm?: string): number {
  const p = (periodo ?? '').toLowerCase();
  if (p === 'madrugada' || p.startsWith('manh') || ampm?.toLowerCase() === 'a') return h === 12 ? 0 : h;
  if (p === 'tarde' || p === 'noite' || ampm?.toLowerCase() === 'p') return h === 12 ? 12 : h + 12;
  return h;
}

/** Lê a conversa exportada. Mensagens de várias linhas são juntadas; avisos do WhatsApp e mídias ocultas saem. */
export function analisarConversa(bruto: string): MensagemWhats[] {
  const out: MensagemWhats[] = [];
  let aberta = false;
  for (const linha of bruto.replace(/\r/g, '').split('\n')) {
    const m = linha.match(LINHA);
    if (m) {
      const [, d, mes, a, h, mi, periodo, ampm, quem, texto] = m;
      const ano = a.length === 2 ? 2000 + +a : +a;
      out.push({ quem: quem.replace(/\u200e/g, '').trim(), texto, em: new Date(ano, +mes - 1, +d, hora24(+h, periodo, ampm), +mi) });
      aberta = true;
    } else if (LINHA_SISTEMA.test(linha)) {
      aberta = false; // aviso do WhatsApp sem remetente ("as mensagens são protegidas…", "fulano entrou")
    } else if (aberta && out.length) {
      out[out.length - 1].texto += `\n${linha}`;
    }
  }
  return out
    .map((x) => ({ ...x, texto: x.texto.replace(/\u200e/g, '').replace(/\s*<(?:mensagem editada|this message was edited)>\s*$/i, '').trim() }))
    .map((x) => (AUDIO.test(x.texto) ? { ...x, texto: '', audio: true } : x))
    .filter((x) => x.audio || (x.texto && !IGNORAR.test(x.texto)));
}

const sem = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Quem aparece na conversa, de quem mais escreveu para quem menos. */
export function remetentes(msgs: MensagemWhats[]): Remetente[] {
  const c = new Map<string, number>();
  for (const m of msgs) if (!m.audio) c.set(m.quem, (c.get(m.quem) ?? 0) + 1);
  return [...c.entries()].map(([nome, mensagens]) => ({ nome, mensagens })).sort((a, b) => b.mensagens - a.mensagens);
}

/** Palpite de quem é a pessoa da ficha: o nome que bate; senão, nada (você escolhe). Contatos salvos com outro nome são comuns. */
export function palpiteRemetente(rs: Remetente[], nomeFicha: string): string | null {
  const alvo = sem(nomeFicha).split(/\s+/);
  const bate = rs.find((r) => sem(r.nome).split(/\s+/)[0] === alvo[0]) ?? rs.find((r) => alvo[0].length >= 3 && sem(r.nome).includes(alvo[0]));
  return bate?.nome ?? null;
}

// ---------------------------------------------------------------------------
// Amostra e estilo, com mais peso no que é recente
// ---------------------------------------------------------------------------

/**
 * Escolhe até `quantas` mensagens da pessoa: dois terços do período mais recente (o último quarto da conversa)
 * e o resto espalhado pelo passado. Pula mensagens muito curtas ("ok", "kkk") e repetidas.
 */
export function amostraRecente(msgs: MensagemWhats[], quantas = AMOSTRA_CONVERSA): MensagemWhats[] {
  const vistas = new Set<string>();
  const boas = msgs.filter((m) => {
    const t = m.texto.trim();
    const k = sem(t);
    // fora da amostra: links, números longos (chave pix, documento, telefone) e endereços
    if (t.length < 12 || t.length > 600 || vistas.has(k) || /https?:\/\/|\d[\d.\-\s/]{6,}\d|\b(?:rua|r\.|avenida|av\.|travessa|alameda|estrada)\s+\p{Lu}/iu.test(t)) return false;
    vistas.add(k);
    return true;
  });
  if (boas.length <= quantas) return boas;
  const corte = Math.floor(boas.length * 0.75);
  const recentes = boas.slice(corte), antigas = boas.slice(0, corte);
  const nRec = Math.min(recentes.length, Math.round(quantas * (2 / 3)));
  const nAnt = quantas - nRec;
  const espalhar = (xs: MensagemWhats[], n: number) => (n <= 0 ? [] : Array.from({ length: n }, (_, i) => xs[Math.floor(((i + 0.5) * xs.length) / n)]));
  return [...espalhar(antigas, nAnt), ...espalhar(recentes, nRec)];
}

/** Estilo contado com mais peso no recente: as últimas 600 mensagens contam inteiras, as antigas entram por amostra. */
export function estiloPonderado(msgs: MensagemWhats[]): Estilo | null {
  const recentes = msgs.slice(-600);
  const antigas = msgs.slice(0, -600);
  const passo = Math.max(1, Math.ceil(antigas.length / 200));
  const uso = [...antigas.filter((_, i) => i % passo === 0), ...recentes];
  return lerEstilo(uso.map((m, i) => ({ id: String(i), texto: m.texto, fonte: 'texto' as const, em: m.em ?? new Date() })));
}

/** Monta o que fica guardado na ficha a partir da conversa inteira. */
export function importarConversa(msgs: MensagemWhats[], remetente: string, novoId: () => string, agora = new Date(), eu?: string) {
  const audios = msgs.filter((m) => m.quem === remetente && m.audio).length;
  const dela = msgs.filter((m) => m.quem === remetente && !m.audio);
  const datas = dela.map((m) => m.em).filter((d): d is Date => !!d && !isNaN(+d));
  const resumo: ResumoConversa = {
    remetente,
    mensagens: dela.length,
    audios,
    ...(datas.length ? { primeira: datas[0], ultima: datas[datas.length - 1] } : {}),
    importadaEm: agora,
    estilo: estiloPonderado(dela),
    ...(eu ? { meu: lerMeuJeito(msgs, eu, remetente), horarios: lerHorarios(msgs, eu, remetente) } : {}),
  };
  const exemplos: Exemplo[] = amostraRecente(dela).map((m) => ({ id: novoId(), texto: m.texto.slice(0, 1500), fonte: 'texto', em: m.em ?? agora }));
  return { resumo, exemplos };
}

// ---------------------------------------------------------------------------
// O seu jeito na conversa: dicas para mensagens de mais conexão
// ---------------------------------------------------------------------------
// Baseado em pesquisa sobre conversa e vínculo: responder aos "convites" do outro (Gottman, "bids"),
// reagir com interesse às boas notícias (Gable, 2004, resposta ativa e construtiva), fazer perguntas de continuação
// (Huang e colegas, 2017) e dividir a iniciativa. Tudo contado no aparelho; nada sai do celular.

export type MeuJeito = {
  minhas: number;
  /** % das suas mensagens com pergunta */
  perguntas: number;
  /** palavras por mensagem: suas e dela */
  minhasPalavras: number;
  delaPalavras: number;
  /** % das conversas (depois de 6 h de silêncio) que você começou */
  iniciativa: number;
  /** mensagens longas dela (15+ palavras) que você respondeu só com algo curtinho ("kkk", "sim", "nossa") */
  curtasParaLongas: number;
  longasDela: number;
  /** perguntas dela que ficaram sem resposta sua no mesmo dia */
  perguntasSemResposta: number;
  perguntasDela: number;
  /** % das suas respostas que devolvem com uma pergunta quando ela conta algo */
  continuacao: number;
  /** suas mensagens que são só o nome dela ("Rafa", "RAFAAA"), para chamar e esperar */
  soNome: number;
};

export type DicaConexao = { titulo: string; texto: string; exemplo?: string };

const palavras = (t: string) => t.split(/\s+/).filter(Boolean).length;
const CURTINHA = /^(?:k{2,}|(?:ha){2,}|rs+|sim|s|n|não|nao|ok|blz|beleza|nossa|sério|serio|aham|uhum|ss|top|massa|daora|legal|verdade|pois é|é|eh|ata|ah|oxe|mds|kk|😂|🤣|😭|👍|❤️|\p{Extended_Pictographic})[\s!?.]*$/iu;

/** Lê como você escreve com a pessoa. `eu` é o seu nome na conversa. Sem mensagens suficientes, devolve null. */
export function lerMeuJeito(msgs: MensagemWhats[], eu: string, ela: string): MeuJeito | null {
  const txt = msgs.filter((m) => !m.audio && (m.quem === eu || m.quem === ela));
  const minhas = txt.filter((m) => m.quem === eu);
  const delas = txt.filter((m) => m.quem === ela);
  if (minhas.length < 10 || delas.length < 10) return null;
  const media = (xs: MensagemWhats[]) => Math.round((xs.reduce((s, m) => s + palavras(m.texto), 0) / xs.length) * 10) / 10;
  // conversas e iniciativa (todas as mensagens, inclusive áudio, contam como começo)
  const todas = msgs.filter((m) => m.em && (m.quem === eu || m.quem === ela));
  let conversas = 0, minhasIniciativas = 0;
  todas.forEach((m, i) => {
    const antes = todas[i - 1];
    if (!antes || +m.em! - +antes.em! > 6 * 36e5) { conversas++; if (m.quem === eu) minhasIniciativas++; }
  });
  // respostas: a próxima mensagem minha depois de uma dela
  // (áudios contam como resposta, mas não dá para saber o que diziam)
  const conv = msgs.filter((m) => m.quem === eu || m.quem === ela);
  let longas = 0, curtas = 0, pergDela = 0, semResp = 0, relatos = 0, devolvi = 0;
  for (let i = 0; i < conv.length; i++) {
    const m = conv[i];
    if (m.quem !== ela || conv[i + 1]?.quem === ela) continue; // olha o fim de cada sequência dela
    const resp = conv[i + 1];
    const respondeu = !!resp && (!m.em || !resp.em || +resp.em - +m.em < 24 * 36e5);
    const bloco: string[] = [];
    for (let k = i; k >= 0 && conv[k].quem === ela; k--) if (!conv[k].audio) bloco.unshift(conv[k].texto);
    const tudo = bloco.join(' ');
    if (palavras(tudo) >= 15) {
      longas++;
      if (respondeu && !resp.audio && CURTINHA.test(resp.texto.trim())) curtas++;
      if (!tudo.includes('?') && !(respondeu && resp.audio)) { relatos++; if (respondeu && resp.texto.includes('?')) devolvi++; }
    }
    if (tudo.includes('?')) { pergDela++; if (!respondeu) semResp++; }
  }
  return {
    minhas: minhas.length,
    perguntas: pct(minhas.filter((m) => m.texto.includes('?')).length, minhas.length),
    minhasPalavras: media(minhas),
    delaPalavras: media(delas),
    iniciativa: pct(minhasIniciativas, conversas),
    curtasParaLongas: curtas,
    longasDela: longas,
    perguntasSemResposta: semResp,
    perguntasDela: pergDela,
    continuacao: pct(devolvi, relatos),
    soNome: minhas.filter((m) => soONome(m.texto, ela)).length,
  };
}

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

/** "Rafa", "RAFAAA", "rafa?" → é só o nome. Compara sem acento e sem letras repetidas. */
function soONome(texto: string, nome: string): boolean {
  const limpa = (t: string) => sem(t).replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
  const n = limpa(nome.split(/\s+/)[0]);
  return n.length >= 2 && limpa(texto) === n && texto.trim().length <= nome.length + 8;
}

/** Até 4 dicas, das mais úteis para as menos, a partir do que foi contado. Sempre com o seu jeito, sem frases para decorar. */
export function dicasConexao(j: MeuJeito, nome: string): DicaConexao[] {
  const d: (DicaConexao & { peso: number })[] = [];
  if (j.longasDela >= 3 && j.curtasParaLongas / j.longasDela >= 0.2) d.push({
    peso: j.curtasParaLongas / j.longasDela + 0.5,
    titulo: 'Quando contam muito, responda com mais',
    texto: `Em ${j.curtasParaLongas} de ${j.longasDela} vezes que ${nome} mandou um textão, a resposta foi só algo curtinho (“kkk”, “nossa”, “sério”). Para quem contou, isso pode soar como desinteresse, mesmo sem ser. Pegue um detalhe do que foi dito e comente ou pergunte sobre ele.`,
    exemplo: 'Em vez de “nossa kkk”: “nossa, e aí? ela falou isso na sua cara mesmo?”',
  });
  if (j.soNome >= 5 && j.soNome / j.minhas >= 0.05) d.push({
    peso: Math.min(1, j.soNome / j.minhas * 4) + 0.2,
    titulo: 'Mande o assunto junto com o nome',
    texto: `${j.soNome} mensagens suas foram só “${nome}”, para chamar e depois falar. Quem recebe fica esperando sem saber o assunto, e às vezes imagina algo ruim. Escreva tudo numa mensagem só: o nome, o assunto e, se for pergunta, a pergunta.`,
    exemplo: `Em vez de “${nome}” e depois “queria te perguntar”: “${nome}, bora jogar hoje às 20h?”`,
  });
  if (j.continuacao < 35 && j.longasDela >= 3) d.push({
    peso: (35 - j.continuacao) / 35 + 0.3,
    titulo: 'Faça a pergunta de continuação',
    texto: `Quando ${nome} conta algo, só ${j.continuacao}% das suas respostas devolvem uma pergunta sobre o assunto. Pesquisas com conversas reais mostram que perguntas que continuam o que o outro disse fazem a pessoa gostar mais da conversa e de quem perguntou.`,
    exemplo: '“e como você ficou depois disso?”, “o que foi a melhor parte?”',
  });
  if (j.perguntasDela >= 3 && j.perguntasSemResposta / j.perguntasDela >= 0.2) d.push({
    peso: j.perguntasSemResposta / j.perguntasDela + 0.4,
    titulo: 'Não deixe pergunta no vácuo',
    texto: `${j.perguntasSemResposta} de ${j.perguntasDela} perguntas de ${nome} ficaram sem resposta sua no mesmo dia. Pergunta é um convite para conversar. Se não der para responder na hora, um “já te respondo direito” resolve.`,
  });
  if (j.iniciativa < 35) d.push({
    peso: (35 - j.iniciativa) / 35,
    titulo: 'Puxe conversa mais vezes',
    texto: `Você começou ${j.iniciativa}% das conversas. Quando um lado sempre começa, ele pode sentir que gosta mais. Puxe assunto com algo que lembrou ${nome}: um meme, uma música, algo que contou.`,
  });
  if (j.iniciativa > 75) d.push({
    peso: (j.iniciativa - 75) / 25,
    titulo: 'Deixe espaço para a pessoa vir',
    texto: `Você começou ${j.iniciativa}% das conversas. É ótimo mostrar interesse, mas deixe às vezes que ${nome} venha até você. Isso ajuda a ver o ritmo de ${nome}.`,
  });
  if (j.minhasPalavras > j.delaPalavras * 2 && j.minhasPalavras >= 10) d.push({
    peso: 0.5,
    titulo: 'Equilibre o tamanho',
    texto: `Suas mensagens têm umas ${Math.round(j.minhasPalavras)} palavras, e as de ${nome} umas ${Math.round(j.delaPalavras)}. Mensagens muito maiores que as do outro podem pesar. Tente chegar mais perto do tamanho das mensagens de ${nome}.`,
  });
  if (j.perguntas < 10) d.push({
    peso: 0.35,
    titulo: 'Pergunte mais',
    texto: `Só ${j.perguntas}% das suas mensagens têm pergunta. Perguntas sobre a vida de ${nome} (não só “e aí?”) mostram que você quer conhecer ${nome}.`,
  });
  d.sort((a, b) => b.peso - a.peso);
  const out = d.slice(0, 4).map(({ peso: _peso, ...x }) => x);
  if (!out.length) out.push({ titulo: 'Você está indo bem', texto: `Pelo que deu para contar, você responde ao que ${nome} conta, pergunta e divide a iniciativa. Continue reagindo com interesse às coisas boas que ${nome} conta: isso é o que mais aproxima.` });
  return out;
}
