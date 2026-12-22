// Rosto e cabeça. Unidade: centímetros; origem no meio da cabeça, z para a frente.
import * as THREE from 'three';
import { capsula, comp, cortar, degrau, elipsoide, geometria, limitar, malhar, misturar, tubo, unir, type Forma } from './malha';
import type { Tracos } from './tipos';

export const OLHO = { x: 3.15, y: 0.55, z: 6.35, r: 1.55 };
export const ORELHA = { x: 7.35, y: -0.5, z: -1.3 };

/** Números repetíveis: o mesmo personagem sai sempre igual. */
export function sorteio(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Altura da linha do cabelo em cada ângulo (0 = frente, π = nuca). */
export function linhaDoCabelo(ang: number) {
  const g = (Math.abs(ang) * 180) / Math.PI;
  const pontos = [[0, 7.9], [14, 8.1], [30, 8.5], [42, 7.4], [52, 4.6], [62, 3.4], [72, 1.6], [80, 0.2], [88, 1.4], [98, 2.4], [112, 0.5], [125, -4.5], [150, -7.2], [180, -7.6]];
  for (let i = 1; i < pontos.length; i++)
    if (g <= pontos[i][0]) return misturar(pontos[i - 1][1], pontos[i][1], degrau(pontos[i - 1][0], pontos[i][0], g));
  return -7.6;
}

export function formaDaCabeca(t: Tracos): { cabeca: Forma; cranio: Forma } {
  const larg = 1 + (t.rosto - 0.5) * 0.16;
  const qx = 1 + (t.queixo - 0.5) * 0.5;
  const nz = 1 + (t.nariz - 0.5) * 0.5;
  const lb = 1 + (t.labios - 0.5) * 0.8;
  const cima = misturar(0.24, 0.8, t.olhos), baixo = 0.46, w = 1.5;
  const RU = (w * w + cima * cima) / (2 * cima), RL = (w * w + baixo * baixo) / (2 * baixo);

  const cranio: Forma = (x0, y, z) => {
    const x = Math.abs(x0) / misturar(larg, 1, degrau(1, 8, y));
    let d = elipsoide(x, y - 3.9, z + 1.4, 7.6, 8.7, 9.3);
    d = unir(d, elipsoide(x, y + 1.4, z - 1.0, 6.4, 7.9, 6.5), 3);
    d = unir(d, capsula(x, y, z, 4.35 * qx, -4.7, -0.6, 1.5 * qx, -9.0, 4.6, 1.5, 1.3), 2.8);
    d = unir(d, elipsoide(x, y + 8.6, z - 5.0, 2.1 * qx, 1.8, 2.4), 2.4);
    d = unir(d, capsula(x, y, z, 0, -5, -2.2, 0, -19, -3.4, 4.55, 5.2), 2.2);
    return d;
  };

  const cabeca: Forma = (x0, y, z) => {
    let d = cranio(x0, y, z);
    if (d > 4.5) return d - 2.5;
    const x = Math.abs(x0) / misturar(larg, 1, degrau(1, 8, y));
    if (z > 0) {
      d = unir(d, elipsoide(x - 4.2, y + 1.7, z - 3.9, 2.0, 1.7, 2.1), 3.2);
      d = unir(d, capsula(x, y, z, 1.0, 2.5, 7.0, 4.7, 2.9, 5.0, 0.85, 0.75), 1.8);
      d = cortar(d, elipsoide(x - 3.1, y - 0.5, z - 8.9, 2.0, 1.2, 1.5), 1.5);
      // nariz
      d = unir(d, capsula(x, y, z, 0, 1.9, 7.35, 0, -1.7, 9.0, 0.62, 0.95), 1.3);
      d = unir(d, elipsoide(x, y + 2.15, z - 9.1, 1.05 * nz, 0.92, 1.08), 0.9);
      d = unir(d, elipsoide(x - 1.42 * nz, y + 2.7, z - 8.25, 0.84 * nz, 0.8, 1.05), 0.85);
      d = cortar(d, elipsoide(x - 0.78 * nz, y + 3.35, z - 8.7, 0.42 * nz, 0.42, 0.72), 0.3);
      // boca
      d = unir(d, elipsoide(x, y + 5.6, z - 5.7, 3.0, 2.3, 2.0), 1.8);
      d = unir(d, capsula(x, y, z, 0.4, -5.08, 7.72, 2.0, -5.5, 6.85, 0.4 * lb, 0.12), 0.45);
      d = unir(d, capsula(x, y, z, 0, -6.1, 7.62, 1.5, -5.8, 6.95, 0.56 * lb, 0.2), 0.5);
      d = cortar(d, capsula(x, y, z, 0, -5.56, 8.5, 2.4, -5.42, 7.35, 0.1, 0.07), 0.35);
      d = cortar(d, capsula(x, y, z, 0, -3.9, 8.15, 0, -4.5, 8.2, 0.16, 0.16), 0.5);
      // pálpebras: uma casca sobre o olho, aberta em forma de amêndoa
      const u = x - OLHO.x, v = y - OLHO.y - u * 0.09;
      d = unir(d, comp(u, y - OLHO.y, z - OLHO.z) - OLHO.r - 0.2, 0.7);
      const am = Math.max(comp(u, v - (cima - RU)) - RU, comp(u, v + (baixo - RL)) - RL);
      d = cortar(d, Math.max(am, OLHO.z - z), 0.1);
    }
    // orelhas
    const ox = x0 < 0 ? -x0 : x0;
    if (ox > 5) {
      const ex0 = ox - ORELHA.x * larg, ez0 = z - ORELHA.z, ey0 = y - ORELHA.y;
      const ex = ex0 * 0.88 + ez0 * 0.47, ez = -ex0 * 0.47 + ez0 * 0.88;
      const er = ez + ey0 * 0.16;
      let o = elipsoide(ex, ey0 - 0.4, er, 0.62, 2.75, 1.75);
      o = unir(o, elipsoide(ex, ey0 + 2.35, er - 0.45, 0.5, 0.95, 0.85), 0.9);
      o = cortar(o, elipsoide(ex - 0.55, ey0 - 0.55, er + 0.05, 0.55, 2.05, 1.15), 0.3);
      o = unir(o, capsula(ex, ey0, er, 0.15, 1.6, -0.35, 0.2, -1.3, -0.65, 0.3, 0.26), 0.35);
      o = unir(o, elipsoide(ex - 0.1, ey0 + 0.6, er - 1.15, 0.42, 0.55, 0.35), 0.4);
      d = unir(d, o, 0.7);
    }
    return d;
  };
  return { cabeca, cranio };
}

/** Anda de fora para dentro numa direção até tocar a superfície. */
export function tocarSuperficie(f: Forma, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max = 60) {
  let t = 0;
  for (let i = 0; i < 90 && t < max; i++) {
    const d = f(ox + dx * t, oy + dy * t, oz + dz * t);
    if (d < 0.01) return new THREE.Vector3(ox + dx * t, oy + dy * t, oz + dz * t);
    t += Math.max(d * 0.7, 0.01);
  }
  return null;
}
export const noRosto = (f: Forma, x: number, y: number) => tocarSuperficie(f, x, y, 14, 0, 0, -1, 20);

export function normalDe(f: Forma, p: THREE.Vector3, h = 0.12) {
  return new THREE.Vector3(
    f(p.x + h, p.y, p.z) - f(p.x - h, p.y, p.z),
    f(p.x, p.y + h, p.z) - f(p.x, p.y - h, p.z),
    f(p.x, p.y, p.z + h) - f(p.x, p.y, p.z - h),
  ).normalize();
}

// ---- Pintura do rosto ----

const TEX = { w: 2048, h: 1536, giro: (125 * Math.PI) / 180, y0: -17, y1: 13 };

function comMapa(g: THREE.BufferGeometry) {
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const pos = Array.from(p.array), nor = Array.from(g.getAttribute('normal').array), uv: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i));
    uv.push(limitar(0.5 + a / TEX.giro / 2, 0, 1), limitar((p.getY(i) - TEX.y0) / (TEX.y1 - TEX.y0), 0, 1));
  }
  // Triângulos que cruzam a nuca ganham vértices próprios, para a pintura não dar a volta neles.
  const idx = Array.from(g.getIndex()!.array);
  for (let i = 0; i < idx.length; i += 3) {
    const us = [0, 1, 2].map((k) => uv[idx[i + k] * 2]);
    if (Math.max(...us) - Math.min(...us) < 0.6) continue;
    for (let k = 0; k < 3; k++) {
      const v = idx[i + k];
      if (uv[v * 2] < 0.5) continue;
      idx[i + k] = pos.length / 3;
      pos.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]);
      nor.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]);
      uv.push(0, uv[v * 2 + 1]);
    }
  }
  const n = geometria({ p: pos, n: nor, i: idx });
  n.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return n;
}

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mesclar = (a: string, b: string, t: number) =>
  `#${rgb(a).map((v, i) => Math.round(misturar(v, rgb(b)[i], t)).toString(16).padStart(2, '0')).join('')}`;
