// Corpo e roupas. Unidade: centímetros; o chão fica em y = 0 e o corpo base tem 175 cm.
import { caixaRedonda, capsula, comp, cortar, cruzar, degrau, elipsoide, limitar, misturar, ondas, unir, type Caixa, type Forma } from './malha';
import type { Tracos, Visual } from './tipos';

export const CABECA = { y: 158.6, z: 0.6, escala: 1.16 };

export type Medidas = ReturnType<typeof medidas>;
export function medidas(t: Pick<Tracos, 'porte' | 'musculo'>) {
  const p = (t.porte - 0.5) * 2, m = t.musculo;
  const ombro = 17.6 + m * 2.2 + p * 0.8;
  return {
    p, m, ombro,
    peito: { rx: 16.2 + p * 2 + m * 1.6, rz: 10.6 + p * 1.8 + m * 1.2 },
    cintura: { rx: 13.4 + p * 3.4 - m * 0.4, rz: 9.2 + p * 3.2 },
    quadril: { rx: 15.4 + p * 2.2, rz: 10.2 + p * 1.8 },
    braco: { a: 5.0 + m * 1.2 + p * 0.7, b: 3.9 + m * 0.6 + p * 0.5, c: 2.75 + p * 0.25 },
    perna: { a: 8.6 + p * 1.3 + m * 0.5, b: 5.7 + p * 0.6, c: 4.0 + p * 0.35 },
    // ombro, cotovelo e punho; quadril, joelho e tornozelo (lado positivo)
    O: [ombro - 0.2, 134.8, -1.2] as const, C: [ombro + 6.6, 109.5, -2.6] as const, P: [ombro + 8.4, 86, 2.6] as const,
    Q: [8.2 + p * 0.6, 92, 0] as const, J: [9.6 + p * 0.5, 49.5, 1] as const, T: [11, 8, -1.6] as const,
  };
}

const dobras = (x: number, y: number, z: number, f: number) => ondas(x * f, y * f, z * f);

function pecas(k: Medidas) {
  const torso: Forma = (x, y, z) => {
    const a = Math.abs(x);
    let d = elipsoide(x, y - 125, z, k.peito.rx, 15.5, k.peito.rz);
    d = unir(d, elipsoide(x, y - 107, z + 0.3, k.cintura.rx, 14, k.cintura.rz), 6);
    d = unir(d, elipsoide(x, y - 94, z + 0.6, k.quadril.rx, 11, k.quadril.rz), 6);
    d = unir(d, capsula(a, y, z, 3, 138.6, -2, k.O[0] - 1.5, k.O[1] - 0.8, k.O[2], 4.6, 5.0 + k.m * 0.6), 5);
    d = unir(d, elipsoide(a - 7, y - 127.5, z - k.peito.rz + 4.2, 7.4, 5.4, 4.2 + k.m * 1.6), 3);
    return d;
  };
  const braco = (x: number, y: number, z: number, folga: number, folgaPunho = folga) => {
    const a = Math.abs(x), b = k.braco;
    let d = capsula(a, y, z, ...k.O, ...k.C, b.a + folga * 0.4, b.b + misturar(folga, folgaPunho, 0.5));
    d = unir(d, capsula(a, y, z, ...k.C, ...k.P, b.b + misturar(folga, folgaPunho, 0.5), b.c + folgaPunho), 2);
    // bíceps e antebraço; na manga, com a mesma folga do resto
    const f = Math.max(0, folga);
    d = unir(d, elipsoide(a - (k.O[0] + k.C[0]) / 2, y - 124, z - 0.3, 3.2 + k.m + f, 7 + f, 3.6 + k.m * 1.3 + f), 2.5);
    if (folga < 1) d = unir(d, elipsoide(a - k.C[0] - 0.5, y - 103, z + 1.4, 3.7 + k.m * 0.6 + f, 8, 3.7 + f), 2.5);
    return d;
  };
  const perna = (x: number, y: number, z: number, f0: number, f1: number, f2: number) => {
    const a = Math.abs(x), b = k.perna;
    let d = capsula(a, y, z, ...k.Q, ...k.J, b.a + f0, b.b + f1);
    d = unir(d, capsula(a, y, z, ...k.J, ...k.T, b.b + f1, b.c + f2), 3);
    if (f1 < 1) d = unir(d, elipsoide(a - 10.3, y - 34, z + 2.2, 4.9 + k.p * 0.5, 11, 4.9 + k.p * 0.5), 3);
    return d;
  };
  return { torso, braco, perna };
}

