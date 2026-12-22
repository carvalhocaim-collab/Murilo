// O personagem: traços (como ele é) e visual (o que ele veste).
// Os valores daqui são um personagem neutro. Os traços de quem usa o app ficam só no aparelho,
// junto com os ajustes, e entram na cópia de segurança.

type Lista = Record<string, string>;

export const PENTEADOS = { solto: 'Solto', tras: 'Para trás', coque: 'Coque', curto: 'Curto', raspado: 'Raspado' } satisfies Lista;
export const TEXTURAS = { liso: 'Liso', ondulado: 'Ondulado', cacheado: 'Cacheado', crespo: 'Crespo' } satisfies Lista;
export const BARBAS = {
  nenhuma: 'Sem barba', bigode: 'Bigode', cavanhaque: 'Cavanhaque', 'bigode-cavanhaque': 'Bigode e cavanhaque', cheia: 'Barba cheia',
} satisfies Lista;
export const TOPOS = { camiseta: 'Camiseta reta', larga: 'Camiseta larga', regata: 'Regata', polo: 'Polo de tricô', moletom: 'Moletom' } satisfies Lista;
export const SOBRES = { nada: 'Nada por cima', camisa: 'Camisa aberta', jaqueta: 'Jaqueta curta', blazer: 'Blazer macio' } satisfies Lista;
export const BAIXOS = { reta: 'Calça reta', larga: 'Calça larga', cargo: 'Calça cargo', alfaiataria: 'Alfaiataria', bermuda: 'Bermuda' } satisfies Lista;
export const SAPATOS = { tenis: 'Tênis', bota: 'Bota', mocassim: 'Mocassim' } satisfies Lista;
export const TECIDOS = { algodao: 'Algodão', jeans: 'Jeans', couro: 'Couro', linho: 'Linho', trico: 'Tricô' } satisfies Lista;
export const METAIS = { prata: 'Prata', dourado: 'Dourado', preto: 'Preto' } satisfies Lista;
export const CORRENTES = { nenhuma: 'Sem corrente', fina: 'Fina', grossa: 'Grossa', pingente: 'Com pingente' } satisfies Lista;
export const OCULOS = { nenhum: 'Sem óculos', redondo: 'Redondo', retangular: 'Retangular', escuro: 'Escuro' } satisfies Lista;
export const EXTRAS = { bone: 'Boné', relogio: 'Relógio', pulseira: 'Pulseira', aneis: 'Anéis' } satisfies Lista;
export const PIERCINGS = {
  lobulo: 'Argola no lóbulo', pino: 'Pino no lóbulo', helix: 'Hélix (alto da orelha)', nostril: 'Narina', septo: 'Septo', sobrancelha: 'Sobrancelha', labio: 'Lábio',
} satisfies Lista;

export type Tracos = {
  pele: string;
  corOlhos: string;
  /** de 0 a 1; 0,5 é o meio */
  rosto: number;
  queixo: number;
  nariz: number;
  labios: number;
  olhos: number;
  sobrancelha: number;
  textura: keyof typeof TEXTURAS;
  penteado: keyof typeof PENTEADOS;
  comprimento: number;
  volume: number;
  corCabelo: string;
  barba: keyof typeof BARBAS;
  barbaForca: number;
  /** centímetros */
  altura: number;
  porte: number;
  musculo: number;
};

export type Visual = {
  topo: keyof typeof TOPOS;
  corTopo: string;
  sobre: keyof typeof SOBRES;
  corSobre: string;
  tecidoSobre: keyof typeof TECIDOS;
  baixo: keyof typeof BAIXOS;
  corBaixo: string;
  tecidoBaixo: keyof typeof TECIDOS;
  sapato: keyof typeof SAPATOS;
  corSapato: string;
  metal: keyof typeof METAIS;
  corrente: keyof typeof CORRENTES;
  oculos: keyof typeof OCULOS;
  extras: (keyof typeof EXTRAS)[];
  piercings: (keyof typeof PIERCINGS)[];
};

export type Personagem = { versao: 1; tracos: Tracos; visual: Visual };

export const TRACOS_NEUTROS: Tracos = {
  pele: '#b98a68', corOlhos: '#4a3222', rosto: 0.5, queixo: 0.5, nariz: 0.5, labios: 0.5, olhos: 0.5, sobrancelha: 0.5,
  textura: 'ondulado', penteado: 'curto', comprimento: 0.5, volume: 0.5, corCabelo: '#2a1c14',
  barba: 'nenhuma', barbaForca: 0.5, altura: 172, porte: 0.5, musculo: 0.4,
};

