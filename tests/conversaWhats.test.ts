import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { amostraRecente, analisarConversa, dicasConexao, importarConversa, lerMeuJeito, palpiteRemetente, remetentes, textoDoZip } from '../src/dados/conversaWhats';

const ANDROID = [
  '01/03/2025 10:00 - As mensagens e as ligações são protegidas com a criptografia de ponta a ponta.',
  '01/03/2025 10:01 - Bia: oii, tudo bem com você?? kkkk',
  '01/03/2025 10:02 - Eu: tudo e com você',
  '01/03/2025 10:03 - Bia: <Mídia oculta>',
  '02/03/2025 21:15 - Bia: hoje foi um dia muito puxado',
  'mas deu tudo certo no final 😊',
  '02/03/2025 21:16 - Eu: que bom!',
].join('\n');
const IPHONE = '[24/12/2026, 14:05:33] Bia Lima: mano que saudade de você kkkk\n[24/12/2026, 14:06:01] Caio: também!!\n[24/12/2026, 14:06:30] Bia Lima: \u200eimagem ocultada';

function zip(nome: string, texto: string): ArrayBuffer {
  const dados = Buffer.from(texto, 'utf8');
  const comp = deflateRawSync(dados);
  const n = Buffer.from(nome);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(dados.length, 22); local.writeUInt16LE(n.length, 26);
  const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(8, 10); central.writeUInt32LE(comp.length, 20); central.writeUInt32LE(dados.length, 24); central.writeUInt16LE(n.length, 28); central.writeUInt32LE(0, 42);
  const inicioCentral = 30 + n.length + comp.length;
  const fim = Buffer.alloc(22); fim.writeUInt32LE(0x06054b50, 0); fim.writeUInt16LE(1, 8); fim.writeUInt16LE(1, 10); fim.writeUInt32LE(46 + n.length, 12); fim.writeUInt32LE(inicioCentral, 16);
  const tudo = Buffer.concat([local, n, comp, central, n, fim]);
  return tudo.buffer.slice(tudo.byteOffset, tudo.byteOffset + tudo.length);
}

describe('conversa do WhatsApp', () => {
  it('lê o formato do Android: junta linhas, tira avisos e mídia', () => {
    const msgs = analisarConversa(ANDROID);
    expect(msgs.map((m) => m.quem)).toEqual(['Bia', 'Eu', 'Bia', 'Eu']);
    expect(msgs[2].texto).toBe('hoje foi um dia muito puxado\nmas deu tudo certo no final 😊');
    expect(msgs[2].em?.getDate()).toBe(2);
  });

  it('lê o formato do iPhone e conta quem escreveu', () => {
    const msgs = analisarConversa(IPHONE);
    expect(remetentes(msgs)).toEqual([{ nome: 'Bia Lima', mensagens: 1 }, { nome: 'Caio', mensagens: 1 }]);
  });

  it('acha a pessoa pelo nome, e não chuta quando o contato tem outro nome', () => {
    const rs = remetentes(analisarConversa(IPHONE));
    expect(palpiteRemetente(rs, 'Bia')).toBe('Bia Lima');
    expect(palpiteRemetente(rs, 'Ana')).toBeNull();
  });

  it('abre a conversa de dentro de um .zip', async () => {
    expect(await textoDoZip(zip('Conversa do WhatsApp com Bia.txt', ANDROID))).toBe(ANDROID);
  });

  it('a amostra tem 30 mensagens, a maioria recente, sem repetidas nem curtas', () => {
    const msgs = Array.from({ length: 1000 }, (_, i) => ({ quem: 'Bia', texto: `mensagem número ${i} do dia`, em: new Date(2025, 0, 1 + i) }));
    msgs.push({ quem: 'Bia', texto: 'ok', em: new Date() });
    const a = amostraRecente(msgs);
    expect(a).toHaveLength(30);
    expect(a.filter((m) => +m.texto.split(' ')[2] >= 750).length).toBe(20);
    expect(new Set(a.map((m) => m.texto)).size).toBe(30);
  });

  it('guarda só o resumo, o estilo e a amostra da pessoa escolhida', () => {
    let n = 0;
    const { resumo, exemplos } = importarConversa(analisarConversa(ANDROID), 'Bia', () => String(n++));
    expect(resumo.mensagens).toBe(2);
    expect(resumo.estilo?.mensagens).toBe(2);
    expect(resumo.primeira?.getDate()).toBe(1);
    expect(exemplos.every((e) => !e.texto.includes('que bom'))).toBe(true);
  });
});

