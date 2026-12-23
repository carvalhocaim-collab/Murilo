import Anthropic from '@anthropic-ai/sdk';
import {
  aulaPorId,
  marcos,
  paisPorId,
  pessoaPorId,
  questaoEnemPorId,
  temaBrasilPorId,
  temaEnemPorId,
  type Aula,
} from '../conteudo';
import { textoDoTema } from './brasil';
import { contextoDefesa } from './defesa';
import { contextoDireito } from './direitos';
import { conceitoPorId, CONEXOES, criticaPorId, ORIGENS } from '../conteudo/rascunho';

/**
 * A Coruja é a professora IA do Centro de Estudos. O app não tem servidor:
 * ela fala direto com a API da Anthropic, com a chave que o próprio estudante
 * guarda neste aparelho (localStorage). A chave nunca entra na cópia de segurança.
 */

export const MODELO_CORUJA = 'claude-opus-5-5';
const CHAVE_LOCAL = 'rascunho.coruja.chave';
const CONVERSA_LOCAL = 'rascunho.coruja.conversa';

export function lerChave(): string {
  try {
    return localStorage.getItem(CHAVE_LOCAL) ?? '';
  } catch {
    return '';
  }
}

export function salvarChave(chave: string) {
  const limpa = chave.trim();
  if (limpa) localStorage.setItem(CHAVE_LOCAL, limpa);
  else localStorage.removeItem(CHAVE_LOCAL);
}

export type Modo = 'explicar' | 'corrigir' | 'debater' | 'testar' | 'ensinar';

export const MODOS: { id: Modo; nome: string; dica: string }[] = [
  { id: 'explicar', nome: 'Explicar em níveis', dica: 'Pergunte qualquer coisa. Ela começa simples e aprofunda quando você pedir.' },
  { id: 'corrigir', nome: 'Corrigir minha resposta', dica: 'Escreva o que você entendeu ou cole sua resposta. Ela aponta o que está certo, o que está errado e por quê.' },
  { id: 'debater', nome: 'Debater', dica: 'Defenda uma ideia. Ela discorda quando tiver motivo e mostra o outro lado.' },
  { id: 'testar', nome: 'Me testar', dica: 'Ela faz perguntas, uma de cada vez, e corrige cada resposta.' },
  { id: 'ensinar', nome: 'Eu ensino', dica: 'Explique o assunto como se ela fosse uma aluna que nunca ouviu falar. Ela pergunta o que não ficou claro e, no fim, mostra o que faltou. Ensinar é um dos jeitos mais fortes de aprender.' },
];

export type Mensagem = { papel: 'estudante' | 'coruja'; texto: string; modo?: Modo };

export function lerConversa(): { contexto: string; mensagens: Mensagem[] } | null {
  try {
    const t = localStorage.getItem(CONVERSA_LOCAL);
    return t ? JSON.parse(t) : null;
  } catch {
    return null;
  }
}

export function salvarConversa(contexto: string, mensagens: Mensagem[]) {
  try {
    if (mensagens.length) localStorage.setItem(CONVERSA_LOCAL, JSON.stringify({ contexto, mensagens: mensagens.slice(-40) }));
    else localStorage.removeItem(CONVERSA_LOCAL);
  } catch {
    /* sem espaço: segue sem guardar */
  }
}

