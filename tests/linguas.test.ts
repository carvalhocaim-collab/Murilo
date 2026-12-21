import { describe, expect, it } from 'vitest';
import {
  CARTOES_LINGUAS, CONSIGO, FRASES_RU, INDICE_FRASE, INDICE_INPUT, INDICE_NIVEL, MODULO_LINGUAS, TEXTOS,
  alfabetoCompleto, cartoesMinhas, comecoDaLingua, falaDoCartao, idDoYoutube, linguaDoCartao, mesDeEstudo, minutosPorSemana, montarConversaLingua,
  nivelEstimado, planoDoDia, proximoTeste, registrarFrasesMinhas, registrosInput, resumoInput, semAcento, separarCorrecao, sessaoDoDia, testesNivel,
  type RespostaConsigo,
} from '../src/dados/linguas';
import { cartaoPorId, ehCartaoDaTrilha, perguntaARevisar, type CartaoConteudo } from '../src/conteudo';
import { LIMIAR_FIRME_DIAS, novoEstado, responder, Rating, type Estados } from '../src/dados/srs';
import type { Escrita } from '../src/dados/db';

const dia = (d: string) => new Date(`${d}T12:00:00`);
const escrita = (indice: number, obj: unknown, em: Date, id?: number): Escrita => ({
  id, modulo: MODULO_LINGUAS, tipo: 'questionario', indice, texto: JSON.stringify(obj), em,
});

describe('cartões de línguas', () => {
  it('têm ids únicos, entram no mapa do app e não contam para o templo', () => {
    const ids = CARTOES_LINGUAS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CARTOES_LINGUAS) {
      expect(cartaoPorId.get(c.id)).toBe(c);
      expect(ehCartaoDaTrilha(c.id)).toBe(false);
      expect(perguntaARevisar(c)).toBe(true);
      expect(linguaDoCartao(c.id)).toMatch(/^(en|ru)$/);
      expect(falaDoCartao(c.id)).toBeTruthy();
    }
  });

  it('usa o mesmo limiar de "firme" que as revisões', () => {
    expect(LIMIAR_FIRME_DIAS).toBe(14);
  });

  it('tira o acento de sílaba tônica do russo', () => {
    expect(semAcento('Спаси́бо')).toBe('Спасибо');
    expect(semAcento('всё')).toBe('всё');
  });

  it('cada palavra russa de mais de uma sílaba nas frases marca a tônica', () => {
    const vogais = /[аеёиоуыэюя]/gi;
    for (const f of FRASES_RU.filter((x) => x.grupo !== 'Alfabeto')) {
      for (const palavra of f.alvo.split(/[\s.,!?/…]+/).filter(Boolean)) {
        const n = (semAcento(palavra).match(vogais) ?? []).length;
        if (n > 1) expect(palavra.includes('\u0301') || palavra.includes('ё'), `${f.id}: ${palavra}`).toBe(true);
      }
    }
  });
});