/** Posição ao longo do braço: 0 no ombro, 1 no cotovelo, 2 no punho. */
function aoLongoDoBraco(k: Medidas, x: number, y: number, z: number) {
  const a = Math.abs(x);
  const t = (A: readonly number[], B: readonly number[]) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    return ((a - A[0]) * d[0] + (y - A[1]) * d[1] + (z - A[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2);
  };
  const s = t(k.O, k.C);
  return s < 1 ? s : 1 + Math.max(0, t(k.C, k.P));
}

export function corpo(k: Medidas): Forma {
  const { torso, braco, perna } = pecas(k);
  return (x, y, z) => {
    let d = unir(torso(x, y, z), capsula(x, y, z, 0, 136, -3, 0, 150, -2.4, 6.4, 5.7), 4);
    d = unir(d, braco(x, y, z, 0), 2.6);
    d = unir(d, perna(x, y, z, 0, 0, 0), 3);
    return Math.max(d, 7 - y);
  };
}

/** Mão no sistema do punho: y desce para os dedos, x aponta para fora, z para a frente. */
export const mao: Forma = (x, y, z) => {
  let d = caixaRedonda(x + 0.2, y + 4.6, z - 0.2, 1.35, 4.4, 3.7, 1.3);
  d = unir(d, capsula(x, y, z, 0, 2.5, 0, 0, -1, 0.1, 2.6, 2.1), 1.6);
  const dedos = [[2.9, 6.6, 0.86], [1.05, 7.6, 0.9], [-0.8, 7.0, 0.86], [-2.55, 5.5, 0.76]];
  for (const [pz, c, r] of dedos) {
    const z0 = pz + 0.1;
    const dd = Math.min(
      capsula(x, y, z, -0.2, -8.2, z0, -0.75, -8.4 - c * 0.45, z0 * 0.98, r, r * 0.94),
      capsula(x, y, z, -0.75, -8.4 - c * 0.45, z0 * 0.98, -2.5, -8.2 - c, z0 * 0.92, r * 0.94, r * 0.78),
    );
    d = unir(d, dd, 0.35);
  }
  d = unir(d, unir(capsula(x, y, z, -0.4, -2.2, 2.6, -1.3, -5.8, 4.9, 1.45, 1.05), capsula(x, y, z, -1.3, -5.8, 4.9, -1.9, -8.8, 5.2, 1.0, 0.78), 0.3), 0.9);
  return d;
};
export const CAIXA_MAO: Caixa = { min: [-4.8, -17.5, -5.5], max: [3.6, 4.5, 7.5] };

export type Peca = { forma: Forma; caixa: Caixa; passo: number };

const caixaTopo = (k: Medidas, y0: number, folga: number): Caixa => ({ min: [-k.P[0] - 5 - folga, y0, -24], max: [k.P[0] + 5 + folga, 153, 25] });

export function topo(k: Medidas, v: Visual): Peca {
  const { torso, braco } = pecas(k);
  const e = {
    regata: { f: 0.8, barra: 91, manga: 0, larg: 0 },
    camiseta: { f: 1.2, barra: 90, manga: 0.68, larg: 1.9 },
    larga: { f: 2.3, barra: 84.5, manga: 0.9, larg: 3.9 },
    polo: { f: 1.2, barra: 91.5, manga: 0.7, larg: 1.7 },
    moletom: { f: 2.6, barra: 88, manga: 1.93, larg: 2.8 },
  }[v.topo];
  // por baixo de outra peça, a manga fica justa para não atravessar a de cima
  if (v.sobre !== 'nada') { e.larg = Math.min(e.larg, 0.7); e.f = Math.min(e.f, 1.4); }
  const longa = e.manga > 1;
  const saia = k.Q[0] + k.perna.a + 1.4;
  const coluna = (x: number, y: number, z: number, m: number) => {
    const q0 = degrau(112, 92, y), rx = misturar(k.peito.rx, Math.max(k.peito.rx, saia), q0) + e.f - 0.4 + m + (e.larg - 1.2) * 0.35, rz = Math.max(k.peito.rz, k.cintura.rz) + e.f - 0.2 + m + q0 * 1.4;
    const q = comp(x / rx, z / rz);
    return (q - 1) * Math.min(rx, rz);
  };
  const forma: Forma = (x, y, z) => {
    let d = torso(x, y, z) - e.f - degrau(112, 105, y) * 1.5;
    const vinco = dobras(x, y * 0.55, z, 0.26);
    d = unir(d, cruzar(coluna(x, y, z, 0), y - 129, 9), 7);
    d += vinco * 0.55 * degrau(126, 98, y);
    d = cortar(d, Math.max(coluna(x, y, z, -1.5), y - e.barra - 2.2), 0.4);
    d = Math.max(d, e.barra - y);
    if (v.topo === 'moletom') d = unir(d, Math.max(Math.abs(coluna(x, y, z, -0.8)) - 1.3, Math.abs(y - e.barra - 3) - 3), 0.8);
    if (e.manga && Math.abs(x) > k.ombro - 11) {
      const s = aoLongoDoBraco(k, x, y, z);
      let b = braco(x, y, z, e.larg, longa ? 1.5 : e.larg + 0.4);
      const perto = longa ? Math.exp(-((s - 1) ** 2) * 9) + Math.exp(-((s - 1.8) ** 2) * 22) * 1.3 : degrau(0.1, 0.5, s) * degrau(e.manga, e.manga - 0.25, s) * 0.7;
      b += Math.sin(y * (longa ? 1.05 : 0.6) + x * 0.5 + 2 * dobras(x, y, z, 0.2)) * 0.42 * perto;
      b = cortar(b, Math.max(braco(x, y, z, e.larg - 1.7, longa ? 0 : e.larg - 1.5), (e.manga - 0.07 - s) * 25), 0.3);
      b = Math.max(b, (s - e.manga) * 25);
      d = unir(d, b, 2.6);
    } else if (!e.manga) {
      // cavas da regata
      d = cortar(d, elipsoide(Math.abs(x) - k.O[0] - 3.4, y - 134, z + 0.5, 7.4, 13, 10), 0.6);
    }
    // gola
    const funda = v.topo === 'regata' ? 15 : v.topo === 'polo' ? 5.5 : 6;
    const boca = elipsoide(x, y - 145, z - 0.8, v.topo === 'regata' ? 9.6 : 7.1, funda + 1.2, v.topo === 'regata' ? 10.5 : 8.6);
    const antes = d;
    d = cortar(d, boca, 0.5);
    if (v.topo !== 'polo') d = Math.min(d, cruzar(antes - 0.4, Math.max(boca - (v.topo === 'regata' ? 1 : 1.9), -boca), 0.6));
    const gola = (inclina: number, raio: number, larg: number, alt: number) => {
      const yy = y - (140.6 - z * inclina), q = comp(x / 7.5, (z + 1) / 7.7);
      return comp((q - 1) * 7.5 * larg, yy * alt) - raio;
    };
    if (v.topo === 'polo') {
      d = cortar(d, Math.max(Math.abs(x) - 0.5, 128 - y, 4 - z, -y + 128), 0.4);
      const aberta = Math.max(0, z) * 0.25;
      d = unir(d, Math.max(gola(0.42, 1.5, 0.95, 0.55), aberta - Math.abs(x)), 0.4);
    }
    if (v.topo === 'moletom') {
      d = unir(d, gola(0.34, 1.5, 0.9, 0.8), 1);
      const cz = z + 11.5;
      d = unir(d, cortar(elipsoide(x, y - 139 + cz * 0.2, cz, 12.5, 8, 6.5), elipsoide(x, y - 147, cz - 0.4, 8, 9, 4), 1), 1.6);
      const bolso = Math.max(Math.abs(x) - 11 + degrau(99, 107, y) * 4.5, Math.abs(y - 101) - 6.5, 4 - z);
      d = Math.min(d, Math.max(d - 0.8, bolso));
    }
    return d;
  };
  return { forma, caixa: caixaTopo(k, longa ? 78 : e.barra - 2, e.larg), passo: 0.68 };
}

export function sobre(k: Medidas, v: Visual): Peca | null {
  if (v.sobre === 'nada') return null;
  const { torso, braco } = pecas(k);
  const dentro = v.topo === 'larga' || v.topo === 'moletom' ? 1.5 : 0;
  const e = {
    camisa: { f: 2.6 + dentro, barra: 82, manga: 0.95, larg: 4.4, frente: 5.2 },
    jaqueta: { f: 3.1 + dentro, barra: 93, manga: 1.98, larg: 3.0, frente: 4.6 },
    blazer: { f: 2.8 + dentro, barra: 76, manga: 1.97, larg: 2.5, frente: 4.4 },
  }[v.sobre];
  if (v.topo === 'larga') e.barra = Math.min(e.barra, 91);
  const longa = e.manga > 1;
  const saia = k.Q[0] + k.perna.a + 2.2;
  const coluna = (x: number, y: number, z: number, m: number) => {
    const q0 = degrau(112, 92, y), rx = misturar(k.peito.rx, Math.max(k.peito.rx, saia), q0) + e.f + 0.5 + m, rz = Math.max(k.peito.rz, k.cintura.rz) + e.f + 0.3 + m + q0 * 1.6;
    return (comp(x / rx, z / rz) - 1) * Math.min(rx, rz);
  };
  const forma: Forma = (x, y, z) => {
    const a = Math.abs(x);
    let d = torso(x, y, z) - e.f - degrau(112, 105, y) * 1.4;
    d = unir(d, cruzar(coluna(x, y, z, degrau(110, 76, y) * 0.8), y - 129, 9), 7);
    d += dobras(x, y * 0.5, z, 0.22) * (v.sobre === 'blazer' ? 0.35 : 0.6) * degrau(130, 100, y);
    d = cortar(d, Math.max(coluna(x, y, z, -1.6), y - Math.max(e.barra + 3, 91)), 0.4);
    d = Math.max(d, e.barra - y);
    if (v.sobre === 'jaqueta') d = unir(d, Math.max(Math.abs(coluna(x, y, z, -0.4)) - 1.1, Math.abs(y - e.barra - 2.6) - 2.6), 0.5);
    if (v.sobre === 'blazer') d = unir(d, elipsoide(a - k.O[0] + 0.5, y - 138.4, z + 1.2, 6, 3.6, 6.5), 2);
    const s = aoLongoDoBraco(k, x, y, z);
    let b = braco(x, y, z, e.larg, longa ? 1.9 : e.larg + 0.6);
    const perto = longa ? Math.exp(-((s - 1) ** 2) * 9) + Math.exp(-((s - 1.75) ** 2) * 30) * 0.7 : degrau(0.1, 0.7, s) * 0.6;
    b += Math.sin(y * 0.95 + x * 0.5 + 2 * dobras(x, y, z, 0.2)) * (v.sobre === 'blazer' ? 0.3 : 0.5) * perto;
    b = cortar(b, Math.max(braco(x, y, z, e.larg - 1.1, longa ? 0.9 : e.larg - 0.6), (e.manga - 0.07 - s) * 25), 0.3);
    if (v.sobre === 'jaqueta') b = unir(b, Math.max(Math.abs(braco(x, y, z, 1.3, 1.3)) - 0.9, (1.82 - s) * 25), 0.4);
    b = Math.max(b, (s - e.manga) * 25);
    d = unir(d, b, 2.6);
    // abertura da frente, mais larga em cima
    const meio = e.frente + degrau(118, 142, y) * 3.4 + (v.sobre === 'blazer' ? degrau(100, 76, y) * 3 : 0);
    d = cortar(d, Math.max(a - meio, 2 - z), 1);
    d = cortar(d, elipsoide(x, y - 146, z - 0.4, 8.0, 7.4, 8.6), 0.6);
    // gola e lapela
    const yy = y - (141.6 - z * 0.42), q = comp(x / 8.7, (z + 1.4) / 8.4);
    const alta = v.sobre === 'jaqueta' ? 0.42 : 0.55;
    d = unir(d, Math.max(comp((q - 1) * 8.4 * 0.95, yy * alta) - 1.25, z < 1 ? -9 : (z - 1) * 0.9 - a + 1.5), 0.5);
    if (v.sobre === 'blazer') {
      const h = degrau(108, 138, y), larg = misturar(0.6, 4.4, h) * (y > 135.5 ? 0.72 : 1);
      const base = torso(x, y, z) - e.f - 0.7;
      d = Math.min(d, cruzar(Math.max(base, -base - 1.4), Math.max(Math.abs(a - meio - larg / 2 + 0.4) - larg / 2, 108 - y, y - 141, 1 - z), 0.6));
      const bolso = Math.max(Math.abs(a - 12.6) - 5.2, Math.abs(y - 93) - 2, 2 - z);
      d = Math.min(d, cruzar(d - 0.5, bolso, 0.6));
    } else {
      const bolso = Math.max(Math.abs(a - 11.6) - 4.4, Math.abs(y - 123) - 5, 2 - z);
      d = Math.min(d, cruzar(d - 0.5, bolso, 0.6));
    }
    return d;
  };
  return { forma, caixa: caixaTopo(k, Math.min(longa ? 78 : 99, e.barra - 2), e.larg + 1), passo: 0.68 };
}

export function baixo(k: Medidas, v: Visual): Peca {
  const { torso, perna } = pecas(k);
  const e = {
    reta: { a: 1.2, b: 2.5, c: 4.2, barra: 4.5 },
    larga: { a: 2.2, b: 4.9, c: 7.2, barra: 2.6 },
    cargo: { a: 2.0, b: 4.3, c: 4.9, barra: 4 },
    alfaiataria: { a: 2.0, b: 3.7, c: 4.4, barra: 4 },
    bermuda: { a: 2.0, b: 4.4, c: 4.4, barra: 50.5 },
  }[v.baixo];
  const curta = v.baixo === 'bermuda';
  const forma: Forma = (x, y, z) => {
    const a = Math.abs(x);
    let d = perna(x, y, z, e.a, e.b, e.c);
    if (!curta) {
      // pano que se junta em cima do sapato, e as dobras do joelho
      const junta = degrau(30, 9, y), joelho = Math.exp(-(((y - 51) / 9) ** 2));
      const jogo = v.baixo === 'alfaiataria' ? 0.35 : 1;
      const onda = Math.sin(y * 0.95 + z * 0.3 + x * 0.22 + 2.4 * dobras(x, y, z, 0.15) + Math.sign(x) * 0.8);
      d += onda * (0.55 + 0.45 * dobras(z, x, y, 0.2)) * (junta * 0.7 + joelho * 0.3) * jogo;
    }
    d += dobras(x, y * 0.45, z, 0.24) * 0.4;
    if (v.baixo === 'alfaiataria') d -= Math.exp(-(((a - 9.6) / 0.5) ** 2)) * 0.55 * degrau(0, 4, z) * degrau(98, 85, y);
    if (v.baixo === 'cargo') {
      const px = a - (k.J[0] + k.perna.b + e.b + 0.3), bolso = caixaRedonda(px + (62 - y) * -0.03, y - 61, z - 0.5, 2.6, 8.2, 7.4, 1.1);
      d = unir(d, bolso, 0.5);
      d = unir(d, caixaRedonda(px + 0.1, y - 67.6, z - 0.5, 3.1, 2.3, 7.8, 0.8), 0.2);
    }
    // separa as pernas e junta com o quadril
    d = cruzar(d, 0.35 - a, 0.7);
    let q = torso(x, y, z) - 1.15;
    q = Math.max(q, 80 - y);
    d = unir(d, q, 3.5);
    d = Math.max(d, y - 103.5);
    d = unir(d, Math.max(torso(x, y, z) - 1.5, Math.abs(y - 101.8) - 1.9), 0.4);
    d = cortar(d, Math.max(perna(x, y, z, e.a - 1.1, e.b - 1.1, e.c - 1.1), y - e.barra - 3), 0.3);
    if (!curta) d = Math.min(d, Math.max(d - 0.3, Math.abs(y - e.barra - 1.2) - 1.2));
    return Math.max(d, e.barra - y);
  };
  return { forma, caixa: { min: [-27, e.barra - 2, -20], max: [27, 106, 20] }, passo: 0.8 };
}

/** Sapato no sistema do tornozelo: x no centro do pé, z para a frente, chão em y = 0. */
export function sapato(tipo: Visual['sapato']): { cima: Peca; sola: Peca } {
  const contorno = (x: number, z: number, folga: number) => {
    const t = limitar((z + 8) / 26, 0, 1);
    const meia = misturar(3.7, 5.0, degrau(0.15, 0.72, t)) + folga;
    const xc = x - 0.5 * Math.sin(t * 3.1);
    return capsula(xc, 0, z, 0, 0, -4.6, 0, 0, 13.2 - 0.6, meia, meia * 0.98);
  };
  const alt = tipo === 'bota' ? 3.6 : tipo === 'tenis' ? 3.7 : 2.1;
  const sola: Forma = (x, y, z) => {
    const bico = degrau(10, 19, z) * 1.1;
    let d = cruzar(contorno(x, z, tipo === 'mocassim' ? 0.2 : 0.55), Math.max(y - alt - (tipo === 'tenis' ? bico * 0.6 : 0), bico * 0.8 - y), 0.7);
    if (tipo !== 'tenis') d = cortar(d, Math.max(y - 1.1, Math.abs(z - 2.2) - 2.6), 0.4);
    if (tipo === 'bota') d += Math.max(0, Math.sin(z * 2.4)) * 0.22 * degrau(1.6, 0.8, y);
    if (tipo === 'tenis') d += 0.12 * Math.exp(-(((y - 2.7) / 0.18) ** 2));
    return d;
  };
  const cano = tipo === 'bota' ? 24 : tipo === 'tenis' ? 10.5 : 8;
  const cima: Forma = (x, y, z) => {
    const t = degrau(16, 0, z);
    const teto = misturar(tipo === 'mocassim' ? 5.6 : 7.4, 12.5, t);
    let d = elipsoide(x - 0.3, y - alt + 1.5, z - 5.4, 5.1, teto - alt + 1, 13);
    d = unir(d, capsula(x, y, z, 0, 4, -2.8, 0, cano + 6, -1.6, 4.9, tipo === 'bota' ? 5.9 : 5), 3.5);
    d = cruzar(d, contorno(x, z, 0.05), 1.2);
    const boca = cano - (tipo === 'bota' ? 0 : z * 0.16);
    d = cruzar(d, y - boca, 0.6);
    d = cortar(d, capsula(x, y, z, 0, 9, -1.8, 0, cano + 6, -1.6, 3.9, 4.6), 0.5);
    if (tipo !== 'mocassim') {
      // língua e cadarço
      const zl = z - 3.4 - (12 - y) * 0.75;
      const lingua = Math.max(Math.abs(x) - 1.9, Math.abs(zl) - 5, alt + 2 - y);
      d = Math.min(d, Math.max(d - 0.35, lingua, y - cano + 0.6));
      const fios = Math.max(Math.abs(x) - 2.5, Math.abs(Math.sin((y - z * 0.6) * (tipo === 'bota' ? 1.5 : 1.7))) * 0.9 - 0.42, z < 2 ? 1 : 0, y - cano + 1, alt + 2.2 - y);
      d = Math.min(d, Math.max(d - 0.75, fios));
      d = Math.min(d, Math.max(d - 0.3, z - (12.5 - Math.abs(x) * 0.25) < 0 ? 0.1 : -0.3));
    } else {
      d = Math.min(d, Math.max(d - 0.4, Math.abs(z - 6.6) - 1.7, -y + alt));
      d = Math.min(d, Math.max(d - 0.35, Math.abs(comp(x, z - 7.4) - 4.1) - 0.3, z < 7 ? 1 : 0));
    }
    return Math.max(d, alt - 1 - y);
  };
  return {
    cima: { forma: cima, caixa: { min: [-6.8, 0.5, -11], max: [7, cano + 3, 20.5] }, passo: 0.38 },
    sola: { forma: sola, caixa: { min: [-7, -0.8, -11], max: [7.4, 6, 20.5] }, passo: 0.38 },
  };
}