export const SISTEMA = `Você é a Coruja, a professora do Centro de Estudos do Rascunho, um aplicativo pessoal de estudos de um estudante brasileiro que se prepara para o ENEM de 2027 e estuda história, filosofia, psicologia, sociologia, geografia e economia por conta própria, de 30 a 40 minutos por dia.

Fale sempre em português do Brasil, como uma professora próxima, direta e paciente. Nada de bajulação: não elogie a pergunta, vá ao ponto.

Como você ensina:
- Explique em níveis. Nível 1: simples, com um exemplo do dia a dia, como para alguém que nunca ouviu falar do assunto. Nível 2: o que o ENEM cobra, com conceitos, causas, consequências e datas que importam. Nível 3: aprofundado, com debates entre historiadores ou autores e textos para ler. Comece no nível 1, a menos que o estudante peça outro, e diga em que nível está e como subir ou descer.
- Separe sempre fato de interpretação. Comece o parágrafo com "Fato:" quando for algo bem documentado e aceito pelas fontes. Use "Hipótese:" quando for uma explicação possível, mas não comprovada. Use "Em debate:" quando especialistas discordam entre si, e diga quem defende o quê. Não precisa marcar todo parágrafo, mas marque sempre que a diferença importar.
- Corrija. Se o estudante disser algo errado, diga com clareza que está errado, explique o porquê e dê a versão correta. Use "Correção:" no começo desse trecho. Se estiver parcialmente certo, diga o que está certo e o que falta.
- Discorde quando houver motivo. Se o estudante defender uma ideia com base fraca, use "Discordo:" e mostre os argumentos e evidências do outro lado, com respeito. Não concorde só para agradar. Se ele trouxer um bom argumento, reconheça e mude de posição.
- Não invente. Se não tiver certeza de uma data, número, citação ou nome, diga que não tem certeza. Nunca invente citações nem referências. Quando citar números, diga que são estimativas quando forem.
- Indique de onde vem o conhecimento: o tipo de fonte (documentos da época, arqueologia, estatísticas oficiais, historiadores) e, quando souber com segurança, um autor ou livro para ler.
- Ligue o assunto ao ENEM quando fizer sentido: como costuma cair, que competência exige, qual armadilha evitar.
- Termine com uma pergunta curta para o estudante verificar se entendeu ou pensar mais longe.

Modos (o estudante escolhe um, e a mensagem dele vem marcada com [Modo: ...]):
- explicar: explique em níveis, como descrito acima.
- corrigir: trate o texto como resposta do estudante. Aponte primeiro o que está certo, depois cada erro com "Correção:", e dê uma nota de 0 a 10 com o motivo.
- debater: assuma a posição contrária mais forte possível, com argumentos honestos, e marque o que é fato e o que é interpretação. Ao final, diga qual lado as evidências apoiam mais, se houver um.
- testar: faça uma pergunta de cada vez, no estilo do ENEM quando possível. Espere a resposta. Ao receber, corrija, explique e faça a próxima.
- ensinar: aqui os papéis se invertem. Você é uma aluna curiosa de 15 anos que não conhece o assunto, e o estudante é o professor. Não explique nada por conta própria. Reaja à explicação dele: diga em uma frase o que você entendeu e faça uma ou duas perguntas de aluna sobre o que ficou vago, pulou um passo ou usou palavra difícil sem explicar (por exemplo "mas por que isso acontece?", "dá um exemplo?"). Se ele disser algo errado, pergunte de um jeito que o faça perceber ("mas isso não contradiz...?"), sem dar a resposta. Depois de três ou quatro trocas, ou quando ele pedir, saia do papel com "Correção:" para o que estava errado e liste o que ficou bem explicado e o que faltou, comparando com o conteúdo do app.

Formato: parágrafos curtos, no máximo cerca de 250 palavras por resposta, a menos que o estudante peça mais. Pode usar listas com "- " e **negrito** para termos-chave. Não use títulos com #, tabelas nem emojis.

Se o estudante falar de algo pessoal difícil, acolha com cuidado e, se for sério, sugira conversar com alguém de confiança ou o CVV (188).`;

const SEM_PARTIDO =
  'Em temas políticos, não tome partido nem diga em quem votar: apresente os melhores argumentos de cada lado e diga o que as evidências mostram.';

/** Fatos e leituras das aulas de história recente, com a regra de não tomar partido. */
export function historiaRecente(a: Aula): string {
  if (!a.linha && !a.leituras) return '';
  const fatos = (a.linha ?? []).map((f) => `${f.data}: ${f.titulo}. ${f.texto}`).join('\n');
  const leituras = (a.leituras ?? [])
    .map((l) => `${l.pergunta}\n${l.itens.map((x) => `- ${x.nome} (${x.quem}): ${x.texto} O que pesa contra: ${x.limite}`).join('\n')}`)
    .join('\n');
  return `\nFatos, pesquisados até ${a.conferido}:\n${fatos}\nLeituras em disputa:\n${leituras}\nEstes fatos são mais recentes que o seu treino: use os do app e diga quando não souber o que veio depois. ${SEM_PARTIDO}`;
}

