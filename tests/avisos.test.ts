import { describe, expect, it } from 'vitest';
import { AVISOS_PADRAO, planejarAvisos } from '../src/dados/avisos';
import { falouHoje, marcarFalei, novaPessoa, ultimaConversa, type Pessoa } from '../src/dados/relacoes';

const pessoa = (nome: string, extra: Partial<Pessoa> = {}): Pessoa => ({ ...novaPessoa(nome, 'escola', 0, 'amizade'), ...extra });
// segunda-feira, 4 de janeiro de 2027, 8h
const AGORA = new Date(2027, 0, 4, 8, 0);
const ligado = (ids: string[], extra = {}) => ({ ...AVISOS_PADRAO, ligado: true, pessoas: ids, ...extra });

describe('Falei hoje', () => {
  it('marca, conta como última conversa e desmarca no mesmo dia', () => {
    const p = pessoa('Ana', { aguardando: { desde: new Date(2027, 0, 2) } });
    const marcada = marcarFalei(p, AGORA);
    expect(falouHoje(marcada, AGORA)).toBe(true);
    expect(ultimaConversa(marcada)?.getTime()).toBe(AGORA.getTime());
    expect(marcada.aguardando).toBeUndefined();
    const desfeita = marcarFalei(marcada, AGORA);
    expect(falouHoje(desfeita, AGORA)).toBe(false);
    expect(desfeita.contatos).toEqual([]);
  });
  it('a conversa importada também conta como última conversa', () => {
    const ultima = new Date(2026, 11, 20, 21, 0);
    const p = pessoa('Bia', { jeito: { exemplos: [], conversa: { remetente: 'Bia', mensagens: 10, importadaEm: new Date(), estilo: null, ultima } } });
    expect(ultimaConversa(p)?.getTime()).toBe(ultima.getTime());
  });
});

describe('avisos no celular', () => {
  const comRotina = pessoa('Bia Lima', { rotina: { semana: ['tarde'], fds: ['noite'] } });

  it('desligado ou sem ninguém escolhido, não agenda nada', () => {
    expect(planejarAvisos([comRotina], AVISOS_PADRAO, AGORA)).toEqual([]);
    expect(planejarAvisos([comRotina], ligado([]), AGORA)).toEqual([]);
  });

  it('avisa no meio da faixa do melhor horário, sem o nome no modo discreto', () => {
    const a = planejarAvisos([comRotina], ligado([comRotina.id]), AGORA, 7);
    expect(a).toHaveLength(7);
    expect(a[0].em).toEqual(new Date(2027, 0, 4, 15, 0));
    expect(a[5].em).toEqual(new Date(2027, 0, 9, 19, 0)); // sábado: começo da noite
    expect(a[0].titulo).toBe('Relações');
    expect(a[0].texto).not.toMatch(/Bia/);
  });

  it('com o nome, mostra só o nome e a faixa, nunca as anotações', () => {
    const p = pessoa('Bia Lima', {
      rotina: { semana: ['tarde'], fds: [] },
      disse: [{ id: 'n1', texto: 'segredo da ficha', em: new Date() }],
      lembretes: [{ id: 'l1', assunto: 'consulta', trecho: 'tenho consulta segunda', dia: new Date(2027, 0, 4), perguntarEm: new Date(2027, 0, 5), origem: 'manual' }],
    });
    const a = planejarAvisos([p], ligado([p.id], { discreto: false }), AGORA, 2);
    expect(a.map((x) => x.tipo)).toEqual(['horario', 'perguntar']);
    expect(a[0].texto).toBe('Bom horário para falar com Bia (tarde).');
    for (const x of a) expect(x.texto + x.titulo).not.toMatch(/segredo|consulta/);
  });

  it('respeita o máximo por dia e prefere data e lembrete ao horário', () => {
    const ana = pessoa('Ana', { rotina: { semana: ['manha'], fds: [] } });
    const caio = pessoa('Caio', { datas: [{ id: 'd', titulo: 'Aniversário', dia: '01-04' }] });
    const a = planejarAvisos([comRotina, ana, caio], ligado([comRotina.id, ana.id, caio.id], { maxDia: 1 }), AGORA, 1);
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ pessoaId: caio.id, tipo: 'data' });
  });

  it('não avisa do horário depois de "Falei hoje" nem quando está sem resposta', () => {
    const falou = marcarFalei(comRotina, AGORA);
    expect(planejarAvisos([falou], ligado([falou.id]), AGORA, 1)).toEqual([]);
    const esperando = { ...comRotina, aguardando: { desde: new Date(2027, 0, 3) } };
    expect(planejarAvisos([esperando], ligado([esperando.id]), AGORA, 1)).toEqual([]);
  });

  it('não agenda o que já passou', () => {
    const tarde = new Date(2027, 0, 4, 16, 0);
    const a = planejarAvisos([comRotina], ligado([comRotina.id]), tarde, 2);
    expect(a.map((x) => x.em.getDate())).toEqual([5]);
  });
});
