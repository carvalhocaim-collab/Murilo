import * as THREE from 'three';
import { OLHO, ORELHA, noRosto, normalDe, tocarSuperficie } from './cabeca';
import { cortar, cruzar, degrau, elipsoide, geometria, malhar, misturar, tubo, type Forma } from './malha';
import type { Personagem } from './tipos';

const argola = (raio: number, fio: number, abertura = 0) => new THREE.TorusGeometry(raio, fio, 10, 36, Math.PI * 2 - abertura);

/** Piercings, óculos e boné: tudo no sistema da cabeça. */
export function naCabeca(p: Personagem, f: Forma, cranio: Forma, metal: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const v = p.visual;
  const por = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true;
    g.add(o);
    return o;
  };
  const daOrelha = (lado: number, y: number, z: number) => tocarSuperficie(f, lado * 13, ORELHA.y + y, ORELHA.z + z, -lado, 0, 0, 9) ?? new THREE.Vector3(lado * 7.6, ORELHA.y + y, ORELHA.z + z);
  const bola = new THREE.SphereGeometry(0.17, 14, 10);
  const tem = (x: (typeof v.piercings)[number]) => v.piercings.includes(x);

  if (tem('lobulo')) for (const s of [-1, 1]) { const q = daOrelha(s, -2.5, 0.75); por(argola(0.62, 0.1), metal, q.x + s * 0.08, q.y - 0.5, q.z, 0, 0.45 * s, 0); }
  if (tem('pino')) for (const s of [-1, 1]) { const q = daOrelha(s, -2.35, 0.7); por(new THREE.SphereGeometry(0.24, 16, 12), metal, q.x, q.y, q.z); }
  if (tem('helix')) { const q = daOrelha(1, 2.1, -1.35); por(argola(0.5, 0.085), metal, q.x, q.y + 0.1, q.z - 0.1, 0.5, 0.3, 0); }
  const nz = 1 + (p.tracos.nariz - 0.5) * 0.5;
  if (tem('nostril')) {
    const q = tocarSuperficie(f, 7, -2.55, 9.2, -1, 0, -0.12, 9);
    if (q) por(argola(0.42, 0.07), metal, q.x - 0.12, q.y - 0.42, q.z - 0.05, 0, Math.PI / 2 - 0.35, 0);
  }
  if (tem('septo')) { const o = por(argola(0.42, 0.075, 1.1), metal, 0, -3.5, 9.1, -0.35, 0, Math.PI / 2 + 0.55); o.scale.setScalar(misturar(0.9, 1.1, nz - 0.5)); }
  if (tem('sobrancelha')) for (const dy of [0.62, -0.55]) { const q = noRosto(f, 4.55, 2.9 + dy); if (q) por(bola, metal, q.x, q.y, q.z + 0.1); }
  if (tem('labio')) {
    const q = noRosto(f, 1.35, -6.5);
    if (q) por(argola(0.46, 0.08), metal, q.x, q.y + 0.1, q.z - 0.1, 0, Math.PI / 2 - 0.35, 0);
  }

  if (v.oculos !== 'nenhum') {
    const escuro = v.oculos === 'escuro';
    const armacao = escuro || v.oculos === 'retangular' ? new THREE.MeshPhysicalMaterial({ color: '#17130f', roughness: 0.25, clearcoat: 0.6 }) : metal;
    const lente = new THREE.MeshPhysicalMaterial({ color: escuro ? '#15110d' : '#ffffff', transparent: true, opacity: escuro ? 0.88 : 0.1, roughness: 0.04, metalness: escuro ? 0.3 : 0 });
    const fio = v.oculos === 'redondo' ? 0.1 : 0.24;
    const [rx, ry, exp] = v.oculos === 'redondo' ? [2.35, 2.25, 2] : [2.65, 1.75, 4];
    const cx = OLHO.x + 0.1, cy = 0.2, cz = 9.4;
    const forma = Array.from({ length: 49 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      return new THREE.Vector2(Math.sign(c) * Math.abs(c) ** (2 / exp) * rx, Math.sign(s) * Math.abs(s) ** (2 / exp) * ry);
    });
    for (const s of [-1, 1]) {
      const curva = (q: THREE.Vector2) => new THREE.Vector3(s * (cx + q.x), cy + q.y, cz - ((q.x + 1.5) / 4) ** 2 * 1.15);
      const d = { p: [] as number[], n: [] as number[], i: [] as number[] };
      tubo(forma.map(curva), () => fio, 8, d);
      const canto = curva(new THREE.Vector2(rx, ry * 0.45));
      tubo([canto, new THREE.Vector3(s * 7.6, 1.0, 7), new THREE.Vector3(s * 8.5, 0.9, 2), new THREE.Vector3(s * 8.25, 0.7, -1.4), new THREE.Vector3(s * 7.9, -1.3, -3.6)], () => fio * 0.9, 8, d);
      if (s === 1) tubo([-1, -0.5, 0, 0.5, 1].map((u) => new THREE.Vector3(u * (cx - rx), cy + 0.55 - u * u * 0.25, cz + 0.1)), () => fio * 0.9, 8, d);
      por(geometria(d), armacao, 0, 0, 0);
      const sh = new THREE.ShapeGeometry(new THREE.Shape(forma), 24);
      const l = por(sh, lente, s * cx, cy, cz - 0.2, 0, s * 0.2, 0);
      l.castShadow = false;
      lente.side = THREE.DoubleSide;
    }
  }

  if (v.extras.includes('bone')) {
    const pano = new THREE.MeshStandardMaterial({ color: v.sobre === 'nada' ? v.corBaixo : v.corSobre, roughness: 0.95, side: THREE.DoubleSide });
    const copa: Forma = (x, y, z) => {
      const corte = 5.0 - z * 0.06;
      let d = cruzar(Math.min(cranio(x, y, z) - 1.25, elipsoide(x, y - 6, z + 1, 8.7, 8.1, 10.2)), corte - y, 0.3);
      d = cortar(d, Math.max(cranio(x, y, z) - 0.6, y - corte - 2), 0.3);
      return d + 0.1 * Math.exp(-((Math.min(Math.abs(x), Math.abs(Math.abs(Math.atan2(x, z + 1)) - 1.05) * 6) / 0.1) ** 2)) * degrau(5, 6.5, y);
    };
    por(malhar(copa, { min: [-11, 3, -13], max: [11, 16, 11] }, 0.32), pano, 0, 0, 0);
    const aba: Forma = (x, y, z) => {
      const yy = y - (5.2 - (x * x) * 0.022 - Math.max(0, z - 8) * 0.16);
      return Math.max(elipsoide(x, 0, z - 8, 7.3, 1, 8.4) * 0.8, Math.abs(yy) - 0.24, 7 - z + Math.abs(x) * 0.42);
    };
    por(malhar(aba, { min: [-9, 1, 3], max: [9, 7, 18] }, 0.3), pano, 0, 0, 0);
  }
  return g;
}

