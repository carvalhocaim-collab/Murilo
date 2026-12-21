// Ferramentas de cuidado: conflito e reparo, escuta ativa, gratidão, limites e revisão do mês.
// Regras simples e explicáveis, que rodam no aparelho. A IA, quando existe, só comenta.

import { diasDesde, novoId, proximaData, type Nota, type Pessoa } from './relacoes';
import { tipoDe, type TipoVinculo } from './vinculos';

// ---- 8. Conflito e reparo (Gottman) ----

export type Cavaleiro = { id: 'critica' | 'desprezo' | 'defensiva' | 'muro'; nome: string; antidoto: string };

export const CAVALEIROS: Cavaleiro[] = [
  { id: 'critica', nome: 'Crítica ao caráter', antidoto: 'Comece suave: fale do fato e do que você sentiu, não de quem a pessoa “é”.' },
  { id: 'desprezo', nome: 'Desprezo', antidoto: 'Troque ironia e deboche por respeito. Lembre do que você admira na pessoa.' },
  { id: 'defensiva', nome: 'Defensividade', antidoto: 'Assuma a sua parte, mesmo pequena: “nisso você tem razão”.' },
  { id: 'muro', nome: 'Silêncio de pedra', antidoto: 'Se estiver nervoso demais, peça uma pausa com hora para voltar, em vez de sumir.' },
];

const SINAIS: [Cavaleiro['id'], RegExp][] = [
  ['critica', /\bvoc[eê] (sempre|nunca)\b/],
  ['critica', /\bvoc[eê] (é|e) (muito |tão |mó )?(egoísta|egoista|chat[oa]|insuportável|insuportavel|irresponsável|irresponsavel|falsa?o?|ingrat[oa]|preguiços[oa]|preguicos[oa]|burr[oa])\b/],
  ['critica', /\bqual (é|e) o seu problema\b/],
  ['desprezo', /\b(rid[ií]cul[oa]|pat[eé]tic[oa]|idiota|imbecil|otári[oa]|otari[oa]|grande coisa|parab[eé]ns pra voc[eê]|nossa,? que novidade)\b/],
  ['desprezo', /\b(aff+|af+|pff+)\b|🙄/],
  ['defensiva', /\b(n[aã]o fui eu|a culpa (é|e) sua|mas voc[eê] tamb[eé]m|eu s[oó] fiz isso porque|n[aã]o (é|e) culpa minha|voc[eê] que come[cç]ou)\b/],
  ['muro', /\b(esquece|deixa (pra|para) l[aá]|n[aã]o quero (mais )?falar|tanto faz|whatever|t[oô] nem a[ií]|fala sozinh[oa])\b/],
];

/** Procura sinais dos “quatro cavaleiros” numa mensagem antes de enviar. */
export function checarCavaleiros(texto: string): (Cavaleiro & { trecho: string })[] {
  const t = texto.toLowerCase();
  const achados: (Cavaleiro & { trecho: string })[] = [];
  for (const [id, re] of SINAIS) {
    const m = t.match(re);
    if (m && !achados.some((a) => a.id === id)) achados.push({ ...CAVALEIROS.find((c) => c.id === id)!, trecho: m[0] });
  }
  return achados;
}

/** Fala suave: fato, sentimento e pedido, sem julgar a pessoa. */
export function falaSuave(fato: string, sentimento: string, pedido: string) {
  const f = fato.trim().replace(/[.!]+$/, '');
  const s = sentimento.trim().replace(/[.!]+$/, '');
  const p = pedido.trim().replace(/[.!?]+$/, '');
  if (!f || !s) return '';
  const inicio = /^quando\b/i.test(f) ? f[0].toUpperCase() + f.slice(1) : `Quando ${f}`;
  return `${inicio}, eu me senti ${s}.${p ? ` ${/^(voc[eê]|a gente|podemos|pode)\b/i.test(p) ? p[0].toUpperCase() + p.slice(1) : `Você pode ${p}`}?` : ''}`;
}

