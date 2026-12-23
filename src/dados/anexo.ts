// Prints e áudios que o usuário traz para a Coruja.

import { mensagens, noAndroid } from './nativo';
import type { Imagem } from './ia';

/** Lado maior do print enviado: dá para ler o texto e gasta menos. */
const LADO = 1568;
const LIMITE_AUDIO = 16 * 1024 * 1024;

export type Tipo = 'imagem' | 'audio' | 'texto';

/** O tipo do arquivo, pelo que o aparelho informa ou pela extensão (o WhatsApp usa .opus, que alguns não reconhecem). */
export function tipoDoArquivo(f: { name: string; type: string }): Tipo | null {
  if (f.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(f.name)) return 'imagem';
  if (f.type.startsWith('audio/') || /\.(opus|ogg|oga|mp3|m4a|aac|wav|flac)$/i.test(f.name)) return 'audio';
  if (f.type === 'text/plain' || /\.txt$/i.test(f.name)) return 'texto';
  return null;
}

/** A extensão que diz ao celular como abrir o áudio. Áudio do WhatsApp é OGG com Opus. */
export function extensaoDoAudio(f: { name: string; type: string }): string {
  const t = `${f.type} ${f.name}`.toLowerCase();
  if (/mpeg|mp3/.test(t)) return 'mp3';
  if (/mp4|m4a|aac/.test(t)) return 'm4a';
  if (/wav/.test(t)) return 'wav';
  if (/flac/.test(t)) return 'flac';
  return 'ogg';
}

function paraBase64(b: Blob): Promise<string> {
  return new Promise((ok, erro) => {
    const l = new FileReader();
    l.onload = () => ok(String(l.result).split(',')[1] ?? '');
    l.onerror = () => erro(new Error('Não foi possível abrir o arquivo.'));
    l.readAsDataURL(b);
  });
}

export async function prepararImagem(f: Blob): Promise<Imagem> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(f);
  } catch {
    throw new Error('Não foi possível abrir essa imagem. Tente um print em PNG ou JPG.');
  }
  const escala = Math.min(1, LADO / Math.max(bmp.width, bmp.height));
  const tela = document.createElement('canvas');
  tela.width = Math.round(bmp.width * escala);
  tela.height = Math.round(bmp.height * escala);
  const c = tela.getContext('2d')!;
  c.fillStyle = '#fff'; // transparência viraria preto no JPEG
  c.fillRect(0, 0, tela.width, tela.height);
  c.drawImage(bmp, 0, 0, tela.width, tela.height);
  bmp.close();
  return { tipo: 'image/jpeg', dados: tela.toDataURL('image/jpeg', 0.88).split(',')[1] };
}

const NO_WHATSAPP =
  'No WhatsApp, ligue Configurações → Conversas → Transcrição de mensagens de voz. Depois, segure o áudio e toque em Transcrever, e escreva aqui o que ele diz.';

/** Transforma o áudio em texto no próprio celular. O áudio não vai para a internet. */
export async function transcrever(f: File): Promise<string> {
  if (!noAndroid()) throw new Error(`Aqui no navegador, a Coruja não consegue ouvir áudios; isso só funciona no app Android. ${NO_WHATSAPP}`);
  if (f.size > LIMITE_AUDIO) throw new Error('Esse áudio é grande demais. Tente um de até 16 MB.');
  let texto: string;
  try {
    texto = (await mensagens.transcrever({ dados: await paraBase64(f), extensao: extensaoDoAudio(f) })).texto.trim();
  } catch (e) {
    const codigo = (e as { code?: string })?.code;
    if (codigo === 'indisponivel') throw new Error(`Este celular não tem o reconhecimento de voz de que a Coruja precisa. ${NO_WHATSAPP}`);
    if (codigo === 'demorou') throw new Error('O áudio demorou demais para virar texto. Confira a internet, porque na primeira vez o celular baixa o português, e tente de novo.');
    throw new Error(`Não deu para transformar esse áudio em texto. ${NO_WHATSAPP}`);
  }
  if (!texto) throw new Error('Não achei nenhuma fala nesse áudio.');
  return texto;
}

/** O print ou áudio que chegou pelo Compartilhar do Android. */
export async function pegarArquivoCompartilhado(tipo: string): Promise<File | null> {
  if (!noAndroid() || tipo === 'erro') return null;
  const { dados } = await mensagens.pegarArquivo();
  if (!dados) return null;
  return new File([Uint8Array.from(atob(dados), (c) => c.charCodeAt(0))], 'compartilhado', { type: tipo });
}