export const VISUAL_NEUTRO: Visual = {
  topo: 'camiseta', corTopo: '#e9e4da', sobre: 'nada', corSobre: '#3b4a63', tecidoSobre: 'jeans',
  baixo: 'reta', corBaixo: '#34435c', tecidoBaixo: 'jeans', sapato: 'tenis', corSapato: '#f1eee8',
  metal: 'prata', corrente: 'nenhuma', oculos: 'nenhum', extras: [], piercings: [],
};

export const PERSONAGEM_NEUTRO: Personagem = { versao: 1, tracos: TRACOS_NEUTROS, visual: VISUAL_NEUTRO };

const COR = /^#[0-9a-f]{6}$/i;
const cor = (v: unknown, padrao: string) => (typeof v === 'string' && COR.test(v) ? v : padrao);
const num = (v: unknown, padrao: number, a = 0, b = 1) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : padrao);
const um = <T extends string>(v: unknown, lista: Record<T, string>, padrao: T): T => (typeof v === 'string' && Object.hasOwn(lista, v) ? (v as T) : padrao);
const varios = <T extends string>(v: unknown, lista: Record<T, string>): T[] =>
  Array.isArray(v) ? (Object.keys(lista) as T[]).filter((k) => v.includes(k)) : [];

/** Aceita qualquer coisa e devolve um personagem válido: o que faltar ou vier estranho fica no neutro. */
export function normalizar(d: unknown): Personagem {
  const o = (d && typeof d === 'object' ? d : {}) as { tracos?: Partial<Tracos>; visual?: Partial<Visual> };
  const t = o.tracos ?? {}, v = o.visual ?? {}, T = TRACOS_NEUTROS, V = VISUAL_NEUTRO;
  return {
    versao: 1,
    tracos: {
      pele: cor(t.pele, T.pele), corOlhos: cor(t.corOlhos, T.corOlhos), corCabelo: cor(t.corCabelo, T.corCabelo),
      rosto: num(t.rosto, T.rosto), queixo: num(t.queixo, T.queixo), nariz: num(t.nariz, T.nariz), labios: num(t.labios, T.labios),
      olhos: num(t.olhos, T.olhos), sobrancelha: num(t.sobrancelha, T.sobrancelha),
      textura: um(t.textura, TEXTURAS, T.textura), penteado: um(t.penteado, PENTEADOS, T.penteado),
      comprimento: num(t.comprimento, T.comprimento), volume: num(t.volume, T.volume),
      barba: um(t.barba, BARBAS, T.barba), barbaForca: num(t.barbaForca, T.barbaForca),
      altura: num(t.altura, T.altura, 140, 215), porte: num(t.porte, T.porte), musculo: num(t.musculo, T.musculo),
    },
    visual: {
      topo: um(v.topo, TOPOS, V.topo), corTopo: cor(v.corTopo, V.corTopo),
      sobre: um(v.sobre, SOBRES, V.sobre), corSobre: cor(v.corSobre, V.corSobre), tecidoSobre: um(v.tecidoSobre, TECIDOS, V.tecidoSobre),
      baixo: um(v.baixo, BAIXOS, V.baixo), corBaixo: cor(v.corBaixo, V.corBaixo), tecidoBaixo: um(v.tecidoBaixo, TECIDOS, V.tecidoBaixo),
      sapato: um(v.sapato, SAPATOS, V.sapato), corSapato: cor(v.corSapato, V.corSapato),
      metal: um(v.metal, METAIS, V.metal), corrente: um(v.corrente, CORRENTES, V.corrente), oculos: um(v.oculos, OCULOS, V.oculos),
      extras: varios(v.extras, EXTRAS), piercings: varios(v.piercings, PIERCINGS),
    },
  };
}

/** Lê o arquivo de um personagem; reclama se não for um. */
export function lerPersonagem(texto: string): Personagem {
  let d: unknown;
  try { d = JSON.parse(texto); } catch { throw new Error('Não consegui ler este arquivo.'); }
  const o = d as { tipo?: string; tracos?: unknown } | null;
  if (o?.tipo !== 'personagem-rascunho' || !o.tracos) throw new Error('Este arquivo não é um personagem do app.');
  return normalizar(d);
}

export const escreverPersonagem = (p: Personagem) => JSON.stringify({ tipo: 'personagem-rascunho', ...p }, null, 1);
