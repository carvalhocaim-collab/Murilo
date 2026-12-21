import { describe, expect, it } from 'vitest';
import { analisarConversa, aplicarSugestoes, avaliarMensagem, extrairDoRelato, lerConversa, mapaDescobertas, termometro } from '../src/dados/assistente';
import { novaPessoa, novoId } from '../src/dados/relacoes';

const hoje = new Date(2026, 11, 20);

describe('assistente de relações', () => {
  it('tira sugestões de um relato e só aplica as aprovadas', () => {
    const s = extrairDoRelato('Hoje jogamos. Ela adora mitologia grega. Ela não gosta de tomate. Ela disse que quer voltar pro teatro. O aniversário dela é 17/5.');
    const destinos = s.map((x) => x.destino);
    expect(destinos).toEqual(['favorito', 'evitar', 'disse', 'data']);
    expect(s[0].texto).toBe('Mitologia grega');
    expect(s[3].dia).toBe('05-17');
    const p = aplicarSugestoes(novaPessoa('Lê', '', 0), s.slice(0, 2));
    expect(p.favoritos).toHaveLength(1);
    expect(p.evitar[0].texto).toMatch(/tomate/);
    expect(p.disse).toHaveLength(0);
  });

  it('lê conversa do WhatsApp, inclusive várias mensagens na mesma linha', () => {
    const t = `[18/12, 11:57 PM] Eu: Quer jogar peak?
[18/12, 11:58 PM] Ana: Sem a lari? Cadê ela[19/12, 12:02 AM] Ana: Eu ia chamar pra jogar
continua aqui`;
    const m = lerConversa(t, 2026);
    expect(m).toHaveLength(3);
    expect(m[1].texto).toBe('Sem a lari? Cadê ela');
    expect(m[2].texto).toContain('continua aqui');
    expect(m[0].quando?.getHours()).toBe(23);
    expect(m[2].quando?.getHours()).toBe(0);
  });

  it('acha padrões que travam a conversa', () => {
    const linhas = [
      '[27/08, 3:43 PM] Eu: Ana', '[27/08, 3:43 PM] Eu: Se pode me responder uma coisa?', '[27/08, 3:43 PM] Ana: Manda',
      '[28/08, 8:26 PM] Eu: Ana', '[03/09, 7:21 PM] Ana: Dor de cabeça', '[03/09, 7:22 PM] Ana: Vai jogar hoje?',
    ];
    const a = analisarConversa(lerConversa(linhas.join('\n'), 2026), 'Eu');
    const tipos = a.achados.map((x) => x.tipo);
    expect(tipos).toContain('nome-so');
    expect(tipos).toContain('sem-fim');
    expect(tipos).toContain('pergunta-solta');
    expect(tipos).toContain('retomar');
    expect(a.autores.find((x) => x.nome === 'Eu')?.mensagens).toBe(3);
    expect(a.proxima.length).toBeGreaterThan(0);
  });

  it('confere uma mensagem difícil sem dar nota', () => {
    const r = avaliarMensagem('incomodou', 'Ontem no grupo aquela brincadeira me deixou mal, fiquei chateado. Queria que não repetisse, pode ser?');
    expect(r.every((x) => x.ok)).toBe(true);
    const r2 = avaliarMensagem('incomodou', 'Você sempre faz isso');
    expect(r2.some((x) => !x.ok)).toBe(true);
  });

  it('monta o mapa de descobertas e o termômetro', () => {
    const p = novaPessoa('Bia', '', 0);
    p.favoritos.push({ id: novoId(), categoria: 'comida', texto: 'Vinho', em: hoje });
    p.evitar.push({ id: novoId(), texto: 'Odeia amarelo', em: hoje });
    const mapa = mapaDescobertas(p);
    expect(mapa.find((a) => a.id === 'comida')?.conhecida).toBe(true);
    expect(mapa.find((a) => a.id === 'evitar')?.conhecida).toBe(true);
    expect(mapa.find((a) => a.id === 'musica')?.conhecida).toBe(false);
    p.conversas.push({ id: novoId(), em: hoje, plano: '', reflexao: 'ok', proximidade: 4 }, { id: novoId(), em: hoje, plano: '', reflexao: 'ok', proximidade: 2 });
    const t = termometro(p, 6, hoje);
    expect(t[5]).toEqual({ rotulo: 'dez', media: 3, n: 2 });
    expect(t[0].media).toBeNull();
  });
});
