import { describe, expect, it } from 'vitest';
import { arquivoIcs, frasePlano, linkGoogleAgenda, proximaSessao } from '../src/dados/calendario';
import type { Rotina } from '../src/dados/db';
import { diasPorSemana, errosComCerteza, inicioDaSemana, Rating, State } from '../src/dados/srs';

const rotina: Rotina = { dias: [1, 3, 5], hora: '19:30', gatilho: 'terminar o jantar', minutos: 35, criadaEm: new Date(2027, 0, 1) };

describe('rotina', () => {
  it('escreve o plano como frase "quando... então"', () => {
    expect(frasePlano(rotina)).toBe(
      'Quando eu terminar o jantar, às 19:30, segunda, quarta e sexta, eu abro o app e estudo 35 minutos.',
    );
  });

  it('acha a próxima sessão num dos dias escolhidos', () => {
    // sábado, 2 de jan. de 2027 → segunda, 4 de jan., 19h30
    const d = proximaSessao(rotina, new Date(2027, 0, 2, 10));
    expect([d.getDate(), d.getHours(), d.getMinutes()]).toEqual([4, 19, 30]);
  });

  it('gera o arquivo de calendário com repetição semanal e alarme', () => {
    const ics = arquivoIcs(rotina, new Date(2027, 0, 2, 10));
    expect(ics).toContain('DTSTART:20270104T193000');
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    expect(ics).toContain('DURATION:PT35M');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('\r\n');
  });

  it('gera o link do Google Agenda com a repetição', () => {
    const url = new URL(linkGoogleAgenda(rotina, new Date(2027, 0, 2, 10)));
    expect(url.searchParams.get('dates')).toBe('20270104T193000/20270104T200500');
    expect(url.searchParams.get('recur')).toBe('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
  });
});

describe('placar semanal', () => {
  it('começa a semana na segunda', () => {
    expect(inicioDaSemana(new Date(2027, 0, 10, 15)).getDate()).toBe(4); // domingo 10 → segunda 4
  });

  it('conta dias diferentes por semana, não sessões', () => {
    const datas = [new Date(2027, 0, 4, 8), new Date(2027, 0, 4, 20), new Date(2027, 0, 6, 9), new Date(2026, 11, 29, 9)];
    const s = diasPorSemana(datas, new Date(2027, 0, 7), 2);
    expect(s.map((x) => x.dias)).toEqual([1, 2]);
  });

  it('separa os erros feitos com certeza', () => {
    const base = { cartao: 'm1-v1', estadoAntes: State.Review, resposta: '', em: new Date() };
    const r = errosComCerteza([
      { ...base, nota: Rating.Again, confianca: 3 },
      { ...base, nota: Rating.Again, confianca: 1 },
      { ...base, nota: Rating.Good, confianca: 3 },
    ]);
    expect(r).toHaveLength(1);
  });
});
