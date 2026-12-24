import { describe, expect, it } from 'vitest';
import type { MensagemWhats } from '../src/dados/conversaWhats';
import { faixaDe, horarioDeHoje, lerHorarios, melhoresHorarios, periodoDe } from '../src/dados/horarios';
import { novaPessoa, type Pessoa } from '../src/dados/relacoes';

const pessoa = (extra: Partial<Pessoa> = {}): Pessoa => ({ ...novaPessoa('Bia Lima', 'escola', 0, 'amizade'), ...extra });
const m = (quem: string, d: Date, texto = 'oi'): MensagemWhats => ({ quem, texto, em: d });

// Dias úteis de janeiro de 2027: 4 a 8 e 11 a 15. Bia responde em 5 min de manhã e em 3 h à noite.
function conversa(): MensagemWhats[] {
  const out: MensagemWhats[] = [];
  for (const dia of [4, 5, 6, 7, 8, 11, 12, 13, 14, 15]) {
    out.push(m('Caio', new Date(2027, 0, dia, 9, 0)), m('Bia', new Date(2027, 0, dia, 9, 5)));
    out.push(m('Caio', new Date(2027, 0, dia, 19, 0)), m('Bia', new Date(2027, 0, dia, 22, 0)));
  }
  return out;
}

describe('melhor horário', () => {
  it('separa faixa e período', () => {
    expect(faixaDe(new Date(2027, 0, 4, 9))).toBe('manha');
    expect(faixaDe(new Date(2027, 0, 4, 22))).toBe('fimNoite');
    expect(periodoDe(new Date(2027, 0, 9))).toBe('fds');
  });
  it('conta respostas rápidas por faixa a partir dos turnos dele', () => {
    const h = lerHorarios(conversa(), 'Caio', 'Bia')!;
    expect(h.semana.manha).toEqual({ n: 10, rapidas: 10, mediana: 5 });
    expect(h.semana.noite).toMatchObject({ n: 10, rapidas: 0, mediana: 180 });
  });
  it('recomenda a manhã em dia de semana e diz quantos casos sustentam', () => {
    const p = pessoa({ jeito: { exemplos: [], conversa: { remetente: 'Bia', mensagens: 20, importadaEm: new Date(), estilo: null, horarios: lerHorarios(conversa(), 'Caio', 'Bia') } } });
    const r = melhoresHorarios(p);
    expect(r).toEqual([{ periodo: 'semana', faixa: 'manha', pct: 100, n: 10, forca: 'fraca' }]);
    expect(horarioDeHoje(p, new Date(2027, 0, 4))).toMatch(/10 casos, poucos ainda/);
    expect(horarioDeHoje(p, new Date(2027, 0, 9))).toBeNull();
  });
  it('sem conversa, usa a rotina marcada', () => {
    const p = pessoa({ rotina: { semana: [], fds: ['tarde'] } });
    expect(melhoresHorarios(p)).toEqual([{ periodo: 'fds', faixa: 'tarde', pct: null, n: 0, forca: 'rotina' }]);
    expect(horarioDeHoje(p, new Date(2027, 0, 9))).toMatch(/rotina que você marcou/);
  });
  it('com poucos turnos, não inventa', () => {
    expect(lerHorarios(conversa().slice(0, 6), 'Caio', 'Bia')).toBeNull();
  });
});
