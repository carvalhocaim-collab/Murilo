// Prints, fotos, vídeos e áudios que o usuário traz para a Coruja.

import { Capacitor } from '@capacitor/core';
import { mensagens, noAndroid } from './nativo';
import type { Imagem } from './ia';

/** Lado maior do print enviado: dá para ler o texto e gasta menos. */
const LADO = 1568;
const LIMITE_AUDIO = 16 * 1024 * 1024;

export type Tipo = 'imagem' | 'audio' | 'texto' | 'video';

/** O tipo do arquivo, pelo que o aparelho informa ou pela extensão (o WhatsApp usa .opus, que alguns não reconhecem). */
export function tipoDoArquivo(f: { name: string; type: string }): Tipo | null {
  if (f.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(f.name)) return 'imagem';
  if (f.type.startsWith('audio/') || /\.(opus|ogg|oga|mp3|m4a|aac|wav|flac)$/i.test(f.name)) return 'audio';
  if (f.type.startsWith('video/') || /\.(mp4|3gp|webm|mov|mkv)$/i.test(f.name)) return 'video';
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

/** O print, foto, vídeo ou áudio que chegou pelo Compartilhar do Android. */
export async function pegarArquivoCompartilhado(tipo: string): Promise<File | null> {
  if (!noAndroid() || tipo === 'erro') return null;
  const { dados, caminho } = await mensagens.pegarArquivo();
  if (caminho) {
    // vídeo grande: lido direto do arquivo, sem passar em base64 pela ponte
    try {
      const blob = await (await fetch(Capacitor.convertFileSrc(caminho))).blob();
      return new File([blob], 'compartilhado', { type: tipo });
    } finally {
      mensagens.soltarArquivo().catch(() => {});
    }
  }
  if (!dados) return null;
  return new File([Uint8Array.from(atob(dados), (c) => c.charCodeAt(0))], 'compartilhado', { type: tipo });
}

/** Parece um print de tela (alto e fino como a tela do celular) ou uma foto? Só um palpite: você pode trocar. */
export function parecePrint(largura: number, altura: number): boolean {
  return altura / largura >= 1.85;
}

/** Quatro momentos do vídeo, num quadro 2×2: o Claude vê imagens, não vídeo. O som fica de fora. */
export async function quadrosDoVideo(f: Blob, quadros = 4): Promise<Imagem & { segundos: number }> {
  const url = URL.createObjectURL(f);
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.src = url;
  const esperar = (ev: string) => new Promise<void>((ok, erro) => {
    const t = setTimeout(() => erro(new Error('O vídeo demorou demais para abrir.')), 15000);
    v.addEventListener(ev, () => { clearTimeout(t); ok(); }, { once: true });
    v.addEventListener('error', () => { clearTimeout(t); erro(new Error('Não foi possível abrir esse vídeo. Tente um print de um momento dele.')); }, { once: true });
  });
  try {
    await esperar('loadeddata');
    const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
    const lado = 784;
    const escala = Math.min(1, lado / Math.max(v.videoWidth, v.videoHeight));
    const w = Math.max(1, Math.round(v.videoWidth * escala));
    const h = Math.max(1, Math.round(v.videoHeight * escala));
    const tela = document.createElement('canvas');
    tela.width = w * 2;
    tela.height = h * Math.ceil(quadros / 2);
    const c = tela.getContext('2d')!;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, tela.width, tela.height);
    for (let i = 0; i < quadros; i++) {
      const alvo = dur ? (dur * (i + 0.5)) / quadros : 0;
      if (Math.abs(v.currentTime - alvo) > 0.05) {
        v.currentTime = alvo;
        await esperar('seeked');
      }
      c.drawImage(v, (i % 2) * w, Math.floor(i / 2) * h, w, h);
    }
    return { tipo: 'image/jpeg', dados: tela.toDataURL('image/jpeg', 0.85).split(',')[1], segundos: Math.round(dur) };
  } finally {
    v.removeAttribute('src');
    v.load();
    URL.revokeObjectURL(url);
  }
}
