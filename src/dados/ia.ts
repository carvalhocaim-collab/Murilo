// Conselheiro com IA (Claude). Usa a mesma IA da Coruja: dentro do Claude (a prévia),
// a IA de lá, que pede permissão na primeira vez; fora dele, a chave da Anthropic
// que você guardou em Ajustes. Sem nenhuma das duas, o app usa as regras do aparelho.
// A IA sugere; você decide.

import Anthropic from '@anthropic-ai/sdk';
import { jeitoParaPrompt } from './jeitoFalar';
import { useEffect, useState } from 'react';
import { explicarErro, iaDoClaude, lerChave, MODELO_CORUJA } from './coruja';
import { CATEGORIAS, diasDesde, progressoPlano, type Pessoa } from './relacoes';
import { guiaDe, tipoDe, type Guia } from './vinculos';

export type Mensagem = { role: 'user' | 'assistant'; content: string };
export type Imagem = { tipo: 'image/jpeg'; dados: string };
type Opcoes = { onText?: (r: { text: string }) => void; modelTier?: 'quick' | 'default' | 'complex'; cache?: boolean; signal?: AbortSignal; /** vai junto da última mensagem; só com a chave própria */ imagem?: Imagem };
export type Sample = ((input: string | Mensagem[], opts?: Opcoes) => Promise<{ text: string; truncated?: boolean }>) & {
  json: (input: string | Mensagem[], opts?: Opcoes) => Promise<unknown>;
  /** true quando esta IA aceita `imagem` */
  veImagem?: boolean;
};

