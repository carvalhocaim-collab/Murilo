import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Arquivos = Record<string, { content: string }>;
let gist: Arquivos | null;
let envios: number;

/** Um "aparelho" novo: outro banco, outro localStorage e os módulos carregados de novo. */
async function aparelho() {
  const { IDBFactory } = await import('fake-indexeddb');
  const fabrica = new IDBFactory();
  const mapa = new Map<string, string>();
  const guarda = { getItem: (k: string) => mapa.get(k) ?? null, setItem: (k: string, v: string) => { mapa.set(k, v); }, removeItem: (k: string) => { mapa.delete(k); } };
  const usar = () => { vi.stubGlobal('indexedDB', fabrica); vi.stubGlobal('localStorage', guarda); };
  usar();
  vi.resetModules();
  const s = await import('../src/dados/sincronia');
  const db = await import('../src/dados/db');
  await db.banco();
  return { s, db, usar };
}

beforeEach(() => {
  gist = null;
  envios = 0;
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('fetch', async (url: string, o: RequestInit = {}) => {
    if (!String(url).startsWith('https://api.github.com/gists')) return new Response('', { status: 404 });
    if (new Headers(o.headers).get('Authorization') !== 'Bearer github_pat_certo') return new Response('', { status: 401 });
    if (o.method !== 'GET') {
      envios++;
      const { files } = JSON.parse(o.body as string);
      gist = { ...gist, ...files };
      for (const k of Object.keys(gist!)) if (!gist![k]) delete gist![k];
    }
    return gist ? Response.json({ id: 'abc123', files: gist }) : new Response('', { status: 404 });
  });
});
afterEach(() => vi.unstubAllGlobals());

const escrita = (texto: string, em: number) => ({ modulo: 'm', tipo: 'abertura' as const, indice: 0, texto, em: new Date(em) });

describe('sincronização', () => {
  it('dois aparelhos ficam com tudo, e nada legível vai para o GitHub', async () => {
    const a = await aparelho();
    await a.db.salvarEscrita(escrita('segredo do celular', 1));
    const c = await a.s.criarSincronia('github_pat_certo');
    expect(JSON.stringify(gist)).not.toContain('segredo');
    expect(JSON.stringify(gist)).not.toContain(c.chave);

    const b = await aparelho();
    await b.db.salvarEscrita(escrita('texto do computador', 2));
    await b.s.entrarNaSincronia(b.s.lerCodigo(a.s.escreverCodigo(c))!);
    expect((await b.db.carregarTudo()).escritas.map((e) => e.texto).sort()).toEqual(['segredo do celular', 'texto do computador']);

    a.usar();
    await a.s.sincronizar();
    const la = (await a.db.carregarTudo()).escritas;
    expect(la.map((e) => e.texto).sort()).toEqual(['segredo do celular', 'texto do computador']);
    expect(la.every((e) => e.em instanceof Date)).toBe(true);
    const antes = envios;
    await a.s.sincronizar();
    expect(envios).toBe(antes); // nada mudou, nada é enviado
    expect((await a.db.carregarTudo()).escritas.length).toBe(2);
  });

  it('apagar tudo num aparelho desliga ali e não apaga o outro', async () => {
    const a = await aparelho();
    await a.db.salvarEscrita(escrita('x', 1));
    await a.s.criarSincronia('github_pat_certo');
    const guardado = JSON.stringify(gist);
    await a.s.desligarSincronia();
    await a.db.apagarTudo();
    await a.s.sincronizar();
    expect(JSON.stringify(gist)).toBe(guardado);
  });

  it('chave errada, token recusado e dados pela metade não mudam nada', async () => {
    const a = await aparelho();
    await a.db.salvarEscrita(escrita('x', 1));
    const c = await a.s.criarSincronia('github_pat_certo');
    const guardado = JSON.stringify(gist);
    const b = await aparelho();
    await expect(b.s.entrarNaSincronia({ ...c, chave: b.s.novaChave() })).rejects.toThrow('código');
    await expect(b.s.entrarNaSincronia({ ...c, token: 'github_pat_velho' })).rejects.toThrow('token');
    expect(b.s.lerSincronia()).toBeNull();
    expect(JSON.stringify(gist)).toBe(guardado);
    gist!['rascunho-000.txt'].content = gist!['rascunho-000.txt'].content.replace(/ 1\n/, ' 2\n');
    await expect(b.s.entrarNaSincronia(c)).rejects.toThrow('incompletos');
  });

  it('dados grandes vão em partes e voltam inteiros', async () => {
    const a = await aparelho();
    const grande = Array.from({ length: 10 }, () => [...crypto.getRandomValues(new Uint32Array(16_000))].map((n) => n.toString(36)).join(' ')).join(' ');
    await a.db.salvarEscrita(escrita(grande, 1));
    await a.db.salvarEscrita(escrita([...grande].reverse().join(''), 2));
    const c = await a.s.criarSincronia('github_pat_certo');
    expect(Object.keys(gist!).length).toBeGreaterThan(1);
    const b = await aparelho();
    await b.s.entrarNaSincronia(c);
    expect((await b.db.carregarTudo()).escritas[0].texto).toBe(grande);
  });
});