const transp = (c: string, a: number) => `rgba(${rgb(c).join(',')},${a})`;

/** Quanto pelo de barba há num ponto do rosto, de 0 a 1. */
function densidadeBarba(t: Tracos, x: number, y: number, z: number) {
  const a = Math.abs(x), b = t.barba;
  if (b === 'nenhuma' || z < -1.5) return 0;
  const boca = degrau(0, 0.7, comp(a / 2.6, (y + 5.55) / 1.15) - 1);
  let d = 0;
  if (b.includes('bigode') || b === 'cheia') {
    const meio = -4.12 - a * 0.17 - degrau(1.8, 3, a) * 0.5;
    d = Math.max(d, (1 - degrau(0.28, 0.62, Math.abs(y - meio))) * (1 - degrau(2.5, 3.1, a)) * misturar(0.6, 1, degrau(0.1, 0.8, a)));
  }
  if (b.includes('cavanhaque') || b === 'cheia') {
    d = Math.max(d, 1 - degrau(0.72, 1.18, comp(a / 3.5, (y + 10.1) / 2.75)));
    d = Math.max(d, (1 - degrau(0.5, 1.2, a)) * (1 - degrau(-7.1, -6.8, y)) * degrau(-9, -8, y) * 0.75);
  }
  if (b === 'cheia') {
    const topo = -4.4 + degrau(3, 7, a) * 4;
    d = Math.max(d, (1 - degrau(topo - 1.2, topo + 0.4, y)) * degrau(2.6, 3.4, a) * degrau(-12, -10.4, y));
  } else if (b.includes('cavanhaque')) {
    // sombra rala na linha do maxilar
    d = Math.max(d, 0.2 * (1 - degrau(-8.4, -6.6, y)) * degrau(-11.5, -10, y));
  }
  return d * boca;
}