/** Tira o primeiro objeto JSON de um texto (a IA às vezes escreve algo em volta). */
export function extrairJson(texto: string): unknown {
  const limpo = texto.replace(/```(?:json)?/g, '');
  const ini = limpo.indexOf('{');
  const fim = limpo.lastIndexOf('}');
  if (ini < 0 || fim <= ini) return null;
  try { return JSON.parse(limpo.slice(ini, fim + 1)); } catch { return null; }
}

function comImagem(mensagens: Mensagem[], imagem?: Imagem): Anthropic.Beta.BetaMessageParam[] {
  if (!imagem) return mensagens;
  const fim = mensagens.length - 1;
  return mensagens.map((m, i) => i !== fim ? m : {
    role: m.role,
    content: [
      { type: 'image', source: { type: 'base64', media_type: imagem.tipo, data: imagem.dados } },
      { type: 'text', text: m.content },
    ],
  });
}

/** A mesma chamada da Coruja, com a chave guardada no aparelho, no formato de "sample". */
export function amostraPelaChave(chave: string): Sample {
  const chamar = async (input: string | Mensagem[], opts: Opcoes = {}) => {
    const cliente = new Anthropic({ apiKey: chave, dangerouslyAllowBrowser: true });
    const mensagens = typeof input === 'string' ? [{ role: 'user' as const, content: input }] : input;
    const fluxo = cliente.beta.messages.stream(
      {
        model: MODELO_CORUJA,
        max_tokens: 4000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: opts.modelTier === 'quick' ? 'low' : 'medium' },
        messages: comImagem(mensagens, opts.imagem),
      },
      { signal: opts.signal },
    );
    let texto = '';
    fluxo.on('text', (delta) => {
      texto += delta;
      opts.onText?.({ text: texto });
    });
    const final = await fluxo.finalMessage();
    if (final.stop_reason === 'refusal') throw new Error('A IA não pode responder a esse pedido. Tente perguntar de outro jeito.');
    return { text: texto, truncated: final.stop_reason === 'max_tokens' };
  };
  return Object.assign(chamar, {
    veImagem: true,
    json: async (input: string | Mensagem[], opts?: Opcoes) => {
      const pedido = typeof input === 'string' ? `${input}\n\nResponda só com o JSON, sem texto antes ou depois.` : input;
      return extrairJson((await chamar(pedido, opts)).text);
    },
  });
}

/** A IA disponível agora: a chave de Ajustes vem primeiro; depois, a IA do Claude. */
export async function carregarIA(): Promise<Sample | null> {
  const chave = lerChave();
  if (chave) return amostraPelaChave(chave);
  return (await iaDoClaude()) as Sample | null;
}

/** undefined enquanto procura, null se não há IA aqui. */
export function useIA() {
  const [ia, setIa] = useState<Sample | null | undefined>(undefined);
  useEffect(() => {
    let vivo = true;
    // window.claude pode aparecer um pouco depois de a página abrir
    const espera = lerChave() || (globalThis as { claude?: unknown }).claude ? 0 : 1200;
    const t = setTimeout(() => carregarIA().then((s) => vivo && setIa(() => s)), espera);
    return () => { vivo = false; clearTimeout(t); };
  }, []);
  return ia;
}

/** Tira números que parecem documentos, telefones ou cartões antes de enviar. */
export function limparPrivado(t: string) {
  return t
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[número removido]')
    .replace(/\b(?:\d[ -]?){12,19}\b/g, '[número removido]')
    .replace(/(?:\+?55\s?)?\(?\d{2}\)?\s?9?\d{4}-?\d{4}\b/g, '[telefone removido]')
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail removido]');
}

const lista = (titulo: string, itens: string[]) => (itens.length ? `${titulo}:\n${itens.map((i) => `- ${i}`).join('\n')}` : '');

/** Resumo da ficha que vai junto de cada pergunta. */
export function contextoPessoa(p: Pessoa, hoje = new Date()) {
  const g = guiaDe(tipoDe(p));
  const cat = (id: string) => CATEGORIAS.find((c) => c.id === id)?.rotulo ?? id;
  const plano = progressoPlano(p);
  const conversas = [...p.conversas]
    .sort((a, b) => +new Date(b.em) - +new Date(a.em))
    .slice(0, 5)
    .map((c) => `há ${diasDesde(new Date(c.em), hoje)} dias${c.proximidade ? `, proximidade ${c.proximidade}/5` : ''}: ${[c.plano, c.reflexao].filter(Boolean).join(' / ')}`);
  return limparPrivado([
    `Pessoa: ${p.nome}`,
    `Tipo de relação: ${g.nome}${p.vinculo ? ` (${p.vinculo})` : ''}`,
    lista('Fatos (o que a pessoa disse ou mostrou)', p.disse.map((n) => n.texto)),
    lista('Suposições do usuário, ainda não confirmadas', p.acho.map((n) => n.texto)),
    lista('Favoritos', p.favoritos.map((f) => `${cat(f.categoria)}: ${f.texto}`)),
    lista('Não gosta ou evitar', p.evitar.map((n) => n.texto)),
    lista('Datas', p.datas.map((d) => `${d.titulo}: ${d.dia.split('-').reverse().join('/')}`)),
    lista('Últimas conversas registradas', conversas),
    `Plano de aproximação: ${plano.feitas} de ${plano.total} missões feitas.`,
    jeitoParaPrompt(p.nome, p.jeito),
  ].filter(Boolean).join('\n\n'));
}

/** Instruções do conselheiro, diferentes para cada tipo de relação. */
export function instrucoes(g: Guia, nome: string) {
  return [
    `Você é o conselheiro de relações de um app de estudos. O usuário é um jovem brasileiro e quer melhorar a relação dele com ${nome}. A relação é do tipo "${g.nome}".`,
    `Abordagem para este tipo de relação: ${g.resumo}`,
    lista('Princípios com base em pesquisa', g.abordagem.map((a) => `${a.titulo}: ${a.texto} (${a.fonte})`)),
    lista('Livros de referência', g.livros.map((l) => `${l.titulo}, de ${l.autor}: ${l.ideia}`)),
    `Cuidado especial: ${g.cuidado}`,
    [
      'Regras:',
      '- Responda em português do Brasil, em frases simples e diretas, sem jargão. No máximo uns 150 palavras, a não ser que ele peça mais.',
      '- Dê sugestões concretas: o que fazer ou dizer, quando e por qual canal. Quando ajudar, escreva a mensagem pronta para ele adaptar.',
      '- Separe fato de suposição. Não trate as suposições dele como verdade e não invente nada sobre a pessoa.',
      '- Não concorde só para agradar. Se o plano dele tiver um risco, diga com gentileza e dê uma alternativa.',
      '- Cite um estudo ou livro só quando tiver certeza de que existe e diz isso; nesse caso, diga autor e ano. Se não tiver certeza, não cite.',
      '- Não faça diagnósticos psicológicos. Se aparecer violência, abuso ou risco, oriente a procurar um adulto de confiança ou o CVV (188).',
      '- Respeite a privacidade e a autonomia da outra pessoa: nada de manipulação, ciúme controlador ou vigiar redes.',
      '- Termine, quando fizer sentido, com uma pergunta curta que ajude ele a pensar ou a lembrar algo da pessoa.',
    ].join('\n'),
  ].filter(Boolean).join('\n\n');
}

/** Monta a conversa: instruções e ficha vão na primeira mensagem, porque a IA não tem memória. */
export function montarConversa(p: Pessoa, historico: Mensagem[]): Mensagem[] {
  const g = guiaDe(tipoDe(p));
  const abertura = `${instrucoes(g, p.nome)}\n\nFicha de ${p.nome}:\n${contextoPessoa(p)}`;
  const limpo = historico.map((m) => ({ ...m, content: limparPrivado(m.content) }));
  if (!limpo.length) return [{ role: 'user', content: abertura }];
  return [{ role: 'user', content: `${abertura}\n\nPrimeira pergunta do usuário:\n${limpo[0].content}` }, ...limpo.slice(1)];
}

/** Perguntas prontas para começar, de acordo com o tipo de relação. */
export function comecos(p: Pessoa): string[] {
  const n = p.nome.split(/\s+/)[0];
  const porTipo: Record<string, string[]> = {
    amor: [`Como posso fazer ${n} se sentir amada sem forçar?`, `Tivemos um desentendimento. Como faço as pazes com ${n}?`, `Me dá uma ideia de encontro barato com a cara de ${n}.`],
    amizade: [`Como deixo nossas conversas menos rasas?`, `Faz tempo que não falo com ${n}. Me ajuda a puxar assunto?`, `Que programa a gente pode fazer junto?`],
    pais: [`Como converso com ${n} sem a gente brigar?`, `Como mostrar gratidão de um jeito que ${n} perceba?`, `Quero ter mais liberdade. Como peço isso com respeito?`],
    irmaos: [`Como paro de brigar sempre pelas mesmas coisas?`, `Que coisa a gente pode fazer junto, só nós dois?`, `Como apoio ${n} sem parecer pai ou mãe?`],
    familia: [`Como me aproximar mais de ${n}?`, `O que perguntar para conhecer a história de ${n}?`, `Como manter contato sem ser forçado?`],
    outro: [`Como melhorar minha relação com ${n}?`, `Como peço uma coisa difícil para ${n}?`, `Como lido com um desconforto com ${n}?`],
  };
  return [...(porTipo[tipoDe(p)] ?? porTipo.outro), `O que você ainda não sabe sobre ${n} e eu deveria descobrir?`];
}

/** Leitura de uma conversa colada, feita pela IA. */
export function pedidoAnalise(p: Pessoa, conversa: string, eu: string) {
  const g = guiaDe(tipoDe(p));
  return `${instrucoes(g, p.nome)}\n\nFicha de ${p.nome}:\n${contextoPessoa(p)}\n\nO usuário aparece na conversa como "${eu}". Leia a conversa abaixo e responda em três partes curtas, com títulos: "O que está bom", "O que dá para melhorar" (com exemplos tirados da conversa) e "Próxima mensagem" (duas opções prontas, no jeito de falar dele). Não repita a conversa.\n\nConversa:\n${limparPrivado(conversa).slice(-6000)}`;
}

export type SugestaoIA = { destino: 'disse' | 'acho' | 'evitar' | 'favorito'; texto: string; categoria?: string };

/** Pede à IA o que guardar de um relato. Devolve só itens válidos. */
export async function sugestoesDoRelato(ia: Sample, p: Pessoa, relato: string): Promise<SugestaoIA[]> {
  const cats = CATEGORIAS.map((c) => c.id).join(', ');
  const v = await ia.json(
    `O usuário contou como foi um momento com ${p.nome} (${guiaDe(tipoDe(p)).nome}). Tire do relato o que vale guardar na ficha.\n` +
      `Responda só com JSON: {"itens":[{"destino":"disse|acho|evitar|favorito","texto":"frase curta em português","categoria":"uma de: ${cats} (só para favorito)"}]}.\n` +
      `"disse" = fato que a pessoa contou ou mostrou. "acho" = impressão do usuário, ainda não confirmada. "evitar" = algo que a pessoa não gosta. "favorito" = algo que a pessoa gosta.\n` +
      `Não invente nada que não esteja no relato. No máximo 6 itens. Escreva sobre ${p.nome} na terceira pessoa.\n\nJá está na ficha (não repita):\n${contextoPessoa(p)}\n\nRelato:\n${limparPrivado(relato)}`,
    { modelTier: 'default' },
  );
  const itens = (v as { itens?: unknown })?.itens;
  if (!Array.isArray(itens)) return [];
  const validos = new Set(['disse', 'acho', 'evitar', 'favorito']);
  const catsOk = new Set<string>(CATEGORIAS.map((c) => c.id));
  return itens
    .filter((i): i is SugestaoIA => !!i && validos.has(i.destino) && typeof i.texto === 'string' && i.texto.trim().length > 1)
    .slice(0, 6)
    .map((i) => ({ destino: i.destino, texto: i.texto.trim(), ...(i.destino === 'favorito' ? { categoria: catsOk.has(i.categoria ?? '') ? i.categoria : 'outro' } : {}) }));
}

/** Mensagem amigável para um erro da IA. */
export function erroIA(e: unknown) {
  const code = (e as { code?: string })?.code;
  if (code === 'not_granted') return 'Sem permissão para usar a IA. Você pode permitir quando o Claude perguntar de novo.';
  if (code === 'rate_limited') return 'A IA está ocupada agora. Tente de novo em alguns minutos.';
  if (e instanceof Anthropic.APIError || e instanceof Error) return explicarErro(e).replace(/a Coruja/gi, 'a IA');
  return 'Não consegui falar com a IA agora. Tente de novo.';
}