/** Corrente apoiada na roupa: cada elo procura a superfície por baixo dele. */
export function corrente(tipo: Personagem['visual']['corrente'], fora: Forma, metal: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  if (tipo === 'nenhuma') return g;
  const grossa = tipo === 'grossa', longa = tipo === 'pingente';
  const frente = longa ? 120 : grossa ? 130.5 : 128;
  const n = 260, pts: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a);
    // de frente, procura o peito; nos lados, o alto do ombro; atrás, a nuca
    const s = Math.sin(a), y = misturar(141, frente, ((1 + c) / 2) ** (longa ? 1.5 : 1.25)), l = Math.hypot(s * s, c);
    const dy = (s * s) / l, dz = c / l;
    const q = tocarSuperficie(fora, s * 7.4, y + dy * 22, c * 4 - 1 + dz * 22, 0, -dy, -dz, 24);
    if (q) pts.push(q.addScaledVector(normalDe(fora, q, 0.5), grossa ? 0.34 : 0.2));
  }
  // alisa, para não acompanhar cada dobra do pano
  for (let k = 0; k < 6; k++) pts.forEach((p, i) => p.lerp(pts[(i + 1) % pts.length].clone().add(pts[(i + pts.length - 1) % pts.length]).multiplyScalar(0.5), 0.5));
  const curva = new THREE.CatmullRomCurve3(pts, true);
  const elo = grossa ? 0.62 : 0.34;
  const total = Math.floor(curva.getLength() / (elo * 1.35));
  const malha = new THREE.InstancedMesh(new THREE.TorusGeometry(elo, elo * 0.27, 7, 14), metal, total);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eixo = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < total; i++) {
    const u = i / total, t = curva.getTangentAt(u);
    q.setFromUnitVectors(eixo, t).multiply(q2.setFromAxisAngle(eixo, (i % 2 ? 1 : -1) * 0.7));
    malha.setMatrixAt(i, m.compose(curva.getPointAt(u), q, new THREE.Vector3(1, 0.72, 1)));
  }
  malha.castShadow = true;
  g.add(malha);
  if (longa) {
    const p = pts.reduce((a, b) => (b.y < a.y ? b : a));
    const placa = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 1.7, 6, 18), metal);
    placa.scale.z = 0.28;
    placa.position.set(p.x, p.y - 2.1, p.z + 0.35);
    placa.castShadow = true;
    g.add(placa);
  }
  return g;
}