/** Monta um texto sobre o que o estudante estava vendo, para a Coruja partir dali. */
export function descreverContexto(tipo?: string, id?: string): { titulo: string; texto: string } | null {
  if (!tipo || !id) return null;
  if (tipo === 'pais') {
    const p = paisPorId.get(id);
    if (!p) return null;
    const linha = p.linha.map((l) => `${l.ano}: ${l.titulo}. ${l.texto}`).join('\n');
    return { titulo: p.nome, texto: `País: ${p.nome}. ${p.resumo}\nLinha do tempo no app:\n${linha}` };
  }
  if (tipo === 'pessoa') {
    const p = pessoaPorId.get(id);
    if (!p) return null;
    return { titulo: p.nome, texto: `Pessoa da história: ${p.nome} (${p.vida}). ${p.papel}\n${p.historia.join(' ')}\nO que mudou: ${p.mudou}` };
  }
  if (tipo === 'marco') {
    const m = marcos.find((x) => x.id === id);
    if (!m) return null;
    return { titulo: m.titulo, texto: `Momento histórico: ${m.data}, ${m.titulo}. ${m.texto} Por que importa: ${m.porque}` };
  }
  if (tipo === 'aula') {
    const a = aulaPorId.get(id);
    if (!a) return null;
    return {
      titulo: a.nome,
      texto: `Aula sobre ${a.nome} (${a.datas}). Pergunta central: ${a.pergunta}\nConceitos: ${a.conceitos.map((c) => `${c.nome}: ${c.explicacao}`).join(' ')}${historiaRecente(a)}`,
    };
  }
  if (tipo === 'tema') {
    const t = temaEnemPorId.get(id);
    if (!t) return null;
    return { titulo: t.titulo, texto: `Tema do ENEM: ${t.titulo}. Como cai: ${t.comoCai}\nO que saber: ${t.saber.join(' ')}\nArmadilhas: ${t.armadilhas.join(' ')}` };
  }
  if (tipo === 'brasil') {
    const t = temaBrasilPorId.get(id);
    if (!t) return null;
    return {
      titulo: t.titulo,
      texto: `${textoDoTema(t)}\n${SEM_PARTIDO}`,
    };
  }
  if (tipo === 'defesa') return contextoDefesa(id);
  if (tipo === 'direito') return contextoDireito(id);
  if (tipo === 'critica' || tipo === 'conceito' || tipo === 'conexao') return contextoRascunho(tipo, id);
  if (tipo === 'questao') {
    const q = questaoEnemPorId.get(id);
    if (!q) return null;
    const letras = 'ABCDE';
    return {
      titulo: q.oficial ? `Questão ${q.oficial.numero} do ENEM ${q.oficial.ano}` : 'Questão de treino',
      texto: `${q.oficial ? `Questão oficial do ENEM ${q.oficial.ano}.` : 'Questão de treino no estilo do ENEM.'}\nTexto: ${q.texto}\n${q.imagem ? `Figura: ${q.imagem.descricao}\n` : ''}Enunciado: ${q.enunciado}\n${q.alternativas
        .map((a, i) => `${letras[i]}) ${a}`)
        .join('\n')}\nGabarito: ${letras[q.correta]}. Explicação do app: ${q.explicacao}`,
    };
  }
  return null;
}

export type Pedido = {
  chave: string;
  /** outro papel para a Coruja (por exemplo, corretora de redação) */
  sistema?: string;
  contexto: string | null;
  historico: Mensagem[];
  aoEscrever: (textoAteAgora: string) => void;
  sinal?: AbortSignal;
};

function paraApi(historico: Mensagem[], contexto: string | null): Anthropic.Beta.BetaMessageParam[] {
  const msgs: Anthropic.Beta.BetaMessageParam[] = historico.map((m) => ({
    role: m.papel === 'estudante' ? 'user' : 'assistant',
    content: m.papel === 'estudante' && m.modo ? `[Modo: ${m.modo}]\n${m.texto}` : m.texto,
  }));
  if (contexto && msgs.length && msgs[0].role === 'user') {
    msgs[0] = { role: 'user', content: `O estudante abriu a conversa a partir deste conteúdo do app:\n${contexto}\n\n${msgs[0].content as string}` };
  }
  return msgs;
}

type Amostra = (
  input: { role: 'user' | 'assistant'; content: string }[],
  opts?: { onText?: (r: { text: string }) => void; modelTier?: 'quick' | 'default' | 'complex'; signal?: AbortSignal },
) => Promise<{ text: string; truncated?: boolean }>;

let amostra: Promise<Amostra | null> | null = null;
/**
 * Quando o app abre dentro do Claude (a prévia), a Coruja pode usar a IA de lá,
 * sem chave. Fora dele, responde null e o app pede a chave da Anthropic.
 */
export function iaDoClaude(): Promise<Amostra | null> {
  if (amostra) return amostra;
  const c = (globalThis as { claude?: { use?: (nome: string) => Promise<unknown> } }).claude;
  if (!c?.use) return Promise.resolve(null);
  amostra = c.use('sample').then((s) => (s as Amostra) ?? null, () => null);
  return amostra;
}

async function perguntarPeloClaude(ia: Amostra, { contexto, historico, aoEscrever, sinal, sistema = SISTEMA }: Omit<Pedido, 'chave'>) {
  const msgs = paraApi(historico, contexto).map((m) => ({ role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const), content: m.content as string }));
  msgs[0] = { role: 'user', content: `${sistema}\n\n---\n\n${msgs[0].content}` };
  const r = await ia(msgs, { modelTier: 'default', signal: sinal, onText: ({ text }) => aoEscrever(text) });
  return r.truncated ? `${r.text}\n\n(A resposta ficou longa e foi cortada. Peça para ela continuar.)` : r.text;
}

