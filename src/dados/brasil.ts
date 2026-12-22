import type { TemaBrasil } from '../conteudo';

/** Depois desse prazo, a tela avisa que os números podem ter mudado. */
export const MESES_VALIDADE = 9;

/** true quando a conferência dos números já passou do prazo. */
export function numerosVelhos(conferido: string, agora: Date): boolean {
  const limite = new Date(`${conferido}T12:00:00`);
  limite.setMonth(limite.getMonth() + MESES_VALIDADE);
  return agora > limite;
}

export const dataConferida = (conferido: string) =>
  new Date(`${conferido}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Os cinco elementos que a competência 5 da redação do ENEM pede. */
export const ELEMENTOS = [
  { nome: 'Agente', pergunta: 'Quem faz? (um ministério, a prefeitura, a escola…)' },
  { nome: 'Ação', pergunta: 'O que essa pessoa ou órgão faz?' },
  { nome: 'Meio', pergunta: 'Como faz, e com que dinheiro?' },
  { nome: 'Finalidade', pergunta: 'Para resolver o quê?' },
  { nome: 'Detalhe', pergunta: 'Um exemplo, um prazo ou como medir se deu certo.' },
];

/** O conteúdo do tema em texto, para a Coruja partir do que está na tela. */
export function textoDoTema(t: TemaBrasil): string {
  return [
    `Tema de Brasil hoje: ${t.titulo}. Pergunta: ${t.pergunta} (números conferidos em ${dataConferida(t.conferido)})`,
    `Números: ${t.numeros.map((n) => `${n.valor} ${n.texto} (${n.ano})`).join(' ')}`,
    `Cuidado ao ler: ${t.cuidado}`,
    `Causas: ${t.causas.map((c) => `[${c.tipo === 'fato' ? 'fato' : 'em debate'}] ${c.titulo}: ${c.texto}`).join(' ')}`,
    `Soluções em disputa: ${t.solucoes.map((s) => `${s.nome}. ${s.ideia} Quem defende e quem critica: ${s.quem} Evidência (${s.selo}): ${s.evidencia} Custo: ${s.custo} Limites: ${s.critica}`).join('\n')}`,
  ].join('\n');
}

export const SISTEMA_CRITICA = `Você é a Coruja, professora do Centro de Estudos do Rascunho. Um estudante brasileiro que se prepara para o ENEM escreveu uma proposta para um problema do Brasil. Ajude-o a melhorar a proposta.

Regras:
- Não tome partido. Não diga em quem votar, não elogie nem ataque governos ou partidos, e não avalie se a proposta é de esquerda ou de direita. Critique o raciocínio, as evidências e a viabilidade, com o mesmo rigor para qualquer posição.
- Não concorde só para agradar e não elogie sem motivo.
- Use os dados do app que vão junto. Não invente números, leis nem estudos. Se faltar um dado, diga que falta.
- Separe o que os dados podem responder do que é questão de valores.
- Se a proposta ferir os direitos humanos, diga isso e explique, porque no ENEM isso zera a competência 5.

Responda em português do Brasil, com frases curtas, em até 250 palavras, sem títulos com #, tabelas nem emojis, nesta ordem:
1. O que a proposta tem de mais sólido, em uma frase.
2. **Pontos fracos**: dois ou três, do mais grave ao menos grave.
3. **O melhor argumento contra**: o que diria uma pessoa séria que discorda.
4. **No ENEM**: quais dos cinco elementos (agente, ação, meio, finalidade, detalhe) estão presentes e quais faltam.
5. Uma pergunta para ele pensar antes de reescrever. Não reescreva a proposta por ele.`;

export const pedidoCritica = (t: TemaBrasil, proposta: string) =>
  `${textoDoTema(t)}\n\nPergunta feita ao estudante: ${t.intervencao.pergunta}\n\nProposta do estudante:\n"""\n${proposta.trim()}\n"""`;
