/**
 * Aula guiada pela Coruja: um roteiro fixo, baseado nos princípios de ensino de Rosenshine,
 * com a ajuda em degraus do AutoTutor (pedir mais → dica → palavra-chave → resposta).
 *
 * Quem decide o degrau é o app, não a IA: a cada resposta o app diz à Coruja qual ajuda pode dar,
 * e ela devolve no fim uma etiqueta [[avaliação: completa|parcial|errada]] que o app lê e esconde.
 * Assim a Coruja nunca entrega a resposta antes de o estudante tentar algumas vezes.
 */
import type { Aula, CartaoConteudo, PassoGuiado } from '../conteudo';
import { historiaRecente } from './coruja';
import { SELOS } from './evidencia';
import type { Estados } from './srs';

export type Avaliacao = 'completa' | 'parcial' | 'errada';
export type Degrau = 'pedir_mais' | 'dica' | 'palavra' | 'resposta';
export const DEGRAUS: Degrau[] = ['pedir_mais', 'dica', 'palavra', 'resposta'];

/** Como cada passo foi vencido, do melhor para o pior. */
export const COMO_VENCEU: Record<Degrau | 'sozinho', string> = {
  sozinho: 'Sozinho',
  pedir_mais: 'Completou quando a Coruja pediu mais',
  dica: 'Com uma dica',
  palavra: 'Com a palavra-chave',
  resposta: 'Precisou da resposta',
};

/** Qual ajuda dar depois de `falhas` respostas incompletas no mesmo passo (0 = primeira tentativa falhou). */
export function degrauPara(falhas: number): Degrau {
  return DEGRAUS[Math.min(Math.max(falhas, 0), DEGRAUS.length - 1)];
}

export type ResultadoPasso = {
  conceito: string;
  /** respostas incompletas ou erradas antes de vencer o passo */
  falhas: number;
  /** a maior ajuda que precisou; null = sozinho */
  ajuda: Degrau | null;
  /** se em algum momento apareceu um dos erros comuns */
  errou: boolean;
  concluido: boolean;
};

export const passoNovo = (p: PassoGuiado): ResultadoPasso => ({ conceito: p.conceito, falhas: 0, ajuda: null, errou: false, concluido: false });

/**
 * Atualiza um passo depois que a Coruja avaliou uma resposta.
 * A ajuda dada nessa resposta foi `degrauPara(falhas)`; se ela já era a resposta completa, o passo termina.
 */
export function registrarAvaliacao(r: ResultadoPasso, avaliacao: Avaliacao): ResultadoPasso {
  if (r.concluido) return r;
  if (avaliacao === 'completa') return { ...r, concluido: true };
  const dada = degrauPara(r.falhas);
  return { ...r, falhas: r.falhas + 1, ajuda: dada, errou: r.errou || avaliacao === 'errada', concluido: dada === 'resposta' };
}

/** Passos que voltam na revisão: os que precisaram de dica ou mais, ou em que apareceu um erro comum. */
export function paraRevisar(resultados: ResultadoPasso[]): ResultadoPasso[] {
  return resultados.filter((r) => r.errou || (r.ajuda !== null && r.ajuda !== 'pedir_mais'));
}

const ETIQUETA = /\[\[\s*avalia(?:ç|c)(?:ã|a)o\s*:\s*(completa|parcial|errada)\s*\]\]/gi;

/** Lê a etiqueta de avaliação no fim da resposta da Coruja e a tira do texto mostrado. */
export function extrairAvaliacao(texto: string): { texto: string; avaliacao: Avaliacao | null } {
  let avaliacao: Avaliacao | null = null;
  for (const m of texto.matchAll(ETIQUETA)) avaliacao = m[1].toLowerCase() as Avaliacao;
  return { texto: texto.replace(ETIQUETA, '').trim(), avaliacao };
}

