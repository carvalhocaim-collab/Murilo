// O passo de inglês da sessão de hoje: uma lição curta ou um texto, sempre um só.
import type { Escrita } from '../db';
import type { Estados } from '../srs';
import { LICOES, type Licao } from './curso';
import { TEXTOS, type IdLingua, type Texto } from './conteudo';
import { INDICE_LEITURA, feitoHoje, registros, resultadosExercicios } from './professor';

/** Depois de cada lição vêm dois textos: ver a regra uma vez e reencontrá-la lendo. */
const TEXTOS_POR_LICAO = 2;

const ORDEM_NIVEL: Record<Texto['nivel'], number> = { Zero: 0, Iniciante: 1, 'Básico': 2 };

/** Os textos de uma língua, do mais fácil ao mais difícil. */
export const textosDe = (l: IdLingua): Texto[] =>
  TEXTOS.filter((t) => t.lingua === l).sort((a, b) => ORDEM_NIVEL[a.nivel] - ORDEM_NIVEL[b.nivel]);

/** 1 = entendi pouco, 2 = mais ou menos, 3 = quase tudo */
export type Entendi = 1 | 2 | 3;
export type LeituraFeita = { lingua: IdLingua; texto: string; entendi: Entendi };

export const leituras = (escritas: Escrita[], l: IdLingua) =>
  registros<LeituraFeita>(escritas, INDICE_LEITURA, (x) => typeof x.texto === 'string').filter((x) => x.lingua === l);

const cartoesDaLicao = (x: Licao, estados: Estados) => x.treino.map((_, i) => estados.get(`l.${x.lingua}.g-${x.id}-${i + 1}`));

/** A lição trabalhada hoje: exercícios feitos ou frases dela vistas pela primeira vez. */
export function licaoDeHoje(l: IdLingua, estados: Estados, escritas: Escrita[], agora: Date): Licao | undefined {
  const licoes = LICOES.filter((x) => x.lingua === l);
  const exercicios = resultadosExercicios(escritas, l);
  return licoes.find((x) => exercicios.some((r) => r.licao === x.id && feitoHoje([r.em], agora)))
    ?? licoes.find((x) => feitoHoje(cartoesDaLicao(x, estados).flatMap((e) => (e ? [e.introduzidoEm] : [])), agora));
}

export type InglesDoDia = { tipo: 'licao' | 'texto' | 'conversa'; titulo: string; detalhe: string; href: string; feito: boolean };

const passoLicao = (x: Licao, feito: boolean): InglesDoDia => ({
  tipo: 'licao', titulo: `Inglês: ${x.titulo}`, detalhe: 'Lição curta, com exercícios', href: `#/linguas/en/gramatica/${x.id}`, feito,
});
const passoTexto = (t: Texto, feito: boolean): InglesDoDia => ({
  tipo: 'texto', titulo: `Inglês: ${t.titulo}`, detalhe: 'Texto curto, com tradução e perguntas', href: `#/linguas/en/leitura/${t.id}`, feito,
});

/**
 * O que já foi feito hoje continua aparecendo como feito, em vez de pular para o próximo.
 * A escolha depende do que você já fez, e não da data: faltar um dia não faz perder nada.
 */
export function inglesDoDia(estados: Estados, escritas: Escrita[], agora: Date): InglesDoDia {
  const textos = textosDe('en');
  const lidas = leituras(escritas, 'en');
  const lidaHoje = lidas.filter((r) => feitoHoje([r.em], agora)).at(-1);
  const textoHoje = lidaHoje && textos.find((t) => t.id === lidaHoje.texto);
  if (textoHoje) return passoTexto(textoHoje, true);
  const licaoHoje = licaoDeHoje('en', estados, escritas, agora);
  if (licaoHoje) return passoLicao(licaoHoje, true);

  // Conta a lição feita pelos exercícios ou pelas frases: qualquer um dos dois caminhos vale.
  const comExercicio = new Set(resultadosExercicios(escritas, 'en').map((r) => r.licao));
  const feita = (x: Licao) => comExercicio.has(x.id) || (x.treino.length > 0 && cartoesDaLicao(x, estados).every(Boolean));
  const licoes = LICOES.filter((x) => x.lingua === 'en');
  const jaLidos = new Set(lidas.map((r) => r.texto));
  const licao = licoes.find((x) => !feita(x));
  const texto = textos.find((t) => !jaLidos.has(t.id));
  const vezDoTexto = textos.filter((t) => jaLidos.has(t.id)).length < licoes.filter(feita).length * TEXTOS_POR_LICAO;
  if (texto && (vezDoTexto || !licao)) return passoTexto(texto, false);
  if (licao) return passoLicao(licao, false);
  return { tipo: 'conversa', titulo: 'Inglês: escrever no diário', detalhe: 'Lições e textos completos: agora é usar a língua', href: '#/linguas/en/diario', feito: false };
}