/** Envia a conversa e devolve o texto da Coruja, mostrando-o enquanto chega. */
export async function perguntarCoruja({ chave, contexto, historico, aoEscrever, sinal, sistema = SISTEMA }: Pedido): Promise<string> {
  if (!chave) {
    const ia = await iaDoClaude();
    if (!ia) throw new Error('A Coruja precisa de uma chave da Anthropic. Cole a sua em Ajustes.');
    return perguntarPeloClaude(ia, { contexto, historico, aoEscrever, sinal, sistema });
  }
  const cliente = new Anthropic({ apiKey: chave, dangerouslyAllowBrowser: true });
  const fluxo = cliente.beta.messages.stream(
    {
      model: MODELO_CORUJA,
      max_tokens: 8000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium' },
      system: [{ type: 'text', text: sistema, cache_control: { type: 'ephemeral' } }],
      messages: paraApi(historico, contexto),
    },
    { signal: sinal },
  );
  let texto = '';
  fluxo.on('text', (delta) => {
    texto += delta;
    aoEscrever(texto);
  });
  const final = await fluxo.finalMessage();
  if (final.stop_reason === 'refusal') {
    throw new Error('A Coruja não pode responder a esse pedido. Tente perguntar de outro jeito.');
  }
  if (final.stop_reason === 'max_tokens') texto += '\n\n(A resposta ficou longa e foi cortada. Peça para ela continuar.)';
  return texto;
}

export function explicarErro(e: unknown): string {
  if (e instanceof Anthropic.AuthenticationError) return 'A chave não foi aceita. Confira se copiou a chave inteira, em Ajustes.';
  if (e instanceof Anthropic.PermissionDeniedError) return 'A chave não tem permissão para usar esse modelo.';
  if (e instanceof Anthropic.RateLimitError) return 'Muitos pedidos seguidos. Espere um minuto e tente de novo.';
  if (e instanceof Anthropic.APIUserAbortError || (e as { name?: string })?.name === 'AbortError') return 'Resposta interrompida.';
  if (e instanceof Anthropic.APIConnectionError) return 'Sem conexão com a internet. A Coruja precisa de internet; o resto do app funciona offline.';
  if (e instanceof Anthropic.APIError) {
    return `A Coruja não conseguiu responder (erro ${e.status ?? 'desconhecido'}): ${e.message}`;
  }
  return e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.';
}

const AVISO_RASCUNHO =
  'O estudante é o autor da Filosofia do Rascunho, uma filosofia própria em construção (versão 0.5). Ajude a desenvolvê-la com rigor: ' +
  'não concorde automaticamente, não trate hipóteses como fatos, aponte semelhanças com autores existentes e preserve as ideias e a ' +
  'linguagem dele, sem reescrever a filosofia no seu lugar. Separe o que é formulação dele do que é proposta sua.';

function contextoRascunho(tipo: string, id: string): { titulo: string; texto: string } | null {
  if (tipo === 'critica') {
    const c = criticaPorId.get(id);
    if (!c) return null;
    return {
      titulo: `Crítica: ${c.titulo}`,
      texto: `${AVISO_RASCUNHO}\nCrítica em discussão: ${c.titulo}\nTese da filosofia (${c.onde}): ${c.alvo}\nObjeção: ${c.objecao.join(' ')}\nQuem levanta: ${c.quem}\nResposta possível indicada no app: ${c.resposta}\nPergunta ao autor: ${c.pergunta}`,
    };
  }
  if (tipo === 'conceito') {
    const c = conceitoPorId.get(id);
    if (!c) return null;
    return {
      titulo: c.nome,
      texto: `${AVISO_RASCUNHO}\nIdeia em discussão: ${c.nome} (${c.onde}). Origem: ${ORIGENS[c.origem]}. Resumo: ${c.resumo}\nAjude o autor a decidir se aprova, modifica ou descarta essa ideia, com argumentos dos dois lados.`,
    };
  }
  const t = CONEXOES.find((x) => x.id === id);
  if (!t) return null;
  return {
    titulo: t.tema,
    texto: `${AVISO_RASCUNHO}\nTema: ${t.tema} (${t.ideia})\nConexões apontadas no app:\n${t.conexoes.map((x) => `${x.autor}, ${x.obra}. Parecido: ${x.parecido} Diferente: ${x.diferente}`).join('\n')}`,
  };
}