describe('sessão do dia', () => {
  const cartoes = CARTOES_LINGUAS.filter((c) => c.id.startsWith('l.en.'));

  it('traz no máximo as novas do limite, sem contar as já vistas hoje', () => {
    const agora = dia('2026-12-21');
    const estados: Estados = new Map();
    expect(sessaoDoDia('en', estados, cartoes, agora, 8).novos).toHaveLength(8);
    for (const c of cartoes.slice(0, 3)) estados.set(c.id, novoEstado(c.id, agora));
    const s = sessaoDoDia('en', estados, cartoes, agora, 8);
    expect(s.novos).toHaveLength(5);
    expect(s.novos[0].id).toBe(cartoes[3].id);
  });

  it('põe as vencidas para revisar', () => {
    const ontem = dia('2026-12-20');
    const estados: Estados = new Map();
    const e = responder(novoEstado(cartoes[0].id, ontem), Rating.Good, ontem, 0.9);
    estados.set(e.id, e);
    const depois = new Date(e.card.due.getTime() + 1000);
    expect(sessaoDoDia('en', estados, cartoes, depois, 8).revisar.map((c) => c.id)).toEqual([cartoes[0].id]);
  });

  it('no russo, o alfabeto vem antes das frases', () => {
    const ru = CARTOES_LINGUAS.filter((c) => c.id.startsWith('l.ru.'));
    const letras = FRASES_RU.filter((f) => f.grupo === 'Alfabeto').length;
    const estados: Estados = new Map();
    const s = sessaoDoDia('ru', estados, ru, dia('2026-12-21'), 5);
    expect(s.novos.every((c) => FRASES_RU.find((f) => `l.ru.${f.id}` === c.id)?.grupo === 'Alfabeto')).toBe(true);
    expect(alfabetoCompleto(estados)).toBe(false);
    for (const c of ru.slice(0, letras)) estados.set(c.id, novoEstado(c.id, dia('2026-12-01')));
    expect(alfabetoCompleto(estados)).toBe(true);
  });
});

describe('frases guardadas por você', () => {
  it('viram cartões, entram no mapa e são lidas pela voz', () => {
    const es = [
      escrita(INDICE_FRASE, { lingua: 'en', alvo: 'I agree.', pt: 'Concordo.', origem: 'TED' }, dia('2026-12-21'), 7),
      escrita(INDICE_FRASE, { lingua: 'en', alvo: '  ', pt: 'vazia', origem: '' }, dia('2026-12-21'), 8),
      { ...escrita(INDICE_FRASE, {}, dia('2026-12-21'), 9), texto: 'não é json' },
    ];
    const cs = cartoesMinhas(es);
    expect(cs).toHaveLength(1);
    expect(cs[0].id).toBe('l.en.minha-7');
    expect(cs[0].frente).toContain('Concordo.');
    const mapa = new Map<string, CartaoConteudo>();
    registrarFrasesMinhas(es, mapa);
    expect(mapa.get('l.en.minha-7')?.verso).toContain('I agree.');
    expect(falaDoCartao('l.en.minha-7')).toBe('I agree.');
    expect(perguntaARevisar(cs[0])).toBe(false);
  });
});

describe('horas de input', () => {
  const agora = dia('2026-12-21');
  const es = [
    escrita(INDICE_INPUT, { lingua: 'en', tipo: 'video', titulo: 'A', minutos: 30, entendi: 60 }, dia('2026-12-21')),
    escrita(INDICE_INPUT, { lingua: 'en', tipo: 'podcast', titulo: 'B', minutos: 45, entendi: 80 }, dia('2026-12-16')),
    escrita(INDICE_INPUT, { lingua: 'en', tipo: 'leitura', titulo: 'C', minutos: 60, entendi: 70 }, dia('2026-11-01')),
    escrita(INDICE_INPUT, { lingua: 'ru', tipo: 'video', titulo: 'D', minutos: 20, entendi: 10 }, dia('2026-12-21')),
  ];

  it('soma por língua, hoje e nos últimos 7 dias', () => {
    const r = resumoInput(registrosInput(es, 'en'), agora);
    expect(r.minutos).toBe(135);
    expect(r.hoje).toBe(30);
    expect(r.ultimos7).toBe(75);
    expect(r.entendi).toBe(70);
    expect(r.proximo).toBe(10);
  });

  it('agrupa por semana, de segunda a domingo', () => {
    const s = minutosPorSemana(registrosInput(es, 'en'), agora, 2);
    expect(s.map((x) => x.minutos)).toEqual([45, 30]);
  });
});

