// Ensaiar conversa: a IA faz um personagem inventado, com o jeito que você escolhe.
// Nunca imita uma pessoa real. No fim, dá um retorno com base nas lições da trilha.

import { limparPrivado, type Mensagem } from './ia';
import { licaoRelPorId } from './trilhaRelacoes';

export const MODULO_ENSAIO = 'relacoes-ensaio';

export type Jeito = { id: string; nome: string; descricao: string; comportamento: string };

export const JEITOS: Jeito[] = [
  { id: 'timido', nome: 'Tímido', descricao: 'Fala pouco e demora a se soltar.', comportamento: 'É introvertido e tímido: responde curto no começo, se solta só se a outra pessoa mostrar interesse de verdade e fizer perguntas abertas. Fica desconfortável com pressão ou com muitas perguntas seguidas.' },
  { id: 'ansioso', nome: 'Ansioso', descricao: 'Se preocupa e imagina o pior.', comportamento: 'Tem a estabilidade emocional baixa: se preocupa muito, interpreta coisas ambíguas como sinal de problema e precisa sentir segurança antes de relaxar. Conselhos rápidos demais o deixam mais tenso; acolhimento o acalma.' },
  { id: 'direto', nome: 'Direto', descricao: 'Franco, discorda sem rodeios.', comportamento: 'É direto e pouco amável no tom: diz o que pensa, discorda com facilidade e não gosta de enrolação. Respeita quem argumenta com calma e reconhece o ponto dele; fica na defensiva se for atacado.' },
  { id: 'falante', nome: 'Falante', descricao: 'Animado, fala muito e muda de assunto.', comportamento: 'É muito extrovertido: fala bastante, muda de assunto, faz piada. Gosta de quem entra na brincadeira, mas valoriza quando alguém faz uma pergunta que vai mais fundo.' },
  { id: 'reservado', nome: 'Reservado', descricao: 'Educado, mas guarda os sentimentos.', comportamento: 'É educado e calmo, mas não mostra o que sente: diz "tá tudo bem" mesmo quando não está. Só se abre se a outra pessoa perceber, perguntar com cuidado e não forçar.' },
];

export type Cena = { id: string; nome: string; situacao: string; papel: string; objetivo: string; licoes: string[] };

export const CENAS: Cena[] = [
  {
    id: 'puxar-assunto', nome: 'Puxar assunto', situacao: 'Alguém novo entrou na sua turma e está sozinho no intervalo.',
    papel: 'Você é um aluno novo na turma, sentado sozinho no intervalo, mexendo no celular.',
    objetivo: 'Começar uma conversa e descobrir algo de que a pessoa gosta.',
    licoes: ['falar-continuar', 'falar-fundo', 'ler-perguntar'],
  },
  {
    id: 'consolar', nome: 'Consolar', situacao: 'Um amigo tirou uma nota ruim numa prova importante e está chateado.',
    papel: 'Você é amigo do usuário e acabou de tirar uma nota ruim numa prova importante. Está chateado e um pouco envergonhado.',
    objetivo: 'Fazer o amigo se sentir ouvido, sem pular direto para conselhos.',
    licoes: ['falar-tres', 'cuidar-lances', 'ler-voz'],
  },
  {
    id: 'discordar', nome: 'Discordar sem brigar', situacao: 'Vocês vão sair no sábado e cada um quer um programa diferente.',
    papel: 'Você é amigo do usuário. Vocês combinaram de sair no sábado e você quer muito ir a um lugar diferente do que ele sugeriu.',
    objetivo: 'Chegar a um acordo sem ninguém sair chateado.',
    licoes: ['falar-discordar', 'consertar-comeco', 'consertar-cavaleiros'],
  },
  {
    id: 'desculpas', nome: 'Pedir desculpas', situacao: 'Você esqueceu o aniversário de um amigo e ele ficou magoado.',
    papel: 'Você é amigo do usuário. Ontem foi seu aniversário e ele esqueceu completamente. Você está magoado, mas ainda gosta dele.',
    objetivo: 'Pedir desculpas de um jeito que conserte, não só que encerre o assunto.',
    licoes: ['consertar-desculpas', 'consertar-reparo', 'consertar-perdao'],
  },
  {
    id: 'convidar', nome: 'Fazer um convite', situacao: 'Você quer chamar um colega para fazer algo juntos pela primeira vez.',
    papel: 'Você é colega do usuário. Vocês se dão bem na escola, mas nunca saíram juntos fora dela.',
    objetivo: 'Fazer um convite concreto, leve e fácil de aceitar.',
    licoes: ['cuidar-tempo', 'cuidar-novidade', 'ler-lacuna'],
  },
  {
    id: 'notar', nome: 'Perceber que algo não vai bem', situacao: 'Um amigo anda mais quieto e respondendo seco há dias.',
    papel: 'Você é amigo do usuário. Há dias está mal por um problema em casa, mas não contou para ninguém e responde seco.',
    objetivo: 'Perguntar com cuidado e deixar a porta aberta, sem forçar.',
    licoes: ['ler-rosto', 'ler-perguntar', 'falar-abrir'],
  },
];