/** Relógio, pulseira e anéis, no sistema do punho. */
export function noPunho(p: Personagem, lado: 1 | -1, raio: number, metal: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const { extras } = p.visual;
  if (lado === 1 && extras.includes('relogio')) {
    const couro = new THREE.MeshStandardMaterial({ color: '#2b1b12', roughness: 0.6 });
    const tira = new THREE.Mesh(new THREE.CylinderGeometry(raio + 0.3, raio + 0.3, 1.9, 40, 1, true), couro);
    couro.side = THREE.DoubleSide;
    const caixa = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.75, 40), metal);
    const mostrador = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshPhysicalMaterial({ color: '#12161d', roughness: 0.2, clearcoat: 1 }));
    caixa.rotation.z = -Math.PI / 2; caixa.position.x = raio + 0.45;
    mostrador.rotation.y = Math.PI / 2; mostrador.position.x = raio + 0.84;
    for (const [c, a] of [[0.8, 0.9], [1.15, -1.1]]) {
      const pt = new THREE.Mesh(new THREE.BoxGeometry(0.04, c, 0.11), metal);
      pt.position.set(raio + 0.87, (Math.cos(a) * c) / 2, (Math.sin(a) * c) / 2); pt.rotation.x = a;
      g.add(pt);
    }
    const tudo = new THREE.Group();
    tudo.add(tira, caixa, mostrador);
    g.add(tudo);
    g.position.y = 2.2;
  }
  if (lado === -1 && extras.includes('pulseira')) {
    const n = 24, contas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.44, 12, 10), new THREE.MeshPhysicalMaterial({ color: '#1d1512', roughness: 0.3, clearcoat: 0.6 }), n);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; contas.setMatrixAt(i, m.makeTranslation(Math.cos(a) * (raio + 0.4), 1.4 + Math.cos(a) * 0.35, Math.sin(a) * (raio + 0.4))); }
    const fina = new THREE.Mesh(new THREE.TorusGeometry(raio + 0.35, 0.13, 8, 48), metal);
    fina.rotation.set(Math.PI / 2, 0.16, 0); fina.position.y = 2.6;
    g.add(contas, fina);
  }
  return g;
}
export function aneis(lado: 1 | -1, metal: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  for (const [z, y, r] of lado === 1 ? [[1.1, -9.9, 0.98]] : [[2.95, -9.6, 0.95], [-0.72, -9.8, 0.94]]) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.17, 10, 30), metal);
    a.scale.z = 2; a.position.set(-0.52, y, z); a.rotation.set(Math.PI / 2, 0.16, 0);
    g.add(a);
  }
  return g;
}
