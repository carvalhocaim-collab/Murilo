// "Me conhecer": dois questionários usados em pesquisa, para autoconhecimento.
// Não é avaliação psicológica nem diagnóstico: não há normas brasileiras para estas
// traduções, então o resultado compara você com o meio da escala, não com outras pessoas.
// As respostas ficam guardadas como escritas (tipo 'questionario'), com data, só no aparelho.

// ---- Personalidade: IPIP, 50 itens dos Cinco Grandes (Goldberg, 1992; domínio público) ----

export type Traco = 'E' | 'A' | 'C' | 'S' | 'O';

/** Ordem e sinal de cada item, como na escala original (+ soma, − inverte). */
export const ITENS_IPIP: { texto: string; traco: Traco; sinal: 1 | -1 }[] = [
  { texto: 'Sou a alma da festa.', traco: 'E', sinal: 1 },
  { texto: 'Me preocupo pouco com os outros.', traco: 'A', sinal: -1 },
  { texto: 'Estou sempre preparado.', traco: 'C', sinal: 1 },
  { texto: 'Fico estressado com facilidade.', traco: 'S', sinal: -1 },
  { texto: 'Tenho um vocabulário rico.', traco: 'O', sinal: 1 },
  { texto: 'Não falo muito.', traco: 'E', sinal: -1 },
  { texto: 'Me interesso pelas pessoas.', traco: 'A', sinal: 1 },
  { texto: 'Deixo minhas coisas espalhadas.', traco: 'C', sinal: -1 },
  { texto: 'Fico tranquilo a maior parte do tempo.', traco: 'S', sinal: 1 },
  { texto: 'Tenho dificuldade para entender ideias abstratas.', traco: 'O', sinal: -1 },
  { texto: 'Fico à vontade perto das pessoas.', traco: 'E', sinal: 1 },
  { texto: 'Ofendo as pessoas.', traco: 'A', sinal: -1 },
  { texto: 'Presto atenção aos detalhes.', traco: 'C', sinal: 1 },
  { texto: 'Me preocupo com as coisas.', traco: 'S', sinal: -1 },
  { texto: 'Tenho uma imaginação viva.', traco: 'O', sinal: 1 },
  { texto: 'Fico em segundo plano.', traco: 'E', sinal: -1 },
  { texto: 'Me compadeço do que os outros sentem.', traco: 'A', sinal: 1 },
  { texto: 'Faço bagunça nas coisas.', traco: 'C', sinal: -1 },
  { texto: 'Raramente me sinto pra baixo.', traco: 'S', sinal: 1 },
  { texto: 'Não me interesso por ideias abstratas.', traco: 'O', sinal: -1 },
  { texto: 'Puxo conversa.', traco: 'E', sinal: 1 },
  { texto: 'Não me interesso pelos problemas dos outros.', traco: 'A', sinal: -1 },
  { texto: 'Faço as tarefas logo.', traco: 'C', sinal: 1 },
  { texto: 'Me abalo com facilidade.', traco: 'S', sinal: -1 },
  { texto: 'Tenho ideias excelentes.', traco: 'O', sinal: 1 },
  { texto: 'Tenho pouco a dizer.', traco: 'E', sinal: -1 },
  { texto: 'Tenho um coração mole.', traco: 'A', sinal: 1 },
  { texto: 'Muitas vezes esqueço de guardar as coisas no lugar.', traco: 'C', sinal: -1 },
  { texto: 'Fico chateado com facilidade.', traco: 'S', sinal: -1 },
  { texto: 'Não tenho muita imaginação.', traco: 'O', sinal: -1 },
  { texto: 'Converso com muitas pessoas diferentes nas festas.', traco: 'E', sinal: 1 },
  { texto: 'Não me interesso de verdade pelos outros.', traco: 'A', sinal: -1 },
  { texto: 'Gosto de ordem.', traco: 'C', sinal: 1 },
  { texto: 'Mudo muito de humor.', traco: 'S', sinal: -1 },
  { texto: 'Entendo as coisas rápido.', traco: 'O', sinal: 1 },
  { texto: 'Não gosto de chamar atenção.', traco: 'E', sinal: -1 },
  { texto: 'Separo um tempo para os outros.', traco: 'A', sinal: 1 },
  { texto: 'Fujo das minhas obrigações.', traco: 'C', sinal: -1 },
  { texto: 'Tenho mudanças de humor frequentes.', traco: 'S', sinal: -1 },
  { texto: 'Uso palavras difíceis.', traco: 'O', sinal: 1 },
  { texto: 'Não me importo de ser o centro das atenções.', traco: 'E', sinal: 1 },
  { texto: 'Sinto as emoções dos outros.', traco: 'A', sinal: 1 },
  { texto: 'Sigo uma rotina de horários.', traco: 'C', sinal: 1 },
  { texto: 'Me irrito com facilidade.', traco: 'S', sinal: -1 },
  { texto: 'Passo tempo refletindo sobre as coisas.', traco: 'O', sinal: 1 },
  { texto: 'Fico quieto perto de desconhecidos.', traco: 'E', sinal: -1 },
  { texto: 'Deixo as pessoas à vontade.', traco: 'A', sinal: 1 },
  { texto: 'Sou caprichoso no que faço.', traco: 'C', sinal: 1 },
  { texto: 'Muitas vezes me sinto pra baixo.', traco: 'S', sinal: -1 },
  { texto: 'Sou cheio de ideias.', traco: 'O', sinal: 1 },
];

