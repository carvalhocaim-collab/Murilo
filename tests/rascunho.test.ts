import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Markdown } from '../src/componentes/Markdown';
import { aulaPorId } from '../src/conteudo';
import { CONCEITOS, CONEXOES, CRITICAS, lerDecisao, pendente, conceitoPorId, TEXTOS, VERSOES } from '../src/conteudo/rascunho';
import { dividir, ORIGINAIS } from '../src/conteudo/rascunhoTextos';
import { descreverContexto } from '../src/dados/coruja';

const soLetras = (t: string) => t.replace(/\s+/g, '');

describe('textos originais', () => {
  it('dividir em partes não perde nem muda nada do texto', () => {
    for (const [id, md] of Object.entries(ORIGINAIS)) {
      const partes = dividir(md);
      expect(partes.length, id).toBeGreaterThan(0);
      expect(soLetras(partes.map((p) => p.texto).join('\n')), id).toBe(soLetras(md));
    }
  });

  it('a versão 0.5 vira um capítulo por parte, com o título da PARTE junto do primeiro capítulo', () => {
    const partes = dividir(ORIGINAIS.v05);
    expect(partes[0].titulo).toBe('FILOSOFIA DO RASCUNHO');
    const cap1 = partes.find((p) => p.titulo === '1. A ideia central')!;
    expect(cap1.texto.startsWith('# PARTE I')).toBe(true);
    expect(partes.some((p) => p.titulo.startsWith('25. Questões'))).toBe(true);
    expect(partes.every((p) => p.texto.trim().length > 0)).toBe(true);
  });

  it('o conto, sem capítulos, fica numa parte só', () => {
    expect(dividir(ORIGINAIS['dia-util'])).toHaveLength(1);
  });

  it('cada texto listado existe', () => {
    for (const t of TEXTOS) if (t.id !== 'jogo') expect(ORIGINAIS[t.id], t.id).toBeTruthy();
  });
});

describe('conceitos e princípios', () => {
  it('ids únicos', () => {
    expect(new Set(CONCEITOS.map((c) => c.id)).size).toBe(CONCEITOS.length);
  });

  it('tem os 20 conceitos novos da 0.5 e os princípios 17 a 26', () => {
    expect(CONCEITOS.filter((c) => c.versao === '0.5' && c.tipo === 'conceito')).toHaveLength(20);
    expect(CONCEITOS.filter((c) => c.tipo === 'principio').map((c) => c.nome)).toEqual(
      Array.from({ length: 10 }, (_, i) => `Princípio ${17 + i}`),
    );
  });

  it('as formulações do autor batem com o capítulo 24 da 0.5', () => {
    const linhas = ORIGINAIS.v05.split('\n').filter((l) => l.includes('| Formulação do autor |'));
    expect(CONCEITOS.filter((c) => c.origem === 'autor')).toHaveLength(linhas.length);
  });

  it('os princípios são copiados do texto original, palavra por palavra', () => {
    for (const c of CONCEITOS.filter((x) => x.tipo === 'principio')) {
      expect(ORIGINAIS.v05, c.nome).toContain(`${c.nome.split(' ')[1]}. ${c.resumo}`);
    }
  });

  it('formulações do autor nunca ficam pendentes; propostas ficam até a decisão', () => {
    const autor = CONCEITOS.find((c) => c.origem === 'autor')!;
    const proposta = conceitoPorId.get('tempo-confiscado')!;
    expect(pendente(autor, null)).toBe(false);
    expect(pendente(proposta, null)).toBe(true);
    expect(pendente(proposta, { situacao: 'pensando', nota: '' })).toBe(true);
    expect(pendente(proposta, { situacao: 'aprovado', nota: '' })).toBe(false);
  });

  it('lê decisões salvas e ignora texto estragado', () => {
    expect(lerDecisao('{"situacao":"modificar","nota":"x"}')).toEqual({ situacao: 'modificar', nota: 'x' });
    expect(lerDecisao('{"situacao":"talvez"}')).toBeNull();
    expect(lerDecisao('não é json')).toBeNull();
    expect(lerDecisao(undefined)).toBeNull();
  });
});

describe('críticas, conexões e versões', () => {
  it('as conexões só apontam para aulas que existem', () => {
    for (const t of CONEXOES) for (const x of t.conexoes) if (x.aula) expect(aulaPorId.has(x.aula), x.aula).toBe(true);
  });

  it('críticas com ids únicos e todos os campos preenchidos', () => {
    expect(new Set(CRITICAS.map((c) => c.id)).size).toBe(CRITICAS.length);
    for (const c of CRITICAS) {
      for (const campo of [c.titulo, c.alvo, c.quem, c.resposta, c.pergunta]) expect(campo.trim(), c.id).not.toBe('');
      expect(c.objecao.length, c.id).toBeGreaterThan(0);
    }
  });

  it('a Coruja recebe o contexto de críticas, conceitos e conexões', () => {
    expect(descreverContexto('critica', 'relativismo')?.texto).toContain('autor da Filosofia do Rascunho');
    expect(descreverContexto('conceito', 'consenso')?.titulo).toBe('Consenso impotente');
    expect(descreverContexto('conexao', 'tempo')?.texto).toContain('Sêneca');
    expect(descreverContexto('critica', 'nao-existe')).toBeNull();
  });

  it('versões em ordem, terminando na 0.5 e no Livro', () => {
    expect(VERSOES.map((v) => v.id).slice(-2)).toEqual(['v05', 'livro']);
  });
});

describe('Markdown', () => {
  const html = (t: string) => renderToStaticMarkup(createElement(Markdown, { texto: t }));

  it('mantém as quebras de linha dos poemas', () => {
    expect(html('Procurei Gotham no mapa\ne encontrei meu CEP.')).toBe(
      '<div class="markdown"><p>Procurei Gotham no mapa<br/>e encontrei meu CEP.</p></div>',
    );
  });

  it('negrito, itálico, citações, listas e tabelas', () => {
    const h = html('# T\n\n> *frase*\n\n- **a**\n- b\n\n| x | y |\n|---|---|\n| 1 | 2 |');
    expect(h).toContain('<h2>T</h2>');
    expect(h).toContain('<blockquote><p><em>frase</em></p></blockquote>');
    expect(h).toContain('<ul><li><strong>a</strong></li><li>b</li></ul>');
    expect(h).toContain('<td>1</td><td>2</td>');
  });

  it('não interpreta HTML vindo do texto', () => {
    expect(html('<script>alert(1)</script>')).toContain('&lt;script&gt;');
  });
});
