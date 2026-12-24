// Avisos no celular para as Relações: planejados aqui, sem nada nativo, para poder testar.
// O texto nunca leva o que você anotou sobre a pessoa: aparece na tela bloqueada.
import { conselhoSilencio } from './caminho';
import { faixaCurta, melhorHoraHoje, type Faixa } from './horarios';
import { lembretesDeHoje } from './lembrar';
import { diasDesde, falouHoje, type Pessoa } from './relacoes';

export type AjustesAvisos = {
  ligado: boolean;
  /** sem o nome da pessoa no aviso */
  discreto: boolean;
  /** quem recebe avisos; vazio = ninguém */
  pessoas: string[];
  /** no máximo quantos avisos por dia, somando todas as pessoas */
  maxDia: number;
};

export const AVISOS_PADRAO: AjustesAvisos = { ligado: false, discreto: true, pessoas: [], maxDia: 2 };

export type TipoAviso = 'data' | 'perguntar' | 'horario';
export type Aviso = { id: number; em: Date; titulo: string; texto: string; pessoaId: string; tipo: TipoAviso };

/** Horário do aviso em cada faixa: no meio da faixa, nunca antes das 9h nem depois das 21h. */
const HORA: Record<Faixa, number | null> = { manha: 10, tarde: 15, noite: 19, fimNoite: 21, madrugada: null };
const HORA_PADRAO = 19;
const PRIORIDADE: Record<TipoAviso, number> = { data: 0, perguntar: 1, horario: 2 };

const mesmoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const primeiro = (n: string) => n.split(/\s+/)[0];

function textoAviso(tipo: TipoAviso, p: Pessoa, discreto: boolean, faixa: Faixa | null) {
  const nome = primeiro(p.nome);
  if (discreto) {
    return {
      titulo: 'Relações',
      texto: tipo === 'data' ? 'Tem uma data importante hoje. Toque para ver.'
        : tipo === 'perguntar' ? 'Tem algo para perguntar a alguém hoje. Toque para ver.'
        : 'Agora é um bom horário para falar com alguém. Toque para ver quem.',
    };
  }
  return {
    titulo: nome,
    texto: tipo === 'data' ? `Hoje tem uma data importante de ${nome}.`
      : tipo === 'perguntar' ? `${nome} contou que algo ia acontecer. Hoje é um bom dia para perguntar como foi.`
      : `Bom horário para falar com ${nome}${faixa ? ` (${faixaCurta(faixa).replace(/ \(.*\)/, '')})` : ''}.`,
  };
}

/** O aviso de uma pessoa num dia, se houver motivo. Um por pessoa por dia, o mais importante. */
function avisoDoDia(p: Pessoa, dia: Date, agora: Date, discreto: boolean): Omit<Aviso, 'id'> | null {
  const hoje = mesmoDia(dia, agora);
  const tipos: TipoAviso[] = [];
  if (p.datas.some((d) => d.dia === `${String(dia.getMonth() + 1).padStart(2, '0')}-${String(dia.getDate()).padStart(2, '0')}`)) tipos.push('data');
  // num dia futuro, só o que vence naquele dia; hoje, também o que ficou atrasado
  if (lembretesDeHoje(p, dia).some((l) => hoje || diasDesde(new Date(l.perguntarEm), dia) === 0)) tipos.push('perguntar');
  const rec = melhorHoraHoje(p, dia);
  const silencio = conselhoSilencio(p, dia);
  if (rec && !p.aguardando && !(hoje && falouHoje(p, agora))) tipos.push('horario');
  if (!tipos.length) return null;
  // dar espaço: só a data vale um aviso
  if (silencio && (silencio.fase === 'espaco' || silencio.fase === 'agora') && !tipos.includes('data')) return null;
  const tipo = tipos.sort((a, b) => PRIORIDADE[a] - PRIORIDADE[b])[0];
  const faixa = rec?.faixa ?? null;
  const hora = (faixa && HORA[faixa]) ?? HORA_PADRAO;
  const em = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), hora, 0, 0, 0);
  return { em, pessoaId: p.id, tipo, ...textoAviso(tipo, p, discreto, faixa) };
}

/** Os avisos dos próximos dias. Só o que ainda vai acontecer, no máximo `maxDia` por dia. */
export function planejarAvisos(pessoas: Pessoa[], a: AjustesAvisos, agora = new Date(), dias = 7): Aviso[] {
  if (!a.ligado || !a.pessoas.length) return [];
  const escolhidas = pessoas.filter((p) => a.pessoas.includes(p.id));
  const out: Aviso[] = [];
  for (let i = 0; i < dias; i++) {
    const dia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i, 12);
    const doDia = escolhidas
      .map((p) => avisoDoDia(p, dia, agora, a.discreto))
      .filter((x): x is Omit<Aviso, 'id'> => !!x && x.em.getTime() > agora.getTime() + 60_000)
      .sort((x, y) => PRIORIDADE[x.tipo] - PRIORIDADE[y.tipo] || x.em.getTime() - y.em.getTime())
      .slice(0, Math.max(1, a.maxDia));
    // no modo discreto, dois avisos iguais na mesma hora viram um só
    const vistos = new Set<string>();
    for (const x of doDia.sort((x, y) => x.em.getTime() - y.em.getTime())) {
      const chave = `${x.em.getTime()}|${x.texto}`;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      out.push({ ...x, id: 1000 + out.length });
    }
  }
  return out;
}

const CHAVE = 'avisos-relacoes';

export function lerAjustesAvisos(): AjustesAvisos {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null');
    return salvo ? { ...AVISOS_PADRAO, ...salvo } : AVISOS_PADRAO;
  } catch {
    return AVISOS_PADRAO;
  }
}

export function guardarAjustesAvisos(a: AjustesAvisos) {
  try { localStorage.setItem(CHAVE, JSON.stringify(a)); } catch { /* sem armazenamento */ }
}