export function pintarRosto(t: Tracos, f: Forma) {
  const c = document.createElement('canvas');
  c.width = TEX.w; c.height = TEX.h;
  const g = c.getContext('2d')!;
  const r = sorteio(7);
  const px = (a: number) => (0.5 + a / TEX.giro / 2) * TEX.w;
  const py = (y: number) => (1 - (y - TEX.y0) / (TEX.y1 - TEX.y0)) * TEX.h;
  const cm = TEX.h / (TEX.y1 - TEX.y0);
  const ponto = (x: number, y: number): [number, number] => {
    const p = noRosto(f, x, y);
    return [px(Math.atan2(x, p ? p.z : 5)), py(y)];
  };
  const mancha = (x: number, y: number, rx: number, ry: number, cor: string, a: number) => {
    const [cx, cy] = ponto(x, y);
    g.save();
    g.translate(cx, cy); g.scale(rx * cm, ry * cm);
    const d = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    d.addColorStop(0, transp(cor, a)); d.addColorStop(0.5, transp(cor, a * 0.55)); d.addColorStop(1, transp(cor, 0));
    g.fillStyle = d; g.fillRect(-1, -1, 2, 2);
    g.restore();
  };
  g.fillStyle = t.pele; g.fillRect(0, 0, c.width, c.height);
  const quente = mesclar(t.pele, '#c0452f', 0.45), sombra = mesclar(t.pele, '#3a1c14', 0.55);
  // variação natural da pele
  for (let i = 0; i < 260; i++) {
    const cx = r() * c.width, cy = r() * c.height, raio = (0.5 + r() * 1.6) * cm;
    const d = g.createRadialGradient(cx, cy, 0, cx, cy, raio);
    const cor = r() < 0.5 ? quente : mesclar(t.pele, '#ffe2c4', 0.4);
    d.addColorStop(0, transp(cor, 0.035)); d.addColorStop(1, transp(cor, 0));
    g.fillStyle = d; g.fillRect(cx - raio, cy - raio, raio * 2, raio * 2);
  }
  for (const s of [-1, 1]) {
    mancha(s * 3.9, -2.2, 2.2, 1.6, quente, 0.1);
    mancha(s * 3.1, 1.6, 2.0, 0.9, sombra, 0.32);
    mancha(s * 2.9, -0.75, 1.7, 0.6, sombra, 0.26);
    mancha(s * 0.8, -3.3, 0.55, 0.4, sombra, 0.7);
  }
  mancha(0, -2.4, 1.7, 1.3, quente, 0.18);
  mancha(0, -6.9, 1.6, 0.5, sombra, 0.25);

  // lábios
  const lb = 1 + (t.labios - 0.5) * 0.8;
  const contorno = (sup: [number, number][], inf: [number, number][], cor: string) => {
    g.beginPath();
    [...sup, ...inf].forEach(([x, y], i) => { const p = ponto(x, y); if (i) g.lineTo(...p); else g.moveTo(...p); });
    g.closePath(); g.fillStyle = cor; g.fill();
  };
  const xs = Array.from({ length: 33 }, (_, i) => -2.25 + (i / 32) * 4.5);
  const meio = (x: number) => -5.6 + 0.05 * Math.cos(x * 2.4) + x * x * 0.03;
  const curva = (x: number) => Math.sqrt(Math.max(0, 1 - (x / 2.25) ** 2));
  const labio = mesclar(t.pele, '#a8483f', 0.34);
  g.filter = 'blur(2px)';
  contorno(xs.map((x) => [x, -5.56 + (0.8 * lb * curva(x) ** 1.3 - 0.15 * Math.exp(-((x / 0.4) ** 2)))]), [...xs].reverse().map((x) => [x, meio(x)]), mesclar(labio, '#4a1c1a', 0.2));
  contorno(xs.map((x) => [x, meio(x)]), [...xs].reverse().map((x) => [x, -5.56 - 1.05 * lb * curva(x) ** 1.25]), labio);
  g.filter = 'blur(1.5px)';
  g.beginPath();
  xs.forEach((x, i) => { const p = ponto(x * 1.02, meio(x)); if (i) g.lineTo(...p); else g.moveTo(...p); });
  g.strokeStyle = mesclar(labio, '#200a0a', 0.75); g.lineWidth = 0.09 * cm; g.stroke();

  // cílios e borda dos olhos
  const cima = misturar(0.24, 0.8, t.olhos), w = 1.5, RU = (w * w + cima * cima) / (2 * cima), RL = (w * w + 0.46 * 0.46) / 0.92;
  for (const s of [-1, 1]) {
    const arco = (R: number, h: number, sinal: number, fora: number) => {
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = -w * 1.03 + (i / 24) * w * 2.06;
        const v = sinal * (h - R + Math.sqrt(Math.max(0, R * R - u * u)) + fora) + u * 0.09;
        const p = ponto(s * (OLHO.x + u), OLHO.y + v);
        if (i) g.lineTo(...p); else g.moveTo(...p);
      }
      g.stroke();
    };
    g.lineCap = 'round';
    g.strokeStyle = transp('#120a08', 0.95); g.lineWidth = 0.24 * cm; arco(RU, cima, 1, 0.04);
    g.strokeStyle = transp(sombra, 0.7); g.lineWidth = 0.12 * cm; arco(RL, 0.46, -1, 0.05);
    g.strokeStyle = transp(sombra, 0.75); g.lineWidth = 0.1 * cm; arco(RU, cima, 1, 0.5);
  }
  g.filter = 'none';

  // base escura do couro cabeludo e da barba, com fios desenhados por cima
  const fio = (x: number, y: number, ang: number, longo: number, cor: string, larg: number) => {
    g.beginPath(); g.moveTo(x, y);
    const a2 = ang + (r() - 0.5) * 0.9;
    g.quadraticCurveTo(x + Math.cos(ang) * longo * 0.5, y + Math.sin(ang) * longo * 0.5, x + Math.cos(a2) * longo, y + Math.sin(a2) * longo);
    g.strokeStyle = cor; g.lineWidth = larg; g.stroke();
  };
  const raspado = t.penteado === 'raspado';
  g.beginPath(); g.moveTo(0, 0);
  for (let i = 0; i <= 160; i++) {
    const a = -TEX.giro + (i / 160) * TEX.giro * 2;
    g.lineTo(px(a), py(linhaDoCabelo(a) + 0.6));
  }
  g.lineTo(c.width, 0); g.closePath();
  g.filter = 'blur(9px)'; g.fillStyle = transp(t.corCabelo, raspado ? 0.72 : 0.96); g.fill(); g.filter = 'none';
  for (let i = 0; i < 2600; i++) {
    const a = (r() * 2 - 1) * TEX.giro;
    const y = linhaDoCabelo(a) + 0.35 + r() * (raspado ? 9 : 1.1);
    fio(px(a), py(y), -Math.PI / 2 + (r() - 0.5) * 0.7, (raspado ? 0.18 : 0.4) * cm, transp(t.corCabelo, 0.6), 2);
  }
  if (t.barba !== 'nenhuma') {
    const forca = misturar(0.45, 1, t.barbaForca);
    const passo = 9;
    for (let X = 0; X < c.width; X += passo)
      for (let Y = py(-3.4); Y < py(-12.5); Y += passo) {
        const ax = X + r() * passo, ay = Y + r() * passo;
        const a = (ax / c.width - 0.5) * 2 * TEX.giro, y = TEX.y0 + (1 - ay / TEX.h) * (TEX.y1 - TEX.y0);
        if (Math.abs(a) > 1.7) continue;
        const s = tocarSuperficie(f, Math.sin(a) * 14, y, Math.cos(a) * 14, -Math.sin(a), 0, -Math.cos(a), 16);
        if (!s) continue;
        const d = densidadeBarba(t, s.x, y, s.z) * forca;
        if (d < 0.03) continue;
        g.fillStyle = transp(t.corCabelo, Math.min(0.62, d * 0.55));
        g.beginPath(); g.arc(ax, ay, passo * 1.5, 0, 7); g.fill();
        if (r() < d * 1.4) fio(ax, ay, Math.PI / 2 - Math.sign(a) * (y > -5 ? 0.9 : 0.15) + (r() - 0.5) * 0.7, (0.25 + r() * 0.3) * cm, transp(t.corCabelo, 0.75), 1.6);
      }
  }
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
}

