import { dadosDosPartidos, partidoPorId, type Partido, type SituacaoCaso, type VotacaoPartidos } from '../conteudo';
import { dataConferida } from './brasil';

/** Em que pé está cada caso, e o que isso quer (e não quer) dizer. */
export const SITUACOES: Record<SituacaoCaso, { rotulo: string; texto: string }> = {
  condenacao: { rotulo: 'Condenação', texto: 'A Justiça julgou e condenou.' },
  denuncia: { rotulo: 'Denúncia ou réu', texto: 'Há acusação formal, mas ainda não houve julgamento.' },
  investigacao: { rotulo: 'Investigação', texto: 'A suspeita está sendo apurada. Não é prova de culpa.' },
  recurso: { rotulo: 'Sem desfecho', texto: 'O processo mudou de lugar ou ainda cabe recurso.' },
  absolvicao: { rotulo: 'Absolvição', texto: 'A Justiça julgou e absolveu.' },
  anulada: { rotulo: 'Condenação anulada', texto: 'O processo tinha um defeito. A pessoa volta a ser presumida inocente.' },
  arquivada: { rotulo: 'Arquivado', texto: 'O caso acabou sem processo ou a denúncia foi recusada.' },
  prescrita: { rotulo: 'Pena prescrita', texto: 'Houve condenação, mas passou o prazo para punir.' },
  punicao: { rotulo: 'Punição', texto: 'Multa ou suspensão, sem pena de prisão.' },
  acordo: { rotulo: 'Acordo', texto: 'A pessoa aceitou condições, e o processo não seguiu.' },
};

export type Resposta = 'sim' | 'nao';
export type Respostas = Record<string, Resposta>;

/** O lado da maioria do partido numa votação; null se empatou ou se ninguém dele votou. */
export function ladoDoPartido(v: VotacaoPartidos, partido: string): Resposta | null {
  const [sim, nao] = v.votos[partido] ?? [0, 0];
  return sim === nao ? null : sim > nao ? 'sim' : 'nao';
}

/** Em quantas propostas a pessoa e a maioria de cada partido ficaram do mesmo lado. A ordem é a do tamanho da bancada, não a da coincidência. */
export function coincidencias(respostas: Respostas): { partido: Partido; iguais: number; total: number }[] {
  return dadosDosPartidos.partidos.map((partido) => {
    let iguais = 0;
    let total = 0;
    for (const v of dadosDosPartidos.votacoes) {
      const lado = ladoDoPartido(v, partido.id);
      if (!respostas[v.id] || !lado) continue;
      total++;
      if (lado === respostas[v.id]) iguais++;
    }
    return { partido, iguais, total };
  });
}

/** 81.66 → "81,7" */
export const umaCasa = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 81.66 → "R$ 81,7 milhões"; 0.019 → "R$ 19 mil". */
export const milhoes = (n: number) => (n < 1 ? `R$ ${Math.round(n * 1000)} mil` : `R$ ${umaCasa(n)} ${n < 1.95 ? 'milhão' : 'milhões'}`);

/** O que pessoas doaram em 2026 ao partido e aos candidatos dele, em milhões. */
export const totalDoado = (id: string) => {
  const { partido, candidatos } = dadosDosPartidos.doacoes.porPartido[id];
  return partido + candidatos;
};

const REGRAS = `Regras para falar de partidos: use o conteúdo do app que vai junto, e diga a data dele. Não diga em quem votar, nem qual partido é bom, ruim, melhor ou pior, mesmo se a pessoa insistir: explique que o julgamento é dela e ajude com perguntas e critérios. Use a mesma régua para todos: se citar um caso de um partido, lembre que há casos em outros. Separe investigação, denúncia, condenação, anulação e absolvição. Não invente voto, número, frase nem processo; se não souber, diga. Não zombe de eleitores de nenhum lado.`;

const textoDoPartido = (p: Partido) =>
  [
    `${p.sigla} (${p.nome}, número ${p.numero}), registro em ${p.registro}. ${p.deputados} deputados eleitos em 2026 e ${p.senadores} senadores em 2027. Fundo Eleitoral de 2026: ${milhoes(p.fundo)}.${p.federacao ? ` Federação: ${p.federacao}.` : ''}`,
    `Origem: ${p.origem.texto}`,
    `O que diz: ${p.diz.texto}`,
    `Eleição de 2026: ${p.em2026}`,
    ...([['Câmara', dadosDosPartidos.votacoes], ['Senado', dadosDosPartidos.votacoesSenado]] as const).map(([casa, lista]) => `Votações, ${casa} (sim a não): ${lista.filter((v) => v.votos[p.id]).map((v) => `${v.nome} ${v.votos[p.id].join(' a ')}`).join('; ') || 'nenhuma'}.`),
    `Doações de pessoas em 2026, ao partido e aos candidatos: ${milhoes(totalDoado(p.id))}.`,
    p.casos.length ? `Casos: ${p.casos.map((c) => `[${SITUACOES[c.status].rotulo}] ${c.titulo}: ${c.texto}`).join(' ')}` : 'Casos: nenhum encontrado no critério do app, o que não prova que não existam.',
    `Para cobrar: ${p.cobrar.texto}`,
    p.agora ? `Agora: ${p.agora.texto}` : '',
  ].filter(Boolean).join('\n');

/** Contexto da Coruja: a área toda ou um partido. */
export function contextoPartidos(id?: string): { titulo: string; texto: string } | null {
  const d = dadosDosPartidos;
  const data = `(conferido em ${dataConferida(d.conferido)})`;
  if (id) {
    const p = partidoPorId.get(id);
    return p ? { titulo: `Partido: ${p.sigla}`, texto: `Um partido brasileiro ${data}.\n${textoDoPartido(p)}\n${REGRAS}` } : null;
  }
  return {
    titulo: 'Os partidos',
    texto: [
      `Os partidos do Brasil ${data}.`,
      ...d.partidos.map((p) => `${p.sigla}: ${p.deputados} deputados. ${p.diz.texto}`),
      `Votações: ${d.votacoes.map((v) => `${v.nome} (${v.data}), ${v.total.join(' a ')}. ${v.oque} A favor: ${v.sim} Contra: ${v.nao}`).join('\n')}`,
      `Votações no Senado: ${d.votacoesSenado.map((v) => `${v.nome} (${v.data}), ${v.total.join(' a ')}.`).join(' ')}`,
      `Regras: ${[...d.comoFunciona, ...d.dinheiro].map((x) => `${x.nome}: ${x.texto}`).join('\n')}`,
      `Polarização: ${[...d.polarizacao.ideia.texto, ...d.polarizacao.leituras.map((x) => `${x.nome}. ${x.texto} Limite: ${x.limite}`), ...d.polarizacao.historia.map((x) => `${x.titulo}. ${x.texto} Parecido: ${x.parecido} Diferente: ${x.diferente}`)].join('\n')}`,
      REGRAS,
    ].join('\n'),
  };
}
