import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { aneis, corrente, naCabeca, noPunho } from './acessorios';
import { OLHO, formaDaCabeca, malhaDaCabeca, mesclar, olho, pelos, pintarRosto } from './cabeca';
import { cabelo } from './cabelo';
import { CABECA, CAIXA_MAO, baixo, corpo, mao, medidas, sapato, sobre, topo } from './corpo';
import { malhar, misturar, type Forma } from './malha';
import { metal, pele, tecido } from './materiais';
import type { Personagem } from './tipos';

export type Foco = 'corpo' | 'rosto';
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function soltar(o: THREE.Object3D) {
  o.traverse((x) => {
    const m = x as THREE.Mesh;
    m.geometry?.dispose();
    for (const mat of m.material ? [m.material].flat() : []) {
      (mat as THREE.MeshStandardMaterial).map?.dispose();
      mat.dispose();
    }
  });
}

/** Palco com o personagem. Só refaz as partes que mudaram. */
export class Cena {
  private r: THREE.WebGLRenderer;
  private cena = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 10, 1500);
  private giro: OrbitControls;
  private tudo = new THREE.Group();
  private cabeca = new THREE.Group();
  private palpebras: THREE.Object3D[] = [];
  private partes = new Map<string, { chave: string; grupo: THREE.Group }>();
  private quadro = 0;
  private observador: ResizeObserver;
  private escala = 1;
  private foco: Foco = 'corpo';
  private rumo: { pos: THREE.Vector3; alvo: THREE.Vector3 } | null = null;
  private visivel = true;
  private piscada = 2;
  private pedido: Personagem | null = null;
  private fila: Promise<void> | null = null;
  private destruida = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.r.toneMapping = THREE.NeutralToneMapping;
    this.r.toneMappingExposure = 0.95;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    const pm = new THREE.PMREMGenerator(this.r);
    this.cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.cena.environmentIntensity = 0.55;
    pm.dispose();

    const sol = new THREE.DirectionalLight('#fff6ec', 2.0);
    sol.position.set(130, 290, 260);
    sol.target.position.set(0, 100, 0);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -75, right: 75, top: 115, bottom: -115, near: 80, far: 640 });
    sol.shadow.normalBias = 0.5;
    sol.shadow.bias = -0.0012;
    sol.shadow.radius = 5;
    const contra = new THREE.DirectionalLight('#ffb58a', 1.7);
    contra.position.set(-190, 210, -210);
    const frio = new THREE.DirectionalLight('#a9c4ff', 0.6);
    frio.position.set(-220, 120, 140);
    this.cena.add(sol, sol.target, contra, frio);

    const pedra = new THREE.MeshStandardMaterial({ color: '#c9b692', roughness: 0.85 });
    const terra = new THREE.MeshStandardMaterial({ color: '#b4552f', roughness: 0.8 });
    const degraus: [number, number, number, THREE.Material][] = [[46, 3, -1.5, pedra], [51, 1.6, -3.8, terra], [57, 4, -6.6, pedra]];
    for (const [raio, alt, y, m] of degraus) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, alt, 72), m);
      d.position.y = y; d.receiveShadow = true;
      this.cena.add(d);
    }
    this.cabeca.position.set(0, CABECA.y, CABECA.z);
    this.cabeca.scale.setScalar(CABECA.escala);
    this.tudo.add(this.cabeca);
    this.cena.add(this.tudo);

    this.giro = new OrbitControls(this.camera, canvas);
    Object.assign(this.giro, { enablePan: false, enableDamping: true, dampingFactor: 0.08, minPolarAngle: 0.9, maxPolarAngle: 1.75 });
    // Na página, arrastar na vertical rola a tela; o personagem só gira de lado a lado.
    canvas.style.touchAction = 'pan-y';
    this.giro.enableZoom = false;
    this.giro.addEventListener('start', () => { this.rumo = null; });
    this.observador = new ResizeObserver(() => this.medir());
    this.observador.observe(canvas.parentElement!);
    document.addEventListener('visibilitychange', this.vista);
    this.medir();
    this.focar('corpo', true);
    this.animar(0);
  }

  private vista = () => { this.visivel = !document.hidden; };

  private medir() {
    const c = this.canvas.parentElement!;
    const w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    this.r.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.focar(this.foco, true);
  }

  focar(foco: Foco, ja = false) {
    this.foco = foco;
    const e = this.escala, tg = 2 * Math.tan((this.camera.fov * Math.PI) / 360);
    const [y, alt, larg] = foco === 'rosto' ? [160.5 * e, 42, 38] : [84 * Math.max(e, 0.94), 204 * Math.max(e, 0.94), 92];
    const dist = Math.max(alt / tg, larg / tg / this.camera.aspect);
    const alvo = new THREE.Vector3(0, y, 0);
    const dir = this.camera.position.clone().sub(this.giro.target);
    if (dir.lengthSq() < 1) dir.set(0.32, 0.05, 1);
    dir.y = Math.min(dir.y, dir.length() * 0.12);
    const pos = alvo.clone().addScaledVector(dir.normalize(), dist);
    Object.assign(this.giro, { minDistance: 40, maxDistance: 900 });
    if (ja || calmo()) { this.camera.position.copy(pos); this.giro.target.copy(alvo); this.giro.update(); this.rumo = null; }
    else this.rumo = { pos, alvo };
  }

  girar(graus: number) {
    const d = this.camera.position.clone().sub(this.giro.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), (graus * Math.PI) / 180);
    this.rumo = { pos: this.giro.target.clone().add(d), alvo: this.giro.target.clone() };
    if (calmo()) { this.camera.position.copy(this.rumo.pos); this.rumo = null; }
  }

  private animar = (ms: number) => {
    this.quadro = requestAnimationFrame(this.animar);
    if (this.visivel) this.desenhar(ms / 1000);
  };

  desenhar(s: number) {
    if (this.rumo) {
      this.camera.position.lerp(this.rumo.pos, 0.13);
      this.giro.target.lerp(this.rumo.alvo, 0.13);
      if (this.camera.position.distanceTo(this.rumo.pos) < 0.3) this.rumo = null;
    }
    if (!calmo()) {
      this.cabeca.rotation.set(Math.sin(s * 0.9) * 0.008, Math.sin(s * 0.45) * 0.035, Math.sin(s * 0.6) * 0.008);
      if (s > this.piscada + 0.17) this.piscada = s + 2.2 + ((s * 7919) % 3.4);
      const f = s > this.piscada ? Math.sin(((s - this.piscada) / 0.17) * Math.PI) : 0;
      for (const p of this.palpebras) p.rotation.x = misturar(-1.25, 0.32, f);
    }
    this.giro.update();
    this.r.render(this.cena, this.camera);
  }

  private async parte(nome: string, dep: unknown, pai: THREE.Object3D, fazer: (g: THREE.Group) => void) {
    const chave = JSON.stringify(dep);
    const antes = this.partes.get(nome);
    if (antes?.chave === chave) return;
    // deixa a tela respirar entre uma parte e outra
    await new Promise((r) => setTimeout(r));
    if (this.destruida) return;
    if (antes) { antes.grupo.removeFromParent(); soltar(antes.grupo); }
    const grupo = new THREE.Group();
    fazer(grupo);
    grupo.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = o.userData.semSombra !== true; o.receiveShadow = true; } });
    pai.add(grupo);
    this.partes.set(nome, { chave, grupo });
  }

  /** Monta o personagem. Se chegar outro pedido no meio, termina com o mais novo. */
  montar(p: Personagem): Promise<void> {
    this.pedido = p;
    this.fila ??= (async () => {
      try {
        while (this.pedido && !this.destruida) {
          const atual = this.pedido;
          this.pedido = null;
          await this.refazer(atual);
        }
      } finally { this.fila = null; }
    })();
    return this.fila;
  }

  private async refazer(p: Personagem) {
    const { tracos: t, visual: v } = p;
    const k = medidas(t);
    const { cabeca, cranio } = formaDaCabeca(t);
    const face = [t.rosto, t.queixo, t.nariz, t.labios, t.olhos];
    const bone = v.extras.includes('bone');
    const M = (geo: THREE.BufferGeometry, mat: THREE.Material) => new THREE.Mesh(geo, mat);

    await this.parte('rosto', [face, t.pele, t.corCabelo, t.barba, t.barbaForca, t.penteado === 'raspado'], this.cabeca, (g) => {
      g.add(M(malhaDaCabeca(cabeca), pele(pintarRosto(t, cabeca), t.pele)));
    });
    await this.parte('pelos', [face, t.corCabelo, t.barba, t.barbaForca, t.sobrancelha], this.cabeca, (g) => {
      const m = M(pelos(t, cabeca), new THREE.MeshStandardMaterial({ color: t.corCabelo, roughness: 0.6 }));
      m.userData.semSombra = true;
      g.add(m);
    });
    await this.parte('olhos', [t.corOlhos, t.pele, t.rosto], this.cabeca, (g) => {
      this.palpebras = [];
      const { geo, tx } = olho(t.corOlhos);
      const larg = 1 + (t.rosto - 0.5) * 0.16;
      for (const s of [-1, 1]) {
        const o = M(geo, new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03 }));
        const lugar = new THREE.Vector3(s * OLHO.x * larg, OLHO.y, OLHO.z);
        o.position.copy(lugar); o.rotation.y = -s * 0.03;
        const pal = M(new THREE.SphereGeometry(OLHO.r + 0.07, 30, 16, 0, Math.PI, 0, Math.PI / 2), pele(null, mesclar(t.pele, '#3a1c14', 0.12)));
        (pal.material as THREE.Material).side = THREE.DoubleSide;
        pal.position.copy(lugar); pal.rotation.x = -1.25;
        this.palpebras.push(pal);
        g.add(o, pal);
      }
    });
    await this.parte('cabelo', [face, t.textura, t.penteado, t.comprimento, t.volume, t.corCabelo, bone], this.cabeca, (g) => {
      const c = cabelo(t, cabeca, cranio, bone);
      if (!c) return;
      const fios = M(c.mechas, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, specularIntensity: 0.8, sheen: 0.3, sheenRoughness: 0.4, sheenColor: new THREE.Color(mesclar(t.corCabelo, '#c79a70', 0.4)) }));
      fios.userData.semSombra = true;
      g.add(fios);
      g.add(M(c.base, new THREE.MeshStandardMaterial({ color: mesclar(t.corCabelo, '#000000', 0.45), roughness: 0.95 })));
    });
    await this.parte('na-cabeca', [face, v.piercings, v.oculos, v.metal, bone, bone && [v.sobre, v.corSobre, v.corBaixo]], this.cabeca, (g) => g.add(naCabeca(p, cabeca, cranio, metal(v.metal))));

    const med = [t.porte, t.musculo];
    await this.parte('corpo', [med, t.pele], this.tudo, (g) => {
      g.add(M(malhar(corpo(k), { min: [-34, 5, -18], max: [34, 151, 18] }, 1), pele(null, t.pele)));
    });
    await this.parte('maos', [med, t.pele], this.tudo, (g) => {
      const geo = malhar(mao, CAIXA_MAO, 0.36);
      for (const s of [1, -1] as const) g.add(this.noPulso(k, s, M(geo, pele(null, t.pele))));
    });
    const PT = topo(k, v), PS = sobre(k, v), PB = baixo(k, v);
    const tecTopo = { camiseta: 'algodao', larga: 'algodao', regata: 'algodao', polo: 'trico', moletom: 'algodao' }[v.topo];
    await this.parte('topo', [med, v.topo, v.corTopo, v.sobre !== 'nada'], this.tudo, (g) => g.add(M(malhar(PT.forma, PT.caixa, PT.passo), tecido(tecTopo, v.corTopo))));
    await this.parte('sobre', [med, v.sobre, v.corSobre, v.tecidoSobre, v.sobre !== 'nada' && v.topo], this.tudo, (g) => {
      if (PS) g.add(M(malhar(PS.forma, PS.caixa, PS.passo), tecido(v.tecidoSobre, v.corSobre)));
    });
    await this.parte('baixo', [med, v.baixo, v.corBaixo, v.tecidoBaixo], this.tudo, (g) => g.add(M(malhar(PB.forma, PB.caixa, PB.passo), tecido(v.tecidoBaixo, v.corBaixo))));
    await this.parte('sapatos', [v.sapato, v.corSapato], this.tudo, (g) => {
      const s = sapato(v.sapato);
      const cima = malhar(s.cima.forma, s.cima.caixa, s.cima.passo), sola = malhar(s.sola.forma, s.sola.caixa, s.sola.passo);
      const claro = new THREE.Color(v.corSapato).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6;
      const matSola = new THREE.MeshStandardMaterial({ color: v.sapato === 'tenis' ? (claro ? '#e6dfd2' : '#efe9dd') : '#1a130f', roughness: 0.8 });
      for (const l of [1, -1]) {
        const pe = new THREE.Group();
        pe.add(M(cima, tecido(v.sapato === 'tenis' ? 'algodao' : 'couro', v.corSapato)), M(sola, matSola));
        pe.position.set(l * k.T[0], 0, k.T[2] + 1.8); pe.scale.set(l * 1.1, 1.06, 1.1); pe.rotation.y = l * 0.17;
        g.add(pe);
      }
    });
    await this.parte('corrente', [med, v.corrente, v.metal, v.corrente !== 'nenhuma' && [v.topo, v.sobre !== 'nada']], this.tudo, (g) => {
      const c = corpo(k);
      const fora: Forma = (x, y, z) => Math.min(c(x, y, z), PT.forma(x, y, z));
      g.add(corrente(v.corrente, fora, metal(v.metal)));
    });
    await this.parte('nas-maos', [med, v.extras.filter((e) => e !== 'bone'), v.metal], this.tudo, (g) => {
      for (const s of [1, -1] as const) {
        const m = metal(v.metal), d = new THREE.Group();
        d.add(noPunho(p, s, k.braco.c, m));
        if (v.extras.includes('aneis')) d.add(aneis(s, m));
        g.add(this.noPulso(k, s, d));
      }
    });
    const e = t.altura / 175;
    this.tudo.scale.setScalar(e);
    if (e !== this.escala) { this.escala = e; this.focar(this.foco); }
  }

  /** Leva algo do sistema do punho para o lugar certo no corpo. */
  private noPulso(k: ReturnType<typeof medidas>, lado: 1 | -1, o: THREE.Object3D) {
    const g = new THREE.Group();
    const dir = new THREE.Vector3(k.P[0] - k.C[0], k.P[1] - k.C[1], k.P[2] - k.C[2]).normalize();
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.lerp(new THREE.Vector3(0, -1, 0), 0.4).normalize());
    o.position.set(k.P[0], k.P[1], k.P[2]);
    g.add(o); g.scale.x = lado;
    return g;
  }

  /** Retrato do jeito que está na tela, em PNG, com a largura pedida. */
  foto(largura = 0): string {
    this.r.render(this.cena, this.camera);
    if (!largura) return this.canvas.toDataURL('image/png');
    // recorta o meio, no formato de um corpo em pé
    const { width: w, height: h } = this.canvas;
    const lc = Math.min(w, h * 0.5), c = document.createElement('canvas');
    c.width = largura; c.height = Math.round((largura * h) / lc);
    c.getContext('2d')!.drawImage(this.canvas, (w - lc) / 2, 0, lc, h, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }

  /** Fotografa vários visuais, de frente e de corpo inteiro, e volta para o personagem de antes. */
  async comparar(lista: Personagem[], volta: Personagem, largura: number): Promise<string[]> {
    const { foco } = this, pos = this.camera.position.clone(), alvo = this.giro.target.clone();
    const fotos: string[] = [];
    for (const p of lista) {
      await this.montar(p);
      if (this.destruida) return fotos;
      this.camera.position.set(this.giro.target.x + 90, this.giro.target.y, this.giro.target.z + 300);
      this.focar('corpo', true);
      fotos.push(this.foto(largura));
    }
    await this.montar(volta);
    this.foco = foco;
    this.camera.position.copy(pos); this.giro.target.copy(alvo); this.rumo = null;
    return fotos;
  }

  destruir() {
    this.destruida = true;
    cancelAnimationFrame(this.quadro);
    this.observador.disconnect();
    document.removeEventListener('visibilitychange', this.vista);
    this.giro.dispose();
    soltar(this.cena);
    this.cena.environment?.dispose();
    this.r.dispose();
  }
}
