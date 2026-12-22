// Cabelo: mechas que nascem no couro cabeludo, caem com o peso e se enrolam conforme a textura.
import * as THREE from 'three';
import { linhaDoCabelo, normalDe, sorteio, tocarSuperficie } from './cabeca';
import { geometria, malhar, misturar, ondas, tubo, type Forma } from './malha';
import type { Tracos } from './tipos';

const CACHO = {
  liso: { raio: 0.04, volta: 7, mechas: 620, fio: 0.42, corpo: 0.55 },
  ondulado: { raio: 0.38, volta: 5.2, mechas: 520, fio: 0.44, corpo: 0.8 },
  cacheado: { raio: 0.78, volta: 3.3, mechas: 430, fio: 0.46, corpo: 1 },
  crespo: { raio: 0.42, volta: 1.35, mechas: 900, fio: 0.27, corpo: 1.2 },
} as const;

const FIOS = 3, LADOS = 4;

export function cabelo(t: Tracos, cabeca: Forma, cranio: Forma, comBone: boolean): { mechas: THREE.BufferGeometry; base: THREE.BufferGeometry } | null {
  if (t.penteado === 'raspado') return null;
  const c = CACHO[t.textura];
  const r = sorteio(11);
  const saida = { p: [] as number[], n: [] as number[], i: [] as number[] };
  const cores: number[] = [];
  const cor = new THREE.Color(t.corCabelo);
  const vol = misturar(0.45, 1.5, t.volume) * c.corpo;
  const { penteado } = t;
  const preso = penteado === 'tras' || penteado === 'coque';
  const compBase = penteado === 'curto' ? misturar(1.6, 4.5, t.comprimento) : misturar(6, 19, t.comprimento);

  const mecha = (raiz: THREE.Vector3, n: THREE.Vector3, comp: number, folga: number, rumo: (p: THREE.Vector3, u: number) => THREE.Vector3, enrola: (u: number) => number) => {
    const seg = Math.min(40, Math.max(8, Math.round((comp / c.volta) * (t.textura === 'liso' ? 9 : 9))));
    const ds = comp / seg;
    const eixo: THREE.Vector3[] = [];
    const p = raiz.clone().addScaledVector(n, -0.15), d = n.clone();
    for (let k = 0; k <= seg; k++) {
      const u = k / seg;
      eixo.push(p.clone());
      d.lerp(rumo(p, u), 0.34).normalize();
      p.addScaledVector(d, ds);
      // não entra na cabeça: é empurrada para fora até a folga dela
      const alvo = Math.min(folga, 0.2 + u * comp * 0.6);
      const dist = cabeca(p.x, p.y, p.z);
      if (dist < alvo) p.addScaledVector(normalDe(cranio, p, 0.3), (alvo - dist) * 0.8);
    }
    const fase = r() * 6.28, giro = r() < 0.5 ? 1 : -1, raio = c.raio * (0.75 + r() * 0.6), volta = c.volta * (0.8 + r() * 0.45);
    const tg = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    const antes = saida.p.length / 3;
    const largo = c.fio * (0.7 + r() * 0.6), tom = 0.7 + r() * 0.5;
    // cada mecha é um feixe de fios que andam quase juntos
    for (let f = 0; f < FIOS; f++) {
      const desvio = (f - (FIOS - 1) / 2) * 0.42 + (r() - 0.5) * 0.3, aperto = 0.85 + r() * 0.3, fim = 0.86 + r() * 0.2;
      a.set(1, 0, 0);
      const pts = eixo.map((q, k) => {
        const u = k / seg;
        tg.subVectors(eixo[Math.min(k + 1, seg)], eixo[Math.max(k - 1, 0)]).normalize();
        a.addScaledVector(tg, -a.dot(tg)).normalize();
        b.crossVectors(tg, a);
        const ang = fase + desvio + giro * ((u * comp * fim) / volta) * 6.283, R = raio * enrola(u) * aperto + 0.12;
        return q.clone().addScaledVector(a, Math.cos(ang) * R).addScaledVector(b, Math.sin(ang) * R).addScaledVector(tg, desvio * largo * 0.8);
      });
      tubo(pts, (u) => largo * 0.62 * Math.min(1, 0.6 + u * 3) * (1 - u ** 2.4 * 0.85), LADOS, saida, 0.62);
    }
    for (let k = antes; k < saida.p.length / 3; k++) {
      const brilho = tom * (0.55 + 0.5 * ((k * 7) % LADOS));
      cores.push(cor.r * brilho, cor.g * brilho, cor.b * brilho);
    }
  };

  const N = Math.round(c.mechas * (penteado === 'curto' ? 1.3 : 1));
  for (let i = 0; i < N * 2.1; i++) {
    // pontos espalhados por igual na esfera
    const y = 1 - (2 * (i + 0.5)) / (N * 2.1), g = i * 2.39996;
    const h = Math.sqrt(1 - y * y), dx = Math.sin(g) * h, dz = Math.cos(g) * h;
    const raiz = tocarSuperficie(cranio, dx * 24, 3 + y * 24, dz * 24 - 1, -dx, -y, -dz);
    if (!raiz) continue;
    const ang = Math.atan2(raiz.x, raiz.z);
    const acima = raiz.y - linhaDoCabelo(ang);
    if (acima < 0.1) continue;
    if (comBone && raiz.y > 5) continue;
    const n = normalDe(cranio, raiz, 0.3);
    const frente = Math.max(0, Math.cos(ang)), lado = Math.abs(Math.sin(ang));
    const alto = Math.max(0, n.y);
    const curtaNaBorda = misturar(0.45, 1, Math.min(1, acima / 3.5));
    if (preso) {
      const no = new THREE.Vector3(0, 5.5, -10.5);
      const comp = penteado === 'coque' ? raiz.distanceTo(no) * 1.25 : (6 + raiz.z * 0.75 + misturar(3, 13, t.comprimento)) * (0.75 + r() * 0.4);
      const folga = 0.35 + r() * 0.7 * vol;
      mecha(raiz, n, comp, folga, (p, u) => {
        if (penteado === 'coque') return no.clone().sub(p).normalize();
        return new THREE.Vector3(Math.sign(p.x || 1) * 0.15, p.z > -5 ? -0.05 : -0.9 - u, p.z > -6 ? -1.2 : p.z > -10 ? -0.3 : 0.25).normalize();
      }, (u) => misturar(0.2, penteado === 'coque' ? 0.3 : 1.25, Math.min(1, u * 1.6)));
      continue;
    }
    const comp = compBase * curtaNaBorda * misturar(0.42, 1, Math.min(1, alto * 1.25)) * (0.75 + r() * 0.45);
    const folga = (0.5 + r() * 3.1 * misturar(0.22, 1, alto)) * vol * (penteado === 'curto' ? 0.55 : 1);
    const jogo = new THREE.Vector3((r() - 0.5) * 0.7, (r() - 0.5) * 0.4, (r() - 0.5) * 0.7);
    // no alto da cabeça a mecha precisa cair para algum lado, senão fica em pé
    if (alto > 0.85) jogo.multiplyScalar(2.6);
    const repartir = raiz.x > 0.8 ? 1 : raiz.x < 0.8 ? -1 : 0;
    mecha(raiz, n, comp, folga, (_p, u) => new THREE.Vector3(
      n.x * misturar(0.25, 0.75, alto) + repartir * 0.2 * frente + jogo.x,
      0.5 * (1 - u * 2.2) * vol * (alto > 0.85 ? 0.2 : 1) - 0.55 - u * 0.75 + jogo.y,
      n.z * misturar(0.3, 0.55, alto) + frente * alto * 0.8 - lado * 0.12 + jogo.z,
    ).normalize(), (u) => Math.min(1, 0.25 + u * 2.4));
  }
  if (penteado === 'coque') {
    const centro = new THREE.Vector3(0, 6.2, -11.2), R = misturar(2.4, 4.2, t.comprimento);
    for (let i = 0; i < 90; i++) {
      const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
      const w = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(v).normalize();
      const pts = Array.from({ length: 16 }, (_, k) => {
        const a = (k / 15) * 3.6, q = R * (0.72 + 0.3 * Math.sin(a * 1.4));
        return centro.clone().addScaledVector(v, Math.cos(a) * q).addScaledVector(w, Math.sin(a) * q);
      });
      const antes = saida.p.length / 3;
      tubo(pts, () => 0.42, 5, saida);
      const tom = 0.75 + r() * 0.6;
      for (let k = antes; k < saida.p.length / 3; k++) cores.push(cor.r * tom, cor.g * tom, cor.b * tom);
    }
  }

  const alto = comBone ? 0.4 : preso ? 0.35 : penteado === 'curto' ? 0.5 : 0.5 + vol * 0.75;
  const base = malhar((x, y, z) => {
    const linha = linhaDoCabelo(Math.atan2(x, z));
    const dentro = Math.min(1, Math.max(0, (y - linha) / 4));
    return Math.max(cranio(x, y, z) - 0.08 - alto * dentro - ondas(x * 1.7, y * 1.7, z * 1.7) * 0.22 * dentro, (linha + 0.35 - y) * 0.7);
  }, { min: [-11, -9, -14], max: [11, 16, 11] }, 0.5);
  const m = geometria(saida);
  m.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  return { mechas: m, base };
}