export const PASSOS_REPARO = [
  { titulo: 'Acalme o corpo primeiro', texto: 'Com o coração acelerado, a gente ouve pior. Uma pausa de 20 minutos, fazendo outra coisa, ajuda. Combine a hora de voltar.', fonte: 'Gottman, pesquisas sobre “inundação” emocional' },
  { titulo: 'Fale do fato, não da pessoa', texto: 'Como a conversa começa prevê como ela termina. Comece suave: o que aconteceu, o que você sentiu, o que pede.', fonte: 'Gottman e colegas, 1998' },
  { titulo: 'Assuma a sua parte', texto: 'Quase toda briga tem duas partes. Dizer “nisso eu errei” baixa a defesa do outro.', fonte: 'Gottman, antídotos dos quatro cavaleiros' },
  { titulo: 'Ouça antes de responder', texto: 'Repita com suas palavras o que entendeu antes de dar o seu lado.', fonte: 'Escuta ativa; Weger e colegas, 2014' },
  { titulo: 'Combine algo pequeno', texto: 'Muitos conflitos não se resolvem de vez. Um combinado pequeno e possível vale mais que uma promessa enorme.', fonte: 'Gottman, problemas “perpétuos”' },
];

export const FRASES_REPARO: { grupo: string; frases: string[] }[] = [
  { grupo: 'Baixar a tensão', frases: ['Calma, a gente tá do mesmo lado.', 'Posso tentar falar de novo, de um jeito melhor?', 'Vamos dar uma pausa e voltar daqui a pouco?'] },
  { grupo: 'Assumir a parte', frases: ['Nisso você tem razão.', 'Desculpa, exagerei.', 'Eu entendi errado o que você quis dizer.'] },
  { grupo: 'Mostrar que entende', frases: ['Entendi que isso te chateou.', 'Faz sentido você se sentir assim.', 'Me conta o que foi pior pra você.'] },
  { grupo: 'Voltar ao carinho', frases: ['Eu gosto de você, mesmo quando a gente briga.', 'Obrigado por conversar comigo sobre isso.', 'Isso importa pra mim porque você importa.'] },
];

// ---- 9. Escuta ativa ----

const CENAS_GERAIS = [
  'Hoje foi horrível. Na apresentação ninguém prestou atenção em mim.',
  'Tô muito cansado(a), parece que nada tá dando certo esse mês.',
  'Briguei com uma pessoa do grupo e não sei se falo com ela de novo.',
  'Tô com medo de não passar na prova.',
];
const CENAS_POR_TIPO: Partial<Record<TipoVinculo, string[]>> = {
  amor: ['Às vezes eu sinto que você não repara em mim.', 'Hoje eu me achei feia(o) no espelho, nada ficou bom.'],
  amizade: ['Ninguém me chamou pra sair no fim de semana.', 'Eu desenhei uma coisa nova, mas acho que ficou ruim.'],
  pais: ['Trabalhei o dia todo e ninguém lavou a louça.', 'Eu me preocupo quando você chega tarde e não avisa.'],
  irmaos: ['Você sempre fica com a melhor parte e eu nunca.', 'Os pais só prestam atenção em você.'],
};

export function cenasEscuta(tipo: TipoVinculo) {
  return [...(CENAS_POR_TIPO[tipo] ?? []), ...CENAS_GERAIS];
}

export type Retorno = { ok: boolean; texto: string; dica: string };

/** Confere uma resposta de escuta: reflete, pergunta, e não corre para conselho, minimizar ou falar de si. */
export function avaliarEscuta(resposta: string): Retorno[] {
  const t = resposta.toLowerCase();
  const tem = (re: RegExp) => re.test(t);
  return [
    { ok: tem(/\b(parece que|ent[aã]o voc[eê]|imagino|deve ter sido|deve estar|voc[eê] (ficou|t[aá]|est[aá]|sentiu)|entendi que|faz sentido|que (chato|ruim|triste|dif[ií]cil))/), texto: 'Mostra o que entendeu ou o que a pessoa sente', dica: 'Comece com “parece que…” ou “deve ter sido…”.' },
    { ok: /\?/.test(t) && tem(/\b(como|o que|qual|quer|me conta|conta mais)\b/), texto: 'Faz uma pergunta aberta', dica: 'Algo como “o que foi pior pra você?” ou “quer me contar mais?”.' },
    { ok: !tem(/\b(deveria|devia|tem que|era s[oó]|faz assim|por que voc[eê] n[aã]o|se eu fosse voc[eê])\b/), texto: 'Não corre para o conselho', dica: 'Conselho cedo soa como “pare de sentir”. Pergunte antes se a pessoa quer ideias.' },
    { ok: !tem(/\b(pelo menos|n[aã]o (é|e) nada|relaxa|exagero|isso passa|bobagem|n[aã]o liga)\b/), texto: 'Não diminui o que a pessoa sente', dica: 'Evite “pelo menos…” e “relaxa”: diminuem a dor do outro.' },
    { ok: !tem(/\b(eu tamb[eé]m|comigo (tamb[eé]m|foi)|aconteceu comigo|eu j[aá] passei|pior (foi|[eé]) eu)\b/), texto: 'Fica no assunto da pessoa', dica: 'Contar a sua história agora tira o foco dela. Guarde para depois.' },
  ];
}

