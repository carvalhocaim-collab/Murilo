import { cargoPorId, direitos, temaDireitoPorId, type LeiExplicada, type TemaDireito } from '../conteudo';
import { dataConferida } from './brasil';
import type { Escrita } from './db';
import { contextoPartidos } from './partidos';

const PREFIXO = 'direito:';
/** Onde ficam o marcador "guardado" e a anotação de uma lei. */
export const lugarDaLei = (tema: string, lei: string) => `${PREFIXO}${tema}/${lei}`;

const SIM = 'guardado';
const NAO = 'retirado';
export const marcador = (guardar: boolean) => (guardar ? SIM : NAO);

/** As leis que o estudante guardou, da mais recente para a mais antiga. Vale a última decisão de cada uma. */
export function leisGuardadas(escritas: Escrita[]): { tema: TemaDireito; lei: LeiExplicada }[] {
  const ultima = new Map<string, Escrita>();
  for (const e of escritas) {
    if (e.tipo !== 'decisao' || !e.modulo.startsWith(PREFIXO)) continue;
    const antes = ultima.get(e.modulo);
    if (!antes || e.em >= antes.em) ultima.set(e.modulo, e);
  }
  return [...ultima.values()]
    .filter((e) => e.texto === SIM)
    .sort((a, b) => b.em.getTime() - a.em.getTime())
    .flatMap((e) => {
      const [t, l] = e.modulo.slice(PREFIXO.length).split('/');
      const tema = temaDireitoPorId.get(t);
      const lei = tema?.leis.find((x) => x.id === l);
      return tema && lei ? [{ tema, lei }] : [];
    });
}

/** As páginas que explicam o governo e a Justiça. Ficam na matéria Política. */
export const PAGINAS_POLITICA = [
  { rota: '#/politica/partidos', titulo: 'Os partidos', resumo: 'O que defendem, como votaram, quanto recebem e por que o país se dividiu.' },
  { rota: '#/politica/conferir', titulo: 'Conferir antes de torcer', resumo: 'Frases dos dois lados com a prova, conversar com quem discorda e o que faria você mudar de ideia.' },
  { rota: '#/politica/poderes', titulo: 'Quem faz o quê', resumo: 'Presidente, ministros, senadores, governadores, prefeitos.' },
  { rota: '#/politica/judiciario', titulo: 'Como a Justiça funciona', resumo: 'Juiz, promotor, defensor, tribunais e o caminho de um processo.' },
  { rota: '#/politica/leis', titulo: 'Como uma lei funciona', resumo: 'Como ela nasce, quem pode mudar e como ler um artigo.' },
];

const textoDaLei = (l: LeiExplicada) =>
  [
    `${l.nome} (${l.norma})${l.nova ? `. ${l.nova}` : ''}`,
    `O que diz: ${l.diz}`,
    `Por que existe: ${l.porque}`,
    `Exemplos: ${l.exemplos.map((e) => `${e.caso} ${e.vale}`).join(' ')}`,
    `Limites: ${l.limites}`,
    `Como usar: ${l.usar.join(' ')}`,
  ].join('\n');

const REGRAS = `Regras para falar de leis: use o conteúdo do app que vai junto. Não invente artigo, número de lei, prazo nem decisão; se não tiver certeza, diga e mande conferir no site do Planalto. Leis mudam, e o conteúdo pode estar desatualizado. Explique para que a pessoa cumpra a lei e se proteja; não ajude a escapar de punição nem a cometer crime. Você explica, mas não é advogada: em um caso real, oriente a procurar a Defensoria Pública, e em perigo o 190. Não tome partido nem diga em quem votar.`;

/** Contexto da Coruja. O id é "tema", "tema.lei", "poderes", "poderes.cargo", "leis", "judiciario", "partidos" ou "partidos.sigla". */
export function contextoDireito(id: string): { titulo: string; texto: string } | null {
  const [parte, item] = id.split('.');
  if (parte === 'poderes') {
    const cargos = item ? [cargoPorId.get(item)].filter((c) => !!c) : direitos.poderes.cargos;
    if (!cargos.length) return null;
    const texto = cargos.map((c) => `${c.nome} (${c.nivel}, ${c.poder}). Como chega: ${c.chega} Tempo: ${c.tempo} Faz: ${c.faz.join('; ')}. Não faz: ${c.naoFaz} ${c.recente ?? ''} ${c.debate ?? ''}`).join('\n');
    return { titulo: item ? cargos[0].nome : 'Quem faz o quê na política', texto: `Quem faz o quê no Estado brasileiro.\n${texto}\n${REGRAS}` };
  }
  if (parte === 'leis') {
    const c = direitos.comoFunciona;
    const texto = [...c.piramide, ...c.regras, ...c.ler].map((x) => `${x.nome}: ${x.texto}`).join('\n');
    return { titulo: 'Como uma lei funciona', texto: `Como uma lei funciona no Brasil.\n${texto}\nCaminho: ${c.caminho.map((x) => `${x.passo}. ${x.texto} ${x.exemplo}`).join(' ')}\n${REGRAS}` };
  }
  if (parte === 'partidos') return contextoPartidos(item);
  if (parte === 'judiciario') {
    const j = direitos.judiciario;
    const texto = [...j.tipos, ...j.ramos, ...j.degraus, ...j.quem, ...j.palavras].map((x) => `${x.nome}: ${x.texto}`).join('\n');
    return { titulo: 'Como a Justiça funciona', texto: `Como a Justiça funciona no Brasil.\n${texto}\nCaminho de um caso criminal: ${j.caminho.map((x) => `${x.passo}. ${x.texto} ${x.exemplo}`).join(' ')}\n${REGRAS}` };
  }
  const t = temaDireitoPorId.get(parte);
  if (!t) return null;
  const leis = item ? t.leis.filter((l) => l.id === item) : t.leis;
  if (!leis.length) return null;
  return {
    titulo: item ? leis[0].nome : t.titulo,
    texto: `${t.tipo === 'dever' ? 'O que a lei proíbe ou obriga no Brasil' : 'Direitos do cidadão no Brasil'}: ${t.titulo} (leis conferidas em ${dataConferida(t.conferido)}).\n${leis.map(textoDaLei).join('\n\n')}\n${REGRAS}`,
  };
}
