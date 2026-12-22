import * as THREE from 'three';
import type { Visual } from './tipos';

/** Trama de cada tecido, desenhada no próprio material: relevo e variação de cor, sem imagem para baixar. */
const TRAMA: Record<string, { altura: string; forca: number; tom: number; aspereza: number; brilho?: number }> = {
  algodao: { altura: 'sin(p.x*26.)*sin(p.y*26.)*.5+sin(p.z*26.)*.3', forca: 0.05, tom: 0.05, aspereza: 0.92 },
  jeans: { altura: 'sin((p.x+p.z+p.y*1.6)*15.)', forca: 0.12, tom: 0.16, aspereza: 0.88 },
  couro: { altura: 'sin(p.x*7.+2.*sin(p.y*5.))*sin(p.y*8.+2.*sin(p.z*6.))', forca: 0.035, tom: 0.05, aspereza: 0.4, brilho: 0.35 },
  linho: { altura: 'sin(p.y*17.+sin(p.x*3.))*.6+sin(p.x*17.+sin(p.y*2.))*.6', forca: 0.1, tom: 0.12, aspereza: 0.95 },
  trico: { altura: 'abs(sin(atan(p.x,p.z)*62.))*1.4+sin(p.y*9.)*.25', forca: 0.4, tom: 0.2, aspereza: 0.95 },
};

export function tecido(tipo: string, cor: string) {
  const t = TRAMA[tipo] ?? TRAMA.algodao;
  const m = new THREE.MeshPhysicalMaterial({ color: cor, roughness: t.aspereza, metalness: 0, side: THREE.DoubleSide });
  if (t.brilho) { m.clearcoat = t.brilho; m.clearcoatRoughness = 0.4; }
  else { m.sheen = 0.25; m.sheenRoughness = 0.8; m.sheenColor = new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), 0.4); }
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTrama;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTrama = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vTrama;
        float trama(vec3 p){ return ${t.altura}; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float some = clamp(1.4 - length(fwidth(vTrama)) * 9., 0., 1.);
        diffuseColor.rgb *= 1. - ${t.tom.toFixed(3)} * (.5 - .5 * trama(vTrama)) * some
          - .05 * (.5 + .5 * sin(vTrama.x*.31 + 2.*sin(vTrama.y*.17)) * sin(vTrama.y*.23 + vTrama.z*.3));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        // a malha é fechada: um triângulo virado é só uma lasca, e não o avesso
        normal *= faceDirection;
        { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
          float h = trama(vTrama) * ${t.forca.toFixed(3)} * some * .12;
          vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
          float det = dot(dx, r1);
          vec3 torto = abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
          if (dot(torto, torto) > 1e-10) normal = normalize(torto); }`);
  };
  m.customProgramCacheKey = () => `tecido-${tipo}`;
  return m;
}

export function metal(tipo: Visual['metal']) {
  return new THREE.MeshStandardMaterial({
    color: { prata: '#d9dce0', dourado: '#d8a848', preto: '#26262a' }[tipo], metalness: 1, roughness: tipo === 'preto' ? 0.35 : 0.2,
  });
}

export function pele(mapa: THREE.Texture | null, cor: string) {
  const m = new THREE.MeshPhysicalMaterial({ color: mapa ? '#ffffff' : cor, map: mapa, roughness: 0.56, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(cor).lerp(new THREE.Color('#ff7a55'), 0.45) });
  // A luz passa um pouco pela pele: a beirada da sombra fica quente, e não cinza.
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      { float l = dot(reflectedLight.directDiffuse, vec3(.33)) / max(dot(diffuseColor.rgb, vec3(.33)), .05);
        outgoingLight += diffuseColor.rgb * vec3(.20, .055, .03) * mix(.6, 1., smoothstep(0., .12, l)) * (1. - smoothstep(.12, .5, l)); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'pele';
  return m;
}