export const BASE_ESCUTA = [
  { titulo: 'Refletir faz a pessoa se sentir entendida', texto: 'Em conversas de laboratório, quem ouviu alguém repetir com outras palavras o que disse se sentiu mais compreendido.', fonte: 'Weger, Castle Bell, Minei e Robinson, 2014' },
  { titulo: 'Ser bem ouvido baixa a defesa', texto: 'Pessoas ouvidas com atenção ficaram menos defensivas e pensaram de forma mais aberta sobre as próprias ideias.', fonte: 'Itzchakov, Kluger e Castro, 2017' },
  { titulo: 'Perguntas de continuação', texto: 'Quem faz perguntas sobre o que o outro acabou de dizer é visto como mais simpático.', fonte: 'Huang e colegas, 2017' },
];

// ---- 10. Diário de gratidão por pessoa ----

/** Quantos dias diferentes, nos últimos 30, você anotou uma gratidão por esta pessoa. */
export function diasDeGratidao(p: Pessoa, hoje = new Date()) {
  const dias = new Set((p.gratidao ?? []).filter((n) => diasDesde(new Date(n.em), hoje) < 30).map((n) => new Date(n.em).toDateString()));
  return dias.size;
}

/** Transforma uma gratidão anotada numa mensagem curta para mandar à pessoa. */
export function mensagemDeGratidao(p: Pessoa, nota: Nota) {
  const nome = p.nome.split(/\s+/)[0];
  const t = nota.texto.trim().replace(/[.!]+$/, '');
  const corpo = /^(por|pelo|pela|pelos|pelas)\b/i.test(t) ? t : `por ${t[0].toLowerCase()}${t.slice(1)}`;
  return `${nome}, lembrei de uma coisa e queria te dizer: obrigado ${corpo}. Isso fez diferença pra mim.`;
}

export const BASE_GRATIDAO = [
  { titulo: 'Gratidão aproxima', texto: 'Notar e dizer o que o outro fez por você ajuda a “achar, lembrar e ligar” as pessoas.', fonte: 'Algoe, 2012; Algoe, Haidt e Gable, 2008' },
  { titulo: 'Quem recebe gosta mais do que você imagina', texto: 'Quem escreveu cartas de gratidão subestimou o quanto o outro ficaria feliz e achou que seria mais estranho do que foi.', fonte: 'Kumar e Epley, 2018' },
  { titulo: 'O efeito no seu humor é pequeno', texto: 'Anotar gratidões melhora o bem-estar, mas pouco. O ganho maior é na relação, quando você conta à pessoa.', fonte: 'Davis e colegas, meta-análise, 2016' },
];

// ---- 11. Limites saudáveis ----

/** Um limite em quatro partes (Comunicação Não Violenta): o que aconteceu, o que sinto, do que preciso, o que peço. */
export function montarLimite(o: { situacao: string; sentimento: string; necessidade: string; pedido: string; seNao?: string }) {
  const tira = (x: string) => x.trim().replace(/[.!?]+$/, '');
  const [s, se, n, p, c] = [o.situacao, o.sentimento, o.necessidade, o.pedido, o.seNao ?? ''].map(tira);
  if (!s || !p) return '';
  const partes = [
    `Quando ${s.replace(/^quando\s+/i, '')}`,
    se ? `, eu fico ${se}` : '',
    n ? `, porque eu preciso de ${n.replace(/^de\s+/i, '')}` : '',
    `. Eu te peço: ${p}.`,
    c ? ` Se isso acontecer de novo, eu vou ${c.replace(/^(eu )?vou\s+/i, '')}.` : '',
  ];
  return partes.join('');
}

export const BASE_LIMITES = [
  { titulo: 'Limite fala de você, não controla o outro', texto: '“Eu não vou continuar a conversa se tiver grito” é um limite. “Você não pode falar com fulano” é controle.', fonte: 'Rosenberg, Comunicação Não Violenta; prática clínica' },
  { titulo: 'Pedir com clareza funciona melhor', texto: 'Descrever, expressar, pedir e reforçar (DEAR MAN) é parte de uma terapia com bons estudos, a DBT.', fonte: 'Linehan, 1993; estudos sobre a DBT' },
  { titulo: 'Dizer não sem culpa', texto: 'Quem recusa um convite acha que o outro vai ficar mais chateado do que fica de verdade.', fonte: 'Givi e Kirk, 2024' },
];

