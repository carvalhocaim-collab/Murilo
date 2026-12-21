import { COMPETENCIAS, type Proposta } from '../conteudo/redacao';

/** A correção que a Coruja devolve, já lida e conferida. */
export type Correcao = {
  competencias: { n: number; nota: number; porque: string; melhorar: string }[];
  total: number;
  pontosFortes: string[];
  prioridade: string;
  reescrita?: { antes: string; depois: string };
  zero?: string | null;
};

export const NOTAS_VALIDAS = [0, 40, 80, 120, 160, 200];

export const SISTEMA_CORRETORA = `Você é a Coruja, professora do Centro de Estudos do Rascunho, agora como corretora de redação do ENEM. Corrija com o mesmo rigor de uma banca do ENEM, seguindo a Cartilha do Participante do INEP. Seja honesta: não aumente nota para agradar, e não seja cruel. O estudante está aprendendo e quer evoluir.

As 5 competências, cada uma com nota 0, 40, 80, 120, 160 ou 200:
${COMPETENCIAS.map((c) => `${c.n}. ${c.nome}: ${c.oQueAvalia}`).join('\n')}

Verifique antes se há motivo de nota zero (fuga total ao tema, tipo textual diferente do dissertativo-argumentativo, até 7 linhas, cópia dos textos motivadores, parte desconectada de propósito).

Responda SOMENTE com um objeto JSON válido, sem texto antes ou depois, sem cercas de código, neste formato:
{"zero": null ou "motivo", "competencias": [{"n": 1, "nota": 120, "porque": "por que essa nota, citando trechos curtos do texto", "melhorar": "o que fazer para subir um nível, de forma concreta"}, ... as 5 ...], "total": soma, "pontosFortes": ["até 3 coisas boas"], "prioridade": "a única coisa que mais faria a nota subir na próxima redação", "reescrita": {"antes": "um trecho curto do texto", "depois": "o mesmo trecho reescrito melhor"}}

Escreva em português do Brasil, com frases curtas e claras.`;

export function pedidoCorrecao(p: Proposta, texto: string) {
  return `Tema da proposta: "${p.tema}"\n\nTextos motivadores:\n${p.textos.map((t, i) => `${i + 1}. ${t.texto}`).join('\n')}\n\nRedação do estudante:\n"""\n${texto.trim()}\n"""`;
}

/** Lê o JSON da correção, tolerando texto em volta. Devolve null se não der para confiar. */
export function lerCorrecao(resposta: string): Correcao | null {
  const ini = resposta.indexOf('{');
  const fim = resposta.lastIndexOf('}');
  if (ini < 0 || fim <= ini) return null;
  try {
    const d = JSON.parse(resposta.slice(ini, fim + 1));
    if (!Array.isArray(d.competencias) || d.competencias.length !== 5) return null;
    const competencias = d.competencias.map((c: { n: unknown; nota: unknown; porque: unknown; melhorar: unknown }, i: number) => {
      const nota = Number(c.nota);
      // arredonda para a nota válida mais próxima
      const valida = NOTAS_VALIDAS.reduce((m, v) => (Math.abs(v - nota) < Math.abs(m - nota) ? v : m), 0);
      return { n: Number(c.n) || i + 1, nota: valida, porque: String(c.porque ?? ''), melhorar: String(c.melhorar ?? '') };
    });
    const zero = d.zero ? String(d.zero) : null;
    const total = zero ? 0 : competencias.reduce((s: number, c: { nota: number }) => s + c.nota, 0);
    return {
      competencias,
      total,
      zero,
      pontosFortes: Array.isArray(d.pontosFortes) ? d.pontosFortes.map(String).slice(0, 3) : [],
      prioridade: String(d.prioridade ?? ''),
      reescrita: d.reescrita?.antes && d.reescrita?.depois ? { antes: String(d.reescrita.antes), depois: String(d.reescrita.depois) } : undefined,
    };
  } catch {
    return null;
  }
}

/** Uma redação guardada: o texto e, se houver, a correção. */
export type RedacaoGuardada = { proposta: string; texto: string; correcao?: Correcao; autoavaliacao?: number[] };

export function lerRedacao(texto: string): RedacaoGuardada | null {
  try {
    const d = JSON.parse(texto);
    return d && typeof d.proposta === 'string' && typeof d.texto === 'string' ? d : null;
  } catch {
    return null;
  }
}