/** Pelos curtos com volume: sobrancelhas, bigode e cavanhaque. */
export function pelos(t: Tracos, f: Forma) {
  const s = { p: [] as number[], n: [] as number[], i: [] as number[] };
  const r = sorteio(21);
  const pelo = (x: number, y: number, dir: THREE.Vector3, longo: number, raio: number, solto: number) => {
    const p = noRosto(f, x, y);
    if (!p) return;
    const n = normalDe(f, p);
    const d = dir.clone().addScaledVector(n, -dir.dot(n)).normalize();
    const pts = [0, 1, 2, 3].map((k) => {
      const u = (k / 3) * longo;
      return p.clone().addScaledVector(d, u).addScaledVector(n, 0.02 + u * solto - (k === 3 ? longo * 0.08 : 0));
    });
    tubo(pts, (u) => raio * (1 - u * 0.8), 3, s);
  };
  const grossa = misturar(0.18, 0.5, t.sobrancelha);
  for (const lado of [-1, 1])
    for (let i = 0; i < 420; i++) {
      const u = r(), x = 1.05 + u * 4.1;
      const eixo = 2.3 + 0.72 * Math.sin(Math.min(1, u * 1.35) * Math.PI * 0.5) - degrau(0.66, 1, u) * 0.75;
      const h = grossa * (1 - degrau(0.55, 1.05, u) * 0.85) * misturar(0.8, 1, degrau(0, 0.2, u));
      const y = eixo + (r() * 2 - 1) * h;
      const sobe = misturar(1.3, -0.25, degrau(0, 0.55, u)) + (eixo - y) * 0.7;
      pelo(lado * x, y, new THREE.Vector3(lado, sobe, 0), 0.55 + r() * 0.35, 0.034, 0.1);
    }
  if (t.barba !== 'nenhuma') {
    const total = Math.round(misturar(700, 1700, t.barbaForca));
    for (let i = 0; i < total; i++) {
      const x = (r() * 2 - 1) * 5.6, y = -3.6 - r() * 7.4;
      const p = noRosto(f, x, y);
      if (!p || r() > densidadeBarba(t, x, y, p.z) ** 1.6) continue;
      const bigode = y > -5.3;
      const dir = bigode ? new THREE.Vector3(Math.sign(x) * 0.9, -0.7, 0.1) : new THREE.Vector3(-x * 0.08 + (r() - 0.5) * 0.7, -1, 0.35);
      pelo(x, y, dir, (bigode ? 0.4 : 0.55 + r() * 0.6) * misturar(0.7, 1.15, t.barbaForca), 0.036, bigode ? 0.14 : 0.32);
    }
  }
  return geometria(s);
}