describe('teste de nível', () => {
  const todas = (v: RespostaConsigo) => CONSIGO.map(() => v);
  it('estima sem pular níveis', () => {
    expect(nivelEstimado(todas(0))).toBe('Pré-A1');
    expect(nivelEstimado(todas(2))).toBe('B1');
    const r = CONSIGO.map((f) => (f.nivel === 'A1' ? 2 : f.nivel === 'B1' ? 2 : 0) as RespostaConsigo);
    expect(nivelEstimado(r)).toBe('A1');
  });

  it('marca o próximo teste para 90 dias depois', () => {
    const es = [escrita(INDICE_NIVEL, { lingua: 'en', respostas: todas(2), frasesFirmes: 3, horasInput: 1 }, dia('2026-12-01'))];
    const t = testesNivel(es, 'en');
    expect(t[0].nivel).toBe('B1');
    expect(proximoTeste(t, dia('2026-12-21')).vencido).toBe(false);
    expect(proximoTeste(t, dia('2027-03-02')).vencido).toBe(true);
    expect(proximoTeste([], dia('2026-12-21')).vencido).toBe(true);
    expect(testesNivel(es, 'ru')).toHaveLength(0);
  });
});

describe('plano do dia', () => {
  it('segue o mês de estudo', () => {
    const comeco = comecoDaLingua('en', new Map(), [escrita(INDICE_INPUT, { lingua: 'en', tipo: 'video', titulo: '', minutos: 10, entendi: 50 }, dia('2026-10-01'))]);
    expect(mesDeEstudo(comeco, dia('2026-12-21'))).toBe(3);
    expect(mesDeEstudo(null, dia('2026-12-21'))).toBe(1);
    expect(planoDoDia('ru', 1).fase).toMatch(/alfabeto/);
    expect(planoDoDia('ru', 1).passos).toHaveLength(2);
    expect(planoDoDia('ru', 4).passos).toHaveLength(3);
    expect(planoDoDia('en', 1).passos[2].href).toBe('#/linguas/en/frases');
  });
});

