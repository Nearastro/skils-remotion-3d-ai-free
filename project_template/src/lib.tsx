import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const OUTLINE = '#3B2F2F';

let _grad: THREE.DataTexture | null = null;
export const gradientMap = () => {
  if (_grad) return _grad;
  const t = new THREE.DataTexture(new Uint8Array([120, 196, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  _grad = t;
  return t;
};

let _gradM: THREE.DataTexture | null = null;
/** matte toon ramp: soft 3 bands, no blown-out top band (no plastic shine) */
export const gradientMapMatte = () => {
  if (_gradM) return _gradM;
  const t = new THREE.DataTexture(new Uint8Array([215, 255]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  _gradM = t;
  return t;
};

// deterministic hash -> [0,1)
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const V = (...p: number[]) => {
  const out: THREE.Vector2[] = [];
  for (let i = 0; i < p.length; i += 2) out.push(new THREE.Vector2(p[i], p[i + 1]));
  return out;
};
// lathe profiles (x = radius, y = height). Index referenced by geo('lathe', idx, phiStart, phiLen)
const smooth = (pts: THREE.Vector2[]) => new THREE.SplineCurve(pts).getPoints(48);
const RAW_LATHES: THREE.Vector2[][] = [
  // 0: hijab shell, dome + sides, front opened by phiStart/phiLen
  V(0.53, -0.2, 0.51, 0.02, 0.47, 0.24, 0.37, 0.4, 0.2, 0.47, 0.001, 0.48),
  // 1: hijab cape over shoulders and chest
  V(0.53, -0.64, 0.5, -0.45, 0.42, -0.3, 0.3, -0.2),
  // 2: poncho hood shell (slightly larger, hugging)
  V(0.53, -0.32, 0.55, -0.2, 0.54, 0.02, 0.5, 0.24, 0.41, 0.41, 0.24, 0.49, 0.001, 0.5),
];
export const LATHES: THREE.Vector2[][] = RAW_LATHES.map(smooth);

const geoCache = new Map<string, THREE.BufferGeometry>();
export const geo = (kind: string, ...a: number[]) => {
  const key = kind + a.join(',');
  let g = geoCache.get(key);
  if (g) return g;
  switch (kind) {
    case 'box': g = new THREE.BoxGeometry(a[0], a[1], a[2]); break;
    case 'rbox': g = new RoundedBoxGeometry(a[0], a[1], a[2], 3, a[3] ?? 0.06); break;
    case 'cyl': g = new THREE.CylinderGeometry(a[0], a[1], a[2], a[3] ?? 20); break;
    case 'sph': g = new THREE.SphereGeometry(a[0], 20, 14); break;
    case 'cap': g = new THREE.CapsuleGeometry(a[0], a[1], 6, 14); break;
    case 'lathe': g = new THREE.LatheGeometry(LATHES[a[0]], 48, a[1], a[2]); break;
    case 'torus': g = new THREE.TorusGeometry(a[0], a[1], 8, 24); break;
    case 'cone': g = new THREE.ConeGeometry(a[0], a[1], a[2] ?? 20); break;
    default: g = new THREE.BoxGeometry(1, 1, 1);
  }
  geoCache.set(key, g);
  return g;
};

type OProps = {
  g: THREE.BufferGeometry;
  color: string;
  pos?: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number] | number;
  outline?: number; // scale of outline hull, 0 disables
  emissive?: string;
  opacity?: number;
  double?: boolean;
  noShadow?: boolean;
  matte?: boolean;
  surface?: SurfaceKind;
  surfaceSeed?: number;
  children?: React.ReactNode;
};

const outlineMat = new THREE.MeshBasicMaterial({color: OUTLINE, side: THREE.BackSide});

/** Toon mesh with inverted-hull outline. */
export const OMesh: React.FC<OProps> = ({g, color, pos, rot, scale, outline = 1.035, emissive, opacity, double, noShadow, matte, surface = 'generic', surfaceSeed = 17, children}) => {
  const mat = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        color,
        map: surface === 'none' ? undefined : proceduralSurfaceTexture(surface, surfaceSeed),
        gradientMap: matte ? gradientMapMatte() : gradientMap(),
        emissive: emissive ?? '#000000',
        transparent: opacity !== undefined && opacity < 1,
        opacity: opacity ?? 1,
        side: double ? THREE.DoubleSide : THREE.FrontSide,
      }),
    [color, emissive, opacity, double, matte, surface, surfaceSeed]
  );
  return (
    <group position={pos} rotation={rot as any} scale={scale as any}>
      <mesh geometry={g} material={mat} castShadow={!noShadow} receiveShadow />
      {outline > 0 ? <mesh geometry={g} material={outlineMat} scale={outline} /> : null}
      {children}
    </group>
  );
};

export const Toon: React.FC<{color: string; opacity?: number; emissive?: string}> = ({color, opacity, emissive}) => {
  const m = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        color,
        gradientMap: gradientMap(),
        transparent: opacity !== undefined && opacity < 1,
        opacity: opacity ?? 1,
        emissive: emissive ?? '#000',
      }),
    [color, opacity, emissive]
  );
  return <primitive object={m} attach="material" />;
};

