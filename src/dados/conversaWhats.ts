// Importar a conversa inteira exportada do WhatsApp (arquivo .txt ou .zip, "sem mídia").
// Tudo é lido no próprio aparelho. Da conversa ficam guardados só: um resumo (quantas mensagens, de quando a quando),
// o estilo contado nas mensagens dela (com mais peso no que é recente) e uma amostra de até 40 mensagens.
// À IA vai só essa amostra, e só quando você toca no botão.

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
const IGNORAR = /^\u200e?\s*(?:<?\s*(?:m[íi]dia oculta|media omitted|arquivo de m[íi]dia oculto)\s*>?|mensagem apagada|esta mensagem foi apagada|voc[êe] apagou esta mensagem|this message was deleted|null|.*\(arquivo anexado\)|imagem ocultada|figurinha omitida|v[íi]deo omitido|[áa]udio ocultado|sticker omitted|image omitted|audio omitted|video omitted|<esta mensagem foi editada>)\s*$/i;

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
    if (t.length < 12 || t.length > 600 || vistas.has(k) || /https?:\/\//.test(t)) return false;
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
export function importarConversa(msgs: MensagemWhats[], remetente: string, novoId: () => string, agora = new Date()) {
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
  };
  const exemplos: Exemplo[] = amostraRecente(dela).map((m) => ({ id: novoId(), texto: m.texto.slice(0, 1500), fonte: 'texto', em: m.em ?? agora }));
  return { resumo, exemplos };
}