export function malhaDaCabeca(f: Forma) {
  return comMapa(malhar(f, { min: [-10, -17.5, -12.5], max: [10, 13.5, 11.5] }, 0.25));
}

export function olho(corIris: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#e9e1d8'; g.fillRect(0, 0, 512, 512);
  const borda = g.createRadialGradient(256, 256, 120, 256, 256, 250);
  borda.addColorStop(0, 'rgba(150,90,80,0)'); borda.addColorStop(1, 'rgba(140,80,70,.55)');
  g.fillStyle = borda; g.fillRect(0, 0, 512, 512);
  const R = 118, r = sorteio(3);
  const iris = g.createRadialGradient(256, 256, 30, 256, 256, R);
  iris.addColorStop(0, mesclar(corIris, '#000000', 0.35)); iris.addColorStop(0.6, mesclar(corIris, '#c08a50', 0.18));
  iris.addColorStop(0.88, corIris); iris.addColorStop(1, mesclar(corIris, '#000000', 0.8));
  g.fillStyle = iris; g.beginPath(); g.arc(256, 256, R, 0, 7); g.fill();
  for (let i = 0; i < 150; i++) {
    const a = r() * 6.3, r0 = 48 + r() * 12, r1 = 80 + r() * 26;
    g.strokeStyle = transp(r() < 0.5 ? '#d9a566' : '#000000', 0.16); g.lineWidth = 2;
    g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1); g.stroke();
  }
  g.fillStyle = '#060404'; g.beginPath(); g.arc(256, 256, 50, 0, 7); g.fill();
  const geo = new THREE.SphereGeometry(OLHO.r, 40, 30);
  const p = geo.getAttribute('position'), uv = geo.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) > 0 ? 0.5 + p.getX(i) / OLHO.r / 2 : 0.01, 0.5 + p.getY(i) / OLHO.r / 2);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return { geo, tx };
}