describe('conversa e vídeos', () => {
  it('põe as instruções só na primeira mensagem', () => {
    const c = montarConversaLingua('ru', 'Pré-A1', [{ role: 'user', content: 'Привет' }, { role: 'assistant', content: 'Привет!' }, { role: 'user', content: 'Как дела?' }]);
    expect(c).toHaveLength(3);
    expect(c[0].content).toContain('sílaba tônica');
    expect(c[0].content).toContain('Привет');
    expect(c[2].content).toBe('Как дела?');
  });

  it('separa a correção da resposta', () => {
    expect(separarCorrecao('Hi! How are you?\n\n**Correção**\n- i am → I am: "I" é sempre maiúsculo.')).toEqual({
      conversa: 'Hi! How are you?', correcao: '- i am → I am: "I" é sempre maiúsculo.',
    });
    expect(separarCorrecao('Hello!\nCorreção: Sem erros.').correcao).toBe('Sem erros.');
    expect(separarCorrecao('Hello!').correcao).toBe('');
  });

  it('lê links do YouTube', () => {
    expect(idDoYoutube('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10')).toBe('dQw4w9WgXcQ');
    expect(idDoYoutube('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(idDoYoutube('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(idDoYoutube('https://exemplo.com/video')).toBeNull();
  });

  it('textos têm tradução para cada parágrafo', () => {
    for (const t of TEXTOS) expect(t.traducao).toHaveLength(t.paragrafos.length);
  });
});

import { LICOES, PALAVRAS_TONICA_RU, PRONUNCIA, ETAPAS, ehEscuta, ehDeLicao, idsDaLicao, licaoFeita, montarPares, silabasRu, situacaoEtapas, etapaAtual } from '../src/dados/linguas';

describe('curso: lições, pronúncia e etapas', () => {
  it('as lições têm cartões únicos no mapa do app, com voz', () => {
    const ids = LICOES.flatMap(idsDaLicao);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(cartaoPorId.has(id)).toBe(true);
      expect(ehDeLicao(id)).toBe(true);
      expect(falaDoCartao(id)).toBeTruthy();
    }
    expect(new Set(LICOES.map((x) => `${x.lingua}.${x.id}`)).size).toBe(LICOES.length);
  });

  it('o russo das lições marca a sílaba tônica', () => {
    const vogais = /[аеёиоуыэюя]/gi;
    for (const x of LICOES.filter((y) => y.lingua === 'ru')) {
      for (const f of [...x.exemplos, ...x.treino]) {
        for (const palavra of f.alvo.split(/[\s.,!?/…—]+/).filter(Boolean)) {
          const n = (semAcento(palavra).match(vogais) ?? []).length;
          if (n > 1) expect(palavra.includes('\u0301') || palavra.includes('ё'), `${x.id}: ${palavra}`).toBe(true);
        }
      }
    }
  });

  it('cada etapa com lições tem pelo menos uma lição, e os sons têm etapa válida', () => {
    for (const l of ['en', 'ru'] as const) {
      const nums = ETAPAS[l].map((e) => e.numero);
      for (const x of LICOES.filter((y) => y.lingua === l)) expect(nums).toContain(x.etapa);
      for (const t of PRONUNCIA.filter((y) => y.lingua === l)) expect(nums).toContain(t.etapa);
    }
  });

  it('divide palavras russas em sílabas e acha a tônica', () => {
    expect(silabasRu('молоко́')).toEqual({ silabas: ['мо', 'ло', 'ко'], tonica: 2 });
    expect(silabasRu('спаси́бо')).toEqual({ silabas: ['спа', 'си', 'бо'], tonica: 1 });
    expect(silabasRu('го́род')).toEqual({ silabas: ['го', 'род'], tonica: 0 });
    for (const p of PALAVRAS_TONICA_RU) {
      const s = silabasRu(p);
      expect(s.silabas.length, p).toBeGreaterThan(1);
      expect(s.tonica, p).toBeGreaterThanOrEqual(0);
      expect(s.silabas.join(''), p).toBe(semAcento(p));
    }
  });

  it('sorteia pares mínimos', () => {
    const r = montarPares([['ship', 'sheep'], ['live', 'leave']], 10, () => 0.7);
    expect(r).toHaveLength(10);
    expect(r[0]).toEqual({ par: ['live', 'leave'], certa: 1 });
  });

  it('a escuta só aparece depois que a frase foi vista num dia anterior, e lições ficam fora da sessão', () => {
    const en = CARTOES_LINGUAS.filter((c) => c.id.startsWith('l.en.'));
    const ontem = dia('2026-12-20');
    const hoje = dia('2026-12-21');
    const estados: Estados = new Map();
    estados.set('l.en.oi', novoEstado('l.en.oi', ontem));
    estados.set('l.en.bom-dia', novoEstado('l.en.bom-dia', hoje));
    const s = sessaoDoDia('en', estados, en, hoje, 8);
    const escutas = s.novos.filter((c) => ehEscuta(c.id)).map((c) => c.id);
    expect(escutas).toEqual(['l.en.e-oi']);
    expect(s.novos.some((c) => ehDeLicao(c.id))).toBe(false);
    expect(s.novos.length).toBe(7);
  });

  it('a etapa atual é a primeira que falta completar', () => {
    const estados: Estados = new Map();
    let sit = situacaoEtapas('en', estados, [], dia('2026-12-21'));
    expect(etapaAtual(sit)).toBe(1);
    for (const x of LICOES.filter((y) => y.lingua === 'en' && y.etapa === 1)) {
      expect(licaoFeita(x, estados)).toBe(false);
      for (const id of idsDaLicao(x)) estados.set(id, novoEstado(id, dia('2026-12-01')));
    }
    const muitas = [escrita(INDICE_INPUT, { lingua: 'en', tipo: 'video', titulo: '', minutos: 16 * 60, entendi: 70 }, dia('2026-12-10'))];
    sit = situacaoEtapas('en', estados, muitas, dia('2026-12-21'));
    expect(sit[0].completa).toBe(true);
    expect(etapaAtual(sit)).toBe(2);
  });
});