export const ESCALA_IPIP = ['Nada a ver comigo', 'Pouco a ver', 'Mais ou menos', 'Tem a ver', 'Tudo a ver comigo'];

export type Faixa = 'baixa' | 'meio' | 'alta';

export const TRACOS: Record<Traco, { nome: string; mede: string; alta: string; baixa: string; relacoes: string }> = {
  E: {
    nome: 'Extroversão',
    mede: 'Energia social: o quanto você busca gente, conversa e estímulo.',
    alta: 'Você tende a ganhar energia com gente e a puxar conversa.',
    baixa: 'Você tende a recarregar sozinho e a preferir poucas pessoas de cada vez.',
    relacoes: 'Nenhum lado é melhor. Ajuda combinar ritmos: quem é mais reservado costuma preferir convites menores e mais calmos.',
  },
  A: {
    nome: 'Amabilidade',
    mede: 'Cooperação, confiança e cuidado com os outros.',
    alta: 'Você tende a cooperar, confiar e evitar conflito. Cuidado para não engolir incômodos.',
    baixa: 'Você tende a ser mais franco e competitivo. Pode soar duro sem querer.',
    relacoes: 'Mais amabilidade está ligada, em média, a relações um pouco mais satisfatórias (Malouff e colegas, 2010).',
  },
  C: {
    nome: 'Conscienciosidade',
    mede: 'Organização, disciplina e cumprir o combinado.',
    alta: 'Você tende a cumprir prazos e combinados.',
    baixa: 'Você tende a ser mais espontâneo, e pode esquecer datas e combinados. As fichas e lembretes das Relações ajudam nisso.',
    relacoes: 'Cumprir o que combinou constrói confiança. É também um dos traços que mais cresce com a idade.',
  },
  S: {
    nome: 'Estabilidade emocional',
    mede: 'O contrário do Neuroticismo: o quanto você fica calmo diante de estresse.',
    alta: 'Você tende a ficar calmo e a se recuperar rápido de chateações.',
    baixa: 'Você tende a sentir forte ansiedade, irritação ou tristeza. Isso não é defeito; é sensibilidade, que pede cuidado.',
    relacoes: 'Entre os cinco traços, é o mais ligado à satisfação nas relações. E é o que mais muda com terapia e prática (Roberts e colegas, 2017).',
  },
  O: {
    nome: 'Abertura (Intelecto)',
    mede: 'Curiosidade, imaginação e gosto por ideias.',
    alta: 'Você tende a gostar de ideias novas, perguntas e imaginação.',
    baixa: 'Você tende a preferir o conhecido e o prático.',
    relacoes: 'Diferenças grandes aqui podem pedir paciência: um quer conversar sobre ideias, o outro sobre o dia a dia.',
  },
};

export const ORDEM_TRACOS: Traco[] = ['E', 'A', 'C', 'S', 'O'];

/** Média de 1 a 5 de cada traço, com os itens invertidos já corrigidos. */
export function pontuarIPIP(respostas: number[]): Record<Traco, number> {
  if (respostas.length !== ITENS_IPIP.length || respostas.some((r) => !(r >= 1 && r <= 5)))
    throw new Error('Respostas incompletas');
  const soma: Record<Traco, number[]> = { E: [], A: [], C: [], S: [], O: [] };
  ITENS_IPIP.forEach((it, i) => soma[it.traco].push(it.sinal === 1 ? respostas[i] : 6 - respostas[i]));
  const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  return { E: media(soma.E), A: media(soma.A), C: media(soma.C), S: media(soma.S), O: media(soma.O) };
}