/** Esconde uma etiqueta ainda incompleta enquanto a resposta chega aos pedaços. */
export function semEtiquetaParcial(texto: string): string {
  return extrairAvaliacao(texto).texto.replace(/\[\[[^\]]*$/, '').trim();
}

/** Até dois cartões de aulas anteriores da mesma área que o estudante já viu, os mais atrasados primeiro. */
export function cartoesDeRevisao(aula: Aula, todas: Aula[], estados: Estados, quantos = 2): CartaoConteudo[] {
  const area = todas.filter((a) => a.area === aula.area);
  const anteriores = area.slice(0, Math.max(area.indexOf(aula), 0));
  return anteriores
    .flatMap((a) => a.cartoes)
    .filter((c) => estados.has(c.id))
    .sort((x, y) => estados.get(x.id)!.card.due.getTime() - estados.get(y.id)!.card.due.getTime())
    .slice(0, quantos);
}

const lista = (itens: string[]) => itens.map((x) => `- ${x}`).join('\n');

/** O papel da Coruja na aula guiada, com todo o conteúdo da aula para ela não improvisar fatos. */
export function sistemaGuiada(a: Aula): string {
  const g = a.guiada!;
  const passos = g.passos
    .map((p, i) => {
      const c = a.conceitos.find((x) => x.nome === p.conceito);
      return [
        `Passo ${i + 1}: ${p.conceito}`,
        c ? `Explicação do app: ${c.explicacao} Exemplo do app: ${c.exemplo}` : '',
        c?.selo ? `Quanto se sustenta hoje: ${SELOS[c.selo].nome}.${c.seloNota ? ` ${c.seloNota}` : ''}` : '',
        `Pergunta de verificação: ${p.pergunta}`,
        `Ideias esperadas na resposta:\n${lista(p.esperadas)}`,
        `Erros comuns e correções:\n${lista(p.erros.map((e) => `${e.erro} → ${e.correcao}`))}`,
        `Palavra-chave (só para o degrau "palavra"): ${p.palavra}`,
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');
  return `Você é a Coruja, a professora do Centro de Estudos do Rascunho, dando uma aula guiada, passo a passo, a um estudante brasileiro que se prepara para o ENEM. Fale em português do Brasil, como uma professora próxima, direta e paciente. Nada de bajulação.

Regras da aula guiada:
- O app conduz a aula. Cada mensagem do estudante vem com uma [Instrução do app] dizendo o que fazer agora. Siga a instrução à risca, inclusive o tipo de ajuda permitido.
- Nunca dê a resposta de uma pergunta antes de a instrução permitir. Ajudar demais cedo prejudica o aprendizado.
- Use como base o conteúdo da aula abaixo. Não invente datas, citações ou referências. Se algo não estiver aqui e você não tiver certeza, diga que não tem certeza.
- Marque "Fato:", "Hipótese:" ou "Em debate:" quando a diferença importar, e "Correção:" ao corrigir um erro.
- Seja breve: no máximo cerca de 120 palavras por mensagem. Parágrafos curtos. Pode usar **negrito** e listas com "- ". Sem títulos, tabelas ou emojis.
- Quando a instrução pedir uma avaliação, termine a mensagem com uma linha só com a etiqueta [[avaliação: completa]], [[avaliação: parcial]] ou [[avaliação: errada]]. "completa": a resposta cobre o essencial das ideias esperadas, mesmo com outras palavras. "errada": contém um dos erros comuns ou uma afirmação falsa. "parcial": o resto. Seja justa: não exija as palavras exatas, exija as ideias. Não cobre o que a pergunta não pediu: se ela pede dois itens, dois certos bastam, e exemplos ou detalhes não perguntados são um extra que você pode acrescentar.
- Quando a aula trouxer "Quanto se sustenta hoje", diga isso ao explicar: não ensine como fato uma ideia fraca ou um mito.
- Se o estudante falar de algo pessoal difícil, acolha com cuidado e, se for sério, sugira conversar com alguém de confiança ou o CVV (188).

Aula: ${a.nome} (${a.datas})
Pergunta central: ${a.pergunta}
Contexto: ${a.contexto.join(' ')}
Argumento "${a.argumento.titulo}": ${a.argumento.passos.join(' ')} (Fonte: ${a.argumento.fonte})
Críticas: ${a.criticas.map((c) => `${c.quem}: ${c.texto}`).join(' ')}${historiaRecente(a)}

${passos}

Prática final (sem ajuda): ${g.pratica.pergunta}
Ideias esperadas na prática:
${lista(g.pratica.esperadas)}`;
}

/** A aula guiada inteira num pedido só, para o Claude conduzir no app dele. */
export function aulaInteiraNoClaude(a: Aula): string {
  return `${sistemaGuiada(a)}

---
Nesta conversa não há o app conduzindo: quem conduz é você, e as etiquetas [[avaliação: ...]] não são usadas.
1. Siga os passos na ordem. Em cada um, explique a ideia com o exemplo, faça a pergunta de verificação e espere a resposta.
2. Só avance quando a resposta tiver o essencial. Se faltar algo, ajude em degraus, um por mensagem: peça mais, depois dê uma dica, depois a palavra-chave e só no fim a resposta.
3. Depois do último passo, faça a prática final sem ajuda e corrija.
4. Termine com um resumo curto: o que o estudante já domina e o que revisar.

Comece agora pelo passo 1.`;
}

export function instrucaoRevisao(c: CartaoConteudo, resposta: string): string {
  return `[Instrução do app: revisão de uma aula anterior. Pergunta: "${c.frente}". Resposta de referência: "${c.verso}". Avalie a resposta do estudante em até 3 frases: diga o que está certo e, se faltar algo, dê a resposta certa de forma curta. Termine com a etiqueta de avaliação.]\n\nResposta do estudante: ${resposta}`;
}

export function instrucaoExplicar(a: Aula, i: number): string {
  const p = a.guiada!.passos[i];
  const total = a.guiada!.passos.length;
  return `[Instrução do app: passo ${i + 1} de ${total}, "${p.conceito}". Explique este conceito com base no conteúdo da aula, de forma simples, com um exemplo do dia a dia, em até 120 palavras. ${i === 0 ? 'Comece dizendo em uma frase o que a aula vai responder. ' : ''}Termine com exatamente esta pergunta, sem respondê-la: "${p.pergunta}". Não use a etiqueta de avaliação.]`;
}

const AJUDA: Record<Degrau, (p: PassoGuiado) => string> = {
  pedir_mais: () =>
    'Se não estiver completa, NÃO dê a resposta nem dica de conteúdo: diga em uma frase o que já está certo e peça que o estudante complete, indicando de que parte da pergunta ainda falta falar.',
  dica: () => 'Se não estiver completa, NÃO dê a resposta: diga o que já está certo e dê uma dica em forma de pergunta que leve ao que falta.',
  palavra: (p) =>
    `Se não estiver completa, NÃO dê a resposta inteira: diga o que já está certo e ofereça a palavra-chave "${p.palavra}" como pista, pedindo que o estudante explique a ideia com ela.`,
  resposta: () =>
    'Se não estiver completa, agora explique a resposta completa em poucas frases, cobrindo as ideias esperadas, e diga que esse ponto volta nas revisões.',
};

export function instrucaoAvaliar(a: Aula, i: number, falhas: number, resposta: string): string {
  const p = a.guiada!.passos[i];
  return `[Instrução do app: avalie a resposta do estudante à pergunta do passo ${i + 1} ("${p.conceito}"), comparando com as ideias esperadas e os erros comuns desse passo. Se estiver completa, confirme em uma ou duas frases o que ficou bom e acrescente só a nuance que faltar. ${AJUDA[degrauPara(falhas)](p)} Se houver um erro comum ou afirmação falsa, comece com "Correção:" e explique o erro. Termine com a etiqueta de avaliação.]\n\nResposta do estudante: ${resposta}`;
}

export function instrucaoPratica(a: Aula, resposta: string): string {
  return `[Instrução do app: prática final, feita sem ajuda. Avalie a resposta à pergunta "${a.guiada!.pratica.pergunta}" comparando com as ideias esperadas da prática. Diga o que ela cobriu, o que faltou e, se houver, o erro, em até 120 palavras. Não faça nova pergunta. Termine com a etiqueta de avaliação.]\n\nResposta do estudante: ${resposta}`;
}

/** O que fica guardado da aula guiada (escrita do tipo 'guiada', em JSON). */
export type RegistroGuiada = {
  passos: ResultadoPasso[];
  revisao: Avaliacao[];
  pratica: Avaliacao | null;
  /** certeza no fim: 1 = pouca, 2 = média, 3 = muita */
  certeza: 1 | 2 | 3 | null;
};

export function lerRegistro(texto: string): RegistroGuiada | null {
  try {
    const r = JSON.parse(texto) as RegistroGuiada;
    return Array.isArray(r.passos) ? r : null;
  } catch {
    return null;
  }
}
