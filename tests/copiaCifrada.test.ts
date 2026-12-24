import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const plugin = { guardar: vi.fn(), escolherDestino: vi.fn(), gravarEm: vi.fn() };
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'android' }, registerPlugin: () => plugin }));
const mapa = new Map<string, string>();
beforeEach(() => {
  mapa.clear();
  Object.values(plugin).forEach((f) => f.mockReset());
  vi.stubGlobal('localStorage', { getItem: (k: string) => mapa.get(k) ?? null, setItem: (k: string, v: string) => mapa.set(k, v), removeItem: (k: string) => mapa.delete(k) });
});
afterEach(() => vi.unstubAllGlobals());

async function comUmaFicha() {
  const { salvarPessoa, apagarTudo } = await import('../src/dados/db');
  const { novaPessoa } = await import('../src/dados/relacoes');
  await apagarTudo();
  const p = { ...novaPessoa('Ana Teste', 'escola', 0, 'amizade'), disse: [{ id: 'n1', texto: 'segredo inventado da Ana', em: new Date() }] };
  await salvarPessoa(p);
  return p;
}

it('a cópia cifrada não mostra as fichas e volta inteira com a senha certa', async () => {
  const { chaveDaSenha, decifrarCopia, ehCopiaCifrada, guardarChaveCopia } = await import('../src/dados/copiaCifrada');
  const { textoDaCopia } = await import('../src/dados/backup');
  const { apagarTudo, carregarPessoas, importar } = await import('../src/dados/db');
  const p = await comUmaFicha();
  guardarChaveCopia(await chaveDaSenha('senha-de-teste', 1000));
  const arquivo = await textoDaCopia();
  expect(ehCopiaCifrada(arquivo)).toBe(true);
  expect(arquivo).not.toMatch(/Ana Teste|segredo/);

  await apagarTudo();
  expect(await carregarPessoas()).toEqual([]);
  await expect(decifrarCopia(arquivo, 'senha-errada')).rejects.toThrow(/Senha errada/);
  await importar(await decifrarCopia(arquivo, 'senha-de-teste'));
  const voltou = await carregarPessoas();
  expect(voltou).toHaveLength(1);
  expect(voltou[0]).toMatchObject({ id: p.id, nome: 'Ana Teste' });
  expect(voltou[0].disse[0].texto).toBe('segredo inventado da Ana');
});

it('sem senha criada, a cópia continua no formato antigo', async () => {
  const { textoDaCopia } = await import('../src/dados/backup');
  const { lerCopia } = await import('../src/dados/db');
  await comUmaFicha();
  expect(lerCopia(await textoDaCopia()).pessoas[0].nome).toBe('Ana Teste');
});

it('senha curta é recusada', async () => {
  const { chaveDaSenha } = await import('../src/dados/copiaCifrada');
  await expect(chaveDaSenha('1234567')).rejects.toThrow(/8 caracteres/);
});

it('cópia automática no Android: só cifrada, no lugar escolhido, no máximo uma por hora', async () => {
  const { chaveDaSenha, ehCopiaCifrada, guardarChaveCopia } = await import('../src/dados/copiaCifrada');
  const { copiaAndroid, escolherDestinoAndroid, copiaAndroidFalhou } = await import('../src/dados/backup');
  await comUmaFicha();
  expect(await escolherDestinoAndroid()).toBeNull(); // sem senha, nem abre a escolha
  expect(plugin.escolherDestino).not.toHaveBeenCalled();

  guardarChaveCopia(await chaveDaSenha('senha-de-teste', 1000));
  plugin.escolherDestino.mockResolvedValue({ guardado: true, uri: 'content://drive/copia', nome: 'copia.json' });
  expect(await escolherDestinoAndroid()).toEqual({ uri: 'content://drive/copia', nome: 'copia.json' });
  expect(ehCopiaCifrada(plugin.escolherDestino.mock.lastCall![0].texto)).toBe(true);

  plugin.gravarEm.mockResolvedValue({ guardado: true });
  expect(await copiaAndroid()).toBe(false); // acabou de gravar
  expect(await copiaAndroid(true)).toBe(true);
  expect(plugin.gravarEm.mock.lastCall![0].uri).toBe('content://drive/copia');
  expect(ehCopiaCifrada(plugin.gravarEm.mock.lastCall![0].texto)).toBe(true);

  plugin.gravarEm.mockResolvedValue({ guardado: false });
  expect(await copiaAndroid(true)).toBe(false);
  expect(copiaAndroidFalhou()).toBe(true);
});