/** Compara com o meio da escala (3), não com outras pessoas. */
export function faixaIPIP(media: number): Faixa {
  if (media < 2.6) return 'baixa';
  if (media > 3.4) return 'alta';
  return 'meio';
}

// ---- Apego: ECR-RS, 9 itens para cada relação (Fraley, Heffernan, Vicary e Brumbaugh, 2011) ----

export const ITENS_ECR: string[] = [
  'Me ajuda recorrer a essa pessoa quando preciso.',
  'Costumo conversar com essa pessoa sobre meus problemas e preocupações.',
  'Converso sobre as coisas com essa pessoa.',
  'Acho fácil contar com essa pessoa.',
  'Não me sinto à vontade para me abrir com essa pessoa.',
  'Prefiro não mostrar a essa pessoa o que sinto lá no fundo.',
  'Muitas vezes me preocupo se essa pessoa se importa mesmo comigo.',
  'Tenho medo de que essa pessoa me abandone.',
  'Tenho medo de que essa pessoa não se importe comigo tanto quanto eu me importo com ela.',
];

export const ESCALA_ECR = ['Discordo totalmente', '', '', 'Nem concordo nem discordo', '', '', 'Concordo totalmente'];

export type Alvo = 'mae' | 'pai' | 'amor' | 'amigo';

export const ALVOS: { id: Alvo; nome: string; ajuda: string }[] = [
  { id: 'mae', nome: 'Mãe', ajuda: 'Ou quem fez esse papel na sua vida.' },
  { id: 'pai', nome: 'Pai', ajuda: 'Ou quem fez esse papel na sua vida.' },
  { id: 'amor', nome: 'Amor', ajuda: 'Namoro ou casamento atual. Se não tiver, pense no último ou em como você imagina um.' },
  { id: 'amigo', nome: 'Melhor amigo ou amiga', ajuda: 'A pessoa de quem você é mais próximo entre os amigos.' },
];

/** Evitação: itens 1 a 6 (1 a 4 invertidos). Ansiedade: itens 7 a 9. Escala de 1 a 7. */
export function pontuarECR(respostas: number[]): { ansiedade: number; evitacao: number } {
  if (respostas.length !== 9 || respostas.some((r) => !(r >= 1 && r <= 7))) throw new Error('Respostas incompletas');
  const ev = respostas.slice(0, 6).map((r, i) => (i < 4 ? 8 - r : r));
  const an = respostas.slice(6);
  const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  return { ansiedade: media(an), evitacao: media(ev) };
}

/** Compara com o meio da escala (4). */
export function faixaECR(media: number): Faixa {
  if (media < 3.5) return 'baixa';
  if (media > 4.5) return 'alta';
  return 'meio';
}

export function leituraECR(ansiedade: number, evitacao: number): string {
  const an = faixaECR(ansiedade);
  const ev = faixaECR(evitacao);
  const partes: string[] = [];
  partes.push(
    an === 'alta'
      ? 'Você tende a se preocupar com ser deixado de lado ou gostar mais do que a pessoa gosta de você.'
      : an === 'baixa'
        ? 'Você tende a se sentir seguro de que essa pessoa se importa com você.'
        : 'Às vezes você se preocupa com o quanto essa pessoa se importa, às vezes não.',
  );
  partes.push(
    ev === 'alta'
      ? 'Você tende a guardar o que sente e a não contar com ela quando precisa.'
      : ev === 'baixa'
        ? 'Você costuma se abrir e contar com ela.'
        : 'Você se abre com ela em parte.',
  );
  return partes.join(' ');
}

// ---- Guardar ----

export const MODULO_EU = 'me-conhecer';
export const INDICE_IPIP = 0;
export const INDICE_ECR = 1;

export type ResultadoIPIP = { respostas: number[]; medias: Record<Traco, number> };
export type ResultadoECR = { porAlvo: Partial<Record<Alvo, { respostas: number[]; ansiedade: number; evitacao: number }>> };

export function lerResultado<T>(texto: string): T | null {
  try {
    return JSON.parse(texto) as T;
  } catch {
    return null;
  }
}
