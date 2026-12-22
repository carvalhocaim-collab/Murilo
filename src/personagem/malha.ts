// Transforma uma forma matemática (campo de distância) em malha 3D, com "surface nets".
// Tudo é calculado no aparelho: não há modelo 3D para baixar.
import * as THREE from 'three';

/** Distância com sinal até a superfície, em centímetros: negativa dentro, positiva fora. */
export type Forma = (x: number, y: number, z: number) => number;
export type Caixa = { min: [number, number, number]; max: [number, number, number] };

// ---- Peças básicas ----

export const limitar = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const misturar = (a: number, b: number, t: number) => a + (b - a) * t;
export const degrau = (a: number, b: number, v: number) => {
  const t = limitar((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Comprimento de um vetor; bem mais rápido que Math.hypot, e aqui a conta roda milhões de vezes. */
export const comp = (a: number, b: number, c = 0) => Math.sqrt(a * a + b * b + c * c);

export function elipsoide(px: number, py: number, pz: number, rx: number, ry: number, rz: number) {
  const a = px / rx, b = py / ry, c = pz / rz;
  const k0 = Math.sqrt(a * a + b * b + c * c);
  if (k0 < 1e-4) return -Math.min(rx, ry, rz);
  const d = a / rx, e = b / ry, f = c / rz;
  return (k0 * (k0 - 1)) / Math.sqrt(d * d + e * e + f * f);
}

/** Cápsula com um raio em cada ponta; `achatar` < 1 deixa a seção mais fina em z. */
export function capsula(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  ra: number, rb: number,
) {
  const x = bx - ax, y = by - ay, z = bz - az;
  const qx = px - ax, qy = py - ay, qz = pz - az;
  const t = limitar((qx * x + qy * y + qz * z) / (x * x + y * y + z * z), 0, 1);
  return comp(qx - x * t, qy - y * t, qz - z * t) - misturar(ra, rb, t);
}

export function caixaRedonda(px: number, py: number, pz: number, hx: number, hy: number, hz: number, r: number) {
  const x = Math.abs(px) - hx + r, y = Math.abs(py) - hy + r, z = Math.abs(pz) - hz + r;
  return comp(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0) - r;
}

/** União macia: as peças se fundem numa faixa de k centímetros. */
export function unir(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
/** Tira b de a, com borda macia. */
export const cortar = (a: number, b: number, k: number) => -unir(-a, b, k);
/** Só o que está nas duas, com borda macia. */
export const cruzar = (a: number, b: number, k: number) => -unir(-a, -b, k);

/** Ruído suave e repetível, entre -1 e 1. */
export function ondas(x: number, y: number, z: number) {
  return (
    Math.sin(x * 1.0 + 1.7 * Math.sin(y * 0.7 + z * 0.4)) * 0.5 +
    Math.sin(y * 1.3 + 1.3 * Math.sin(z * 0.9 - x * 0.6) + 2.1) * 0.3 +
    Math.sin(z * 1.1 + x * 0.8 - y * 0.5 + 4.2) * 0.2
  );
}

// ---- Malha ----

const GRANDE = 12, PEQUENO = 4;

/**
 * Surface nets em blocos: um bloco só é calculado ponto a ponto quando a superfície pode passar
 * por ele, o que corta a maior parte da conta.
 */
export function malhar(forma: Forma, caixa: Caixa, passo: number, cor?: (x: number, y: number, z: number) => [number, number, number]) {
  const [x0, y0, z0] = caixa.min;
  const nx = Math.ceil((caixa.max[0] - x0) / passo) + 1;
  const ny = Math.ceil((caixa.max[1] - y0) / passo) + 1;
  const nz = Math.ceil((caixa.max[2] - z0) / passo) + 1;
  const campo = new Float32Array(nx * ny * nz).fill(1e3);
  const i3 = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  // Dois tamanhos de bloco: os grandes descartam o vazio depressa, os pequenos chegam perto da superfície.
  const perto = new Uint8Array(nx * ny * nz);
  const visitar = (bx: number, by: number, bz: number, lado: number) => {
    const m = (lado / 2) * passo;
    const d = forma(x0 + bx * passo + m, y0 + by * passo + m, z0 + bz * passo + m);
    const ex = Math.min(bx + lado, nx), ey = Math.min(by + lado, ny), ez = Math.min(bz + lado, nz);
    // folga para uniões macias e enrugados, que deixam a distância um pouco diferente da real
    if (Math.abs(d) > lado * passo * 0.87 * 1.3 + passo + 0.4) {
      for (let z = bz; z < ez; z++)
        for (let y = by; y < ey; y++) campo.fill(d, i3(bx, y, z), i3(ex, y, z));
      return;
    }
    if (lado === GRANDE) {
      for (let z = bz; z < ez; z += PEQUENO)
        for (let y = by; y < ey; y += PEQUENO)
          for (let x = bx; x < ex; x += PEQUENO) visitar(x, y, z, PEQUENO);
      return;
    }
    for (let z = bz; z < ez; z++)
      for (let y = by; y < ey; y++)
        for (let x = bx; x < ex; x++) {
          const i = i3(x, y, z);
          campo[i] = forma(x0 + x * passo, y0 + y * passo, z0 + z * passo);
          perto[i] = 1;
        }
  };
  for (let bz = 0; bz < nz; bz += GRANDE)
    for (let by = 0; by < ny; by += GRANDE)
      for (let bx = 0; bx < nx; bx += GRANDE) visitar(bx, by, bz, GRANDE);

  const indiceDe = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [];
  const v = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        if (!perto[i3(x, y, z)] && !perto[i3(x + 1, y + 1, z + 1)]) continue;
        let dentro = 0;
        for (let c = 0; c < 8; c++) {
          v[c] = campo[i3(x + (c & 1), y + ((c >> 1) & 1), z + (c >> 2))];
          if (v[c] < 0) dentro++;
        }
        if (dentro === 0 || dentro === 8) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (let a = 0; a < 8; a++)
          for (let e = 0; e < 3; e++) {
            const b = a | (1 << e);
            if (b === a || v[a] < 0 === v[b] < 0) continue;
            const t = v[a] / (v[a] - v[b]);
            sx += (a & 1) + (e === 0 ? t : 0);
            sy += ((a >> 1) & 1) + (e === 1 ? t : 0);
            sz += (a >> 2) + (e === 2 ? t : 0);
            n++;
          }
        indiceDe[i3(x, y, z)] = pos.length / 3;
        pos.push(x0 + (x + sx / n) * passo, y0 + (y + sy / n) * passo, z0 + (z + sz / n) * passo);
      }

  const faces: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, virar: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (virar) faces.push(a, c, b, a, d, c);
    else faces.push(a, b, c, a, c, d);
  };
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const a = campo[i3(x, y, z)] < 0;
        if (a !== campo[i3(x + 1, y, z)] < 0)
          quad(indiceDe[i3(x, y - 1, z - 1)], indiceDe[i3(x, y, z - 1)], indiceDe[i3(x, y, z)], indiceDe[i3(x, y - 1, z)], !a);
        if (a !== campo[i3(x, y + 1, z)] < 0)
          quad(indiceDe[i3(x - 1, y, z - 1)], indiceDe[i3(x - 1, y, z)], indiceDe[i3(x, y, z)], indiceDe[i3(x, y, z - 1)], !a);
        if (a !== campo[i3(x, y, z + 1)] < 0)
          quad(indiceDe[i3(x - 1, y - 1, z)], indiceDe[i3(x, y - 1, z)], indiceDe[i3(x, y, z)], indiceDe[i3(x - 1, y, z)], !a);
      }

  // As normais vêm da própria forma, e não dos triângulos: a superfície fica lisa mesmo com malha leve.
  const P = new Float32Array(pos);
  const N = new Float32Array(pos.length);
  const C = cor ? new Float32Array(pos.length) : null;
  const h = passo * 0.35;
  for (let i = 0; i < pos.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2];
    // quatro medidas em tetraedro bastam para saber para onde a superfície aponta
    const a = forma(x + h, y - h, z - h), b = forma(x - h, y - h, z + h), c = forma(x - h, y + h, z - h), d = forma(x + h, y + h, z + h);
    const gx = a - b - c + d, gy = c - a - b + d, gz = b - a - c + d;
    const l = comp(gx, gy, gz) || 1;
    N[i] = gx / l; N[i + 1] = gy / l; N[i + 2] = gz / l;
    if (C && cor) C.set(cor(x, y, z), i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  if (C) g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setIndex(faces);
  return g;
}

/** Tubo afinado ao longo de pontos, para fios de cabelo, correntes e argolas. */
export function tubo(pontos: THREE.Vector3[], raio: (t: number) => number, lados: number, saida: { p: number[]; n: number[]; i: number[] }, chato = 1) {
  const base = saida.p.length / 3;
  const t = new THREE.Vector3(), lado = new THREE.Vector3(1, 0, 0), cima = new THREE.Vector3();
  for (let k = 0; k < pontos.length; k++) {
    t.subVectors(pontos[Math.min(k + 1, pontos.length - 1)], pontos[Math.max(k - 1, 0)]).normalize();
    lado.addScaledVector(t, -lado.dot(t));
    if (lado.lengthSq() < 1e-4) lado.set(t.y, t.z, t.x).addScaledVector(t, -(t.y * t.x + t.z * t.y + t.x * t.z));
    lado.normalize();
    cima.crossVectors(t, lado);
    const r = raio(k / (pontos.length - 1));
    for (let l = 0; l < lados; l++) {
      const a = (l / lados) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const x = lado.x * c + cima.x * s, y = lado.y * c + cima.y * s, z = lado.z * c + cima.z * s, q = s * chato;
      saida.p.push(pontos[k].x + (lado.x * c + cima.x * q) * r, pontos[k].y + (lado.y * c + cima.y * q) * r, pontos[k].z + (lado.z * c + cima.z * q) * r);
      saida.n.push(x, y, z);
      if (k === 0) continue;
      const a0 = base + (k - 1) * lados + l, b0 = base + (k - 1) * lados + ((l + 1) % lados);
      saida.i.push(a0, b0, a0 + lados, b0, b0 + lados, a0 + lados);
    }
  }
}

export function geometria(d: { p: number[]; n: number[]; i: number[] }) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3));
  g.setIndex(d.i);
  return g;
}