describe('formato com período do dia e áudios', () => {
  const PT = [
    '31/05/2026 12:38 da madrugada - As mensagens e ligações são protegidas com a criptografia de ponta a ponta.',
    '06/06/2026 5:25 da tarde - Caio: \u200ePTT-20260606-WA0001.opus (arquivo anexado)',
    '06/06/2026 5:26 da tarde - Bia: \u200ePTT-20260606-WA0002.opus (arquivo anexado)',
    '06/06/2026 10:32 da noite - Bia: amanhã tem prova de história, socorro',
    '07/06/2026 9:05 da manhã - Bia: \u200eSTK-20260607-WA0003.webp (arquivo anexado)',
    '07/06/2026 12:10 da tarde - Caio: boa sorte!!',
  ].join('\n');
  it('converte "da tarde", "da noite" e "da madrugada" para a hora certa', () => {
    const msgs = analisarConversa(PT);
    const prova = msgs.find((m) => m.texto.includes('prova'))!;
    expect(prova.em?.getHours()).toBe(22);
    expect(msgs.find((m) => m.texto === 'boa sorte!!')!.em?.getHours()).toBe(12);
  });
  it('conta os áudios de cada um e tira figurinhas', () => {
    const msgs = analisarConversa(PT);
    expect(remetentes(msgs)).toEqual([{ nome: 'Bia', mensagens: 1 }, { nome: 'Caio', mensagens: 1 }]);
    const { resumo } = importarConversa(msgs, 'Bia', () => 'x');
    expect(resumo.audios).toBe(1);
    expect(resumo.mensagens).toBe(1);
  });
});

describe('seu jeito na conversa', () => {
  const linhas: string[] = [];
  for (let d = 1; d <= 14; d++) {
    const dia = `${String(d).padStart(2, '0')}/05/2026`;
    linhas.push(`${dia} 9:00 da manhã - Bia: hoje aconteceu uma coisa muito doida na escola, a professora brigou com a sala inteira por causa de um celular que tocou`);
    linhas.push(`${dia} 9:05 da manhã - Caio: ${d % 2 ? 'kkkk' : 'nossa'}`);
    linhas.push(`${dia} 9:10 da manhã - Bia: você vai na festa sábado?`);
    linhas.push(`${dia} 9:12 da manhã - Caio: vou sim`);
  }
  const msgs = analisarConversa(linhas.join('\n'));
  it('conta respostas curtas a textões, perguntas e iniciativa', () => {
    const j = lerMeuJeito(msgs, 'Caio', 'Bia')!;
    expect(j.longasDela).toBe(14);
    expect(j.curtasParaLongas).toBe(14);
    expect(j.iniciativa).toBe(0);
    expect(j.perguntasSemResposta).toBe(0);
  });
  it('as dicas começam pelo que mais pesa', () => {
    const d = dicasConexao(lerMeuJeito(msgs, 'Caio', 'Bia')!, 'Bia');
    expect(d[0].titulo).toMatch(/contam muito/i);
    expect(d.length).toBeLessThanOrEqual(4);
    expect(d.some((x) => /Puxe conversa/.test(x.titulo))).toBe(true);
  });
  it('a importação guarda o seu jeito quando a conversa é a dois', () => {
    const { resumo } = importarConversa(msgs, 'Bia', () => 'x', new Date(), 'Caio');
    expect(resumo.meu?.minhas).toBe(28);
  });
});

describe('cuidados na amostra e no seu jeito', () => {
  it('a amostra deixa de fora números longos, endereços e links', () => {
    const base = { quem: 'Bia', em: new Date() };
    const a = amostraRecente([
      { ...base, texto: 'minha chave é 123.456.789-00 tá' },
      { ...base, texto: 'fica na Rua das Flores, 10, perto do metrô' },
      { ...base, texto: 'olha isso https://exemplo.com muito bom' },
      { ...base, texto: 'hoje eu fui no teatro e amei a peça' },
    ]);
    expect(a.map((m) => m.texto)).toEqual(['hoje eu fui no teatro e amei a peça']);
  });
  it('tira avisos como <Video note omitted> e conta chamadas só com o nome', () => {
    const linhas = ['01/05/2026 9:00 da manhã - Caio: <Video note omitted>'];
    for (let i = 0; i < 12; i++) {
      linhas.push(`0${1 + (i % 9)}/05/2026 9:0${i % 10} da manhã - Caio: ${i % 2 ? 'BIAAA' : 'Bia?'}`);
      linhas.push(`0${1 + (i % 9)}/05/2026 9:1${i % 10} da manhã - Bia: oi, fala que eu to aqui`);
    }
    const msgs = analisarConversa(linhas.join('\n'));
    expect(msgs.some((m) => m.texto.includes('omitted'))).toBe(false);
    const j = lerMeuJeito(msgs, 'Caio', 'Bia')!;
    expect(j.soNome).toBe(12);
    expect(dicasConexao(j, 'Bia')[0].titulo).toMatch(/assunto junto/);
  });
});