export const SINAIS_ALERTA = [
  'Olha seu celular ou pede suas senhas sem você querer',
  'Afasta você dos amigos ou da família',
  'Ciúme que proíbe, ameaça ou vigia',
  'Humilha, xinga ou diminui você com frequência',
  'Ameaça, empurra, bate ou quebra coisas',
  'Pressiona você a fazer algo sexual que você não quer',
];

// ---- 12. Revisão do mês ----

export type Resumo = { conversas: number; proximidade: number | null; gratidoes: number; reparos: number; missoes: number };

const mesmoMes = (d: Date, ref: Date) => d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();

export function resumoMes(p: Pessoa, ref: Date): Resumo {
  const conv = p.conversas.filter((c) => mesmoMes(new Date(c.em), ref));
  const prox = conv.map((c) => c.proximidade).filter((x): x is number => !!x);
  return {
    conversas: conv.length,
    proximidade: prox.length ? Math.round((prox.reduce((a, b) => a + b, 0) / prox.length) * 10) / 10 : null,
    gratidoes: (p.gratidao ?? []).filter((n) => mesmoMes(new Date(n.em), ref)).length,
    reparos: conv.filter((c) => /^reparo/i.test(c.plano)).length,
    missoes: (p.missoes ?? []).filter((m) => mesmoMes(new Date(m.em), ref)).length,
  };
}

export type LinhaRevisao = { p: Pessoa; agora: Resumo; antes: Resumo; diasSemContato: number | null };

/** A revisão do mês: o que aconteceu com cada pessoa, comparado ao mês anterior. */
export function revisaoDoMes(pessoas: Pessoa[], hoje = new Date()) {
  const anterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 15);
  const linhas: LinhaRevisao[] = pessoas.map((p) => {
    const datas = p.conversas.map((c) => new Date(c.em).getTime());
    return {
      p,
      agora: resumoMes(p, hoje),
      antes: resumoMes(p, anterior),
      diasSemContato: datas.length ? diasDesde(new Date(Math.max(...datas)), hoje) : null,
    };
  });
  const soma = (k: keyof Omit<Resumo, 'proximidade'>, q: 'agora' | 'antes') => linhas.reduce((s, l) => s + l[q][k], 0);
  const proxMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1);
  const datasProximoMes = pessoas.flatMap((p) =>
    p.datas
      .filter((d) => Number(d.dia.slice(0, 2)) === proxMes.getMonth() + 1)
      .map((d) => ({ p, d, dias: proximaData({ ...p, datas: [d] }, hoje)!.dias })),
  );
  const atencao = linhas
    .filter((l) => l.agora.conversas === 0 && (l.diasSemContato === null || l.diasSemContato >= 21))
    .map((l) => l.p);
  const caiu = linhas.filter((l) => l.agora.proximidade !== null && l.antes.proximidade !== null && l.agora.proximidade < l.antes.proximidade).map((l) => l.p);
  return {
    linhas,
    totais: {
      conversas: soma('conversas', 'agora'), conversasAntes: soma('conversas', 'antes'),
      gratidoes: soma('gratidoes', 'agora'), reparos: soma('reparos', 'agora'), missoes: soma('missoes', 'agora'),
    },
    atencao,
    caiu,
    datasProximoMes,
  };
}

export const PERGUNTAS_REVISAO = [
  'Com quem eu me senti mais perto este mês? O que fez isso acontecer?',
  'Que conversa eu evitei e ainda preciso ter?',
  'Quem me ajudou e ainda não ouviu um obrigado?',
  'O que eu quero fazer diferente no mês que vem, com uma pessoa só?',
];

/** Texto da revisão para pedir um comentário à IA, só com números e nomes. */
export function textoRevisao(r: ReturnType<typeof revisaoDoMes>) {
  return r.linhas
    .map((l) => `${l.p.nome} (${tipoDe(l.p)}): ${l.agora.conversas} conversas (mês anterior ${l.antes.conversas}), proximidade ${l.agora.proximidade ?? 'sem registro'} (antes ${l.antes.proximidade ?? 'sem registro'}), ${l.agora.gratidoes} gratidões, ${l.agora.reparos} reparos, ${l.agora.missoes} missões${l.diasSemContato !== null ? `, última conversa há ${l.diasSemContato} dias` : ''}.`)
    .join('\n');
}

export const novaNota = (texto: string): Nota => ({ id: novoId(), texto: texto.trim(), em: new Date() });