export const NOMES_PERSONAGEM = ['Teo', 'Lia', 'Duda', 'Nino', 'Malu', 'Gabi', 'Juca', 'Iara'];

export const jeitoPorId = new Map(JEITOS.map((j) => [j.id, j]));
export const cenaPorId = new Map(CENAS.map((c) => [c.id, c]));

/** As instruções do personagem. Vão na primeira mensagem, porque a IA não tem memória. */
export function instrucoesPersonagem(j: Jeito, c: Cena, nome: string) {
  return [
    'Vamos fazer um ensaio de conversa num app de estudos sobre relações. O usuário é um jovem brasileiro treinando como conversar melhor.',
    `Você vai fazer o papel de ${nome}, um personagem INVENTADO. Não é nenhuma pessoa real, e você não deve imitar ninguém que exista.`,
    `Situação: ${c.situacao}`,
    `Seu papel: ${c.papel}`,
    `Seu jeito: ${j.comportamento}`,
    [
      'Regras:',
      '- Fale como um jovem brasileiro, em português informal, com frases curtas: 1 a 3 frases por fala, como numa conversa de verdade.',
      '- Fique no personagem. Reaja de forma realista ao que o usuário faz: se ele for atencioso, você se abre aos poucos; se for desatento, apressado ou agressivo, você se fecha.',
      '- Não facilite demais nem dificulte demais. Não dê dicas, não explique a técnica e não comente a conversa enquanto ela acontece.',
      '- Escreva só a fala do personagem, sem narração entre asteriscos e sem o nome na frente.',
      '- Se o usuário escrever algo que mostre risco real para ele (autolesão, violência), saia do personagem e oriente com cuidado a procurar um adulto de confiança ou o CVV (188).',
    ].join('\n'),
  ].join('\n\n');
}

/** Conversa para a IA: as instruções e a primeira fala do personagem, depois o histórico. */
export function montarEnsaio(j: Jeito, c: Cena, nome: string, historico: Mensagem[]): Mensagem[] {
  const abertura = `${instrucoesPersonagem(j, c, nome)}\n\nComece agora com a primeira fala de ${nome} na situação, curta e natural.`;
  const limpo = historico.map((m) => ({ ...m, content: limparPrivado(m.content) }));
  return [{ role: 'user', content: abertura }, ...limpo];
}

/** Pede o retorno sobre o ensaio, com base nas lições ligadas à cena. */
export function pedidoRetorno(j: Jeito, c: Cena, nome: string, historico: Mensagem[]) {
  const licoes = c.licoes.map((id) => licaoRelPorId.get(id)).filter(Boolean)
    .map((l) => `- ${l!.titulo}: ${l!.ideia.join(' ')} (${l!.fonte})`).join('\n');
  const transcricao = historico.map((m) => `${m.role === 'user' ? 'Usuário' : nome}: ${limparPrivado(m.content)}`).join('\n');
  return [
    'Você é um professor gentil de habilidades de conversa num app de estudos. Um jovem brasileiro acabou de ensaiar uma conversa com um personagem inventado.',
    `Situação: ${c.situacao} Objetivo do usuário: ${c.objetivo} Jeito do personagem: ${j.nome.toLowerCase()} (${j.descricao.toLowerCase()})`,
    `Lições que ele estudou e que valem para esta cena:\n${licoes}`,
    `Conversa:\n${transcricao}`,
    [
      'Dê um retorno em português do Brasil, em até 170 palavras, com estes títulos curtos:',
      '"O que funcionou" (1 ou 2 pontos, citando uma frase dele),',
      '"O que tentar" (1 ou 2 pontos, ligados às lições acima, pelo nome da lição),',
      '"Uma frase melhor" (reescreva uma fala dele de um jeito melhor).',
      'Termine com uma nota de 1 a 5 estrelas para o objetivo, no formato "Nota: 4/5". Seja honesto e encorajador. Não cite estudos além dos listados.',
    ].join(' '),
  ].join('\n\n');
}

/** Lê a nota "Nota: 4/5" do retorno. */
export function notaDoRetorno(texto: string): number | null {
  const m = texto.match(/nota:?\s*\**\s*([1-5])\s*\/\s*5/i);
  return m ? Number(m[1]) : null;
}

export type FeitoEnsaio = { cena: string; jeito: string; nota: number | null; falas: number; em: string };