/** soft oval contact shadow */
let _shadowTex: THREE.CanvasTexture | null = null;
const shadowTex = () => {
  if (_shadowTex) return _shadowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(0,0,0,0.9)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 128, 128);
  _shadowTex = new THREE.CanvasTexture(c);
  return _shadowTex;
};
export const ContactShadow: React.FC<{pos: [number, number, number]; size: [number, number]; opacity?: number}> = ({
  pos,
  size,
  opacity = 0.3,
}) => (
  <mesh position={[pos[0], pos[1] + 0.004, pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={shadowTex()} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

/** checker texture for tablecloth */
let _checker: THREE.CanvasTexture | null = null;
export const checkerTex = (repeat = 6) => {
  if (!_checker) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    x.fillStyle = '#D8DEC9';
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#9FB191';
    x.fillRect(0, 0, 64, 64);
    x.fillRect(64, 64, 64, 64);
    _checker = new THREE.CanvasTexture(c);
    _checker.wrapS = _checker.wrapT = THREE.RepeatWrapping;
    _checker.magFilter = THREE.NearestFilter;
    _checker.colorSpace = THREE.SRGBColorSpace;
  }
  const t = _checker.clone();
  t.needsUpdate = true;
  t.repeat.set(repeat, repeat * 0.56);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

export const canvasTexture = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export type SurfaceKind = 'generic' | 'wood' | 'concrete' | 'metal' | 'fabric' | 'asphalt' | 'skin' | 'hair' | 'none';
const _surfaceTextures = new Map<string, THREE.CanvasTexture>();

/** Deterministic, tileable micro-surface maps. Seed is stable; never uses Math.random(). */
export const proceduralSurfaceTexture = (kind: SurfaceKind = 'generic', seed = 17) => {
  const key = `${kind}:${seed}`;
  const cached = _surfaceTextures.get(key);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(128, 128);
  const strength = kind === 'skin' ? 3 : kind === 'hair' ? 5 : kind === 'fabric' ? 12 : 9;
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const n = hash(seed + x * 17.13 + y * 71.91);
      const v = Math.max(0, Math.min(255, 250 - Math.round(n * strength)));
      const i = (y * 128 + x) * 4;
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = 'rgba(90,75,60,0.10)';
  ctx.fillStyle = 'rgba(90,75,60,0.08)';
  if (kind === 'wood') {
    for (let i = 0; i < 14; i++) {
      const y = (i * 19 + seed * 7) % 128;
      ctx.beginPath(); ctx.moveTo(0, y);
      ctx.bezierCurveTo(38, y - 5, 86, y + 6, 128, y - 2); ctx.stroke();
    }
  } else if (kind === 'concrete' || kind === 'asphalt') {
    for (let i = 0; i < 95; i++) {
      const x = Math.floor(hash(seed + i * 3.1) * 128);
      const y = Math.floor(hash(seed + i * 9.7) * 128);
      const r = 0.5 + hash(seed + i * 5.3) * (kind === 'asphalt' ? 2.3 : 1.5);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'fabric') {
    for (let i = 0; i < 128; i += 4) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
    }
  } else if (kind === 'metal') {
    for (let i = 0; i < 18; i++) {
      const x = Math.floor(hash(seed + i * 4.2) * 128);
      const y = Math.floor(hash(seed + i * 8.4) * 128);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 5 + hash(i + seed) * 18, y - 1); ctx.stroke();
    }
  } else if (kind === 'hair') {
    for (let i = 0; i < 32; i++) {
      const x = (i * 13 + seed) % 128;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 5, 128); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.needsUpdate = true;
  _surfaceTextures.set(key, tex);
  return tex;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const lerp3 = (a: number[], b: number[], t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
