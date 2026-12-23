import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const plugin = { transcrever: vi.fn(), pegarArquivo: vi.fn() };
let plataforma = 'android';
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => plataforma }, registerPlugin: () => plugin }));
const { extensaoDoAudio, pegarArquivoCompartilhado, tipoDoArquivo, transcrever } = await import('../src/dados/anexo');

beforeEach(() => {
  plataforma = 'android';
  plugin.transcrever.mockReset();
  vi.stubGlobal('FileReader', class {
    result = ''; onload = () => {}; onerror = () => {};
    readAsDataURL(b: Blob) { b.arrayBuffer().then((a) => { this.result = `data:x;base64,${btoa(String.fromCharCode(...new Uint8Array(a)))}`; this.onload(); }); }
  });
});
afterEach(() => vi.unstubAllGlobals());

const audio = (nome = 'PTT-1.opus', tipo = 'audio/ogg; codecs=opus') => new File(['som'], nome, { type: tipo });

describe('prints e áudios', () => {
  it('reconhece o áudio do WhatsApp mesmo sem tipo', () => {
    expect(tipoDoArquivo({ name: 'PTT-20261223-WA0001.opus', type: '' })).toBe('audio');
    expect(tipoDoArquivo({ name: 'x', type: 'image/png' })).toBe('imagem');
    expect(tipoDoArquivo({ name: 'x.pdf', type: 'application/pdf' })).toBeNull();
    expect(['a.opus', 'a.mp3', 'a.m4a'].map((name) => extensaoDoAudio({ name, type: '' }))).toEqual(['ogg', 'mp3', 'm4a']);
  });
  it('transcreve no celular e explica cada falha', async () => {
    plugin.transcrever.mockResolvedValue({ texto: ' oi, tudo bem? ' });
    expect(await transcrever(audio())).toBe('oi, tudo bem?');
    expect(plugin.transcrever).toHaveBeenCalledWith({ dados: btoa('som'), extensao: 'ogg' });
    plugin.transcrever.mockResolvedValue({ texto: '' });
    await expect(transcrever(audio())).rejects.toThrow('nenhuma fala');
    plugin.transcrever.mockRejectedValue({ code: 'indisponivel' });
    await expect(transcrever(audio())).rejects.toThrow('Transcrever');
    plataforma = 'web';
    await expect(transcrever(audio())).rejects.toThrow('navegador');
  });
  it('entrega o arquivo compartilhado', async () => {
    plugin.pegarArquivo.mockResolvedValue({ dados: btoa('som') });
    const f = await pegarArquivoCompartilhado('audio/ogg');
    expect([await f!.text(), f!.type]).toEqual(['som', 'audio/ogg']);
    expect(await pegarArquivoCompartilhado('erro')).toBeNull();
  });
});
