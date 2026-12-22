// A matemática de todo dia: qual degrau vem hoje e se é aula explicada, treino ou questões do ENEM.
import { AREAS_CAP, mapaDaArea, type AreaCap, type Habilidade, type SessaoDatada } from './capacidades';

export const AREAS_MATEMATICA = AREAS_CAP.filter((a) => a.materia === 'matematica');

/** Respostas certas entre as cinco do fim da aula para seguir em frente sem repetir a aula. */
export const TREINO_DA_AULA = 5;

export type MatematicaDoDia = {
  tipo: 'aula' | 'treino' | 'enem';
  area?: AreaCap;
  habilidade?: Habilidade;
  feito: boolean;
  href: string;
};

const mesmoDia = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const hrefDa = (area: AreaCap, h: Habilidade, aula: boolean) => `#/capacidades/${area.id}/${h.id}${aula ? '/aula' : ''}`;

/**
 * O degrau de hoje é o primeiro que ainda não está firme, do básico ao ENEM. Na primeira vez vem a aula
 * explicada; depois, treino. Quem teve aula e treino e ainda acerta menos da metade refaz a aula.
 * O que já foi feito hoje continua aparecendo como feito, em vez de pular para o próximo degrau.
 */
export function matematicaDoDia(porArea: { area: AreaCap; sessoes: SessaoDatada[] }[], agora: Date, fezEnemHoje = false): MatematicaDoDia {
  const deHoje = porArea
    .flatMap(({ area, sessoes }) => sessoes.map((s) => ({ area, s })))
    .filter(({ s }) => s.habilidade && s.modo === 'treino' && mesmoDia(s.em, agora))
    .sort((a, b) => b.s.em.getTime() - a.s.em.getTime())[0];
  if (deHoje) {
    const h = deHoje.area.habilidades.find((x) => x.id === deHoje.s.habilidade);
    if (h) return { tipo: deHoje.s.aula ? 'aula' : 'treino', area: deHoje.area, habilidade: h, feito: true, href: hrefDa(deHoje.area, h, false) };
  }
  for (const { area, sessoes } of porArea) {
    const mapa = mapaDaArea(area, sessoes);
    const i = mapa.findIndex((e) => e.situacao !== 'firme');
    if (i < 0) continue;
    const h = area.habilidades[i];
    const delas = sessoes.filter((s) => s.habilidade === h.id).sort((a, b) => a.em.getTime() - b.em.getTime());
    const nuncaTeveAula = !delas.some((s) => s.aula);
    const travou = mapa[i].situacao === 'comecando' && !delas.at(-1)?.aula;
    const aula = nuncaTeveAula || travou;
    return { tipo: aula ? 'aula' : 'treino', area, habilidade: h, feito: false, href: hrefDa(area, h, aula) };
  }
  return { tipo: 'enem', feito: fezEnemHoje, href: '#/enem/simulado/area/matematica' };
}

export const ROTULO_MATEMATICA: Record<MatematicaDoDia['tipo'], string> = {
  aula: 'Aula explicada, passo a passo, e 5 questões',
  treino: 'Treino do degrau, 8 questões com correção',
  enem: 'Todos os degraus firmes: questões do ENEM',
};
