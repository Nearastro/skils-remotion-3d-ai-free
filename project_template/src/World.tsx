import React, {useMemo, useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {OMesh, geo, ContactShadow, checkerTex, canvasTexture, hash, Toon} from './lib';

/* ------------------------------------------------------------------ props */

export const Table: React.FC = () => {
  const tex = useMemo(() => checkerTex(8), []);
  return (
    <group>
      <OMesh g={geo('rbox', 1.7, 0.06, 0.95, 0.02)} color="#8A5A3B" pos={[0, 0.72, 0]} surface="wood" />
      <mesh position={[0, 0.755, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.76, 1.0]} />
        <meshToonMaterial map={tex} gradientMap={undefined as any} />
      </mesh>
      <OMesh g={geo('box', 1.78, 0.09, 1.02)} color="#CBD4B9" pos={[0, 0.7, 0]} outline={0} />
      {[[-0.78, -0.42], [0.78, -0.42], [-0.78, 0.42], [0.78, 0.42]].map(([x, z], i) => (
        <OMesh key={i} g={geo('box', 0.07, 0.68, 0.07)} color="#7A4F34" pos={[x, 0.34, z]} surface="wood" />
      ))}
      <ContactShadow pos={[0, 0, 0]} size={[2.2, 1.5]} opacity={0.22} />
    </group>
  );
};

export const Chair: React.FC<{pos: [number, number, number]; rotY?: number}> = ({pos, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <OMesh g={geo('rbox', 0.5, 0.06, 0.5, 0.02)} color="#9B6A45" pos={[0, 0.26, 0]} surface="wood" />
    <OMesh g={geo('rbox', 0.5, 0.4, 0.05, 0.02)} color="#9B6A45" pos={[0, 0.5, -0.24]} surface="wood" />
    {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map(([x, z], i) => (
      <OMesh key={i} g={geo('box', 0.05, 0.25, 0.05)} color="#7A4F34" pos={[x, 0.125, z]} surface="wood" />
    ))}
  </group>
);

const moneyTex = () =>
  canvasTexture(256, 120, (c) => {
    c.fillStyle = '#D64545';
    c.fillRect(0, 0, 256, 120);
    c.strokeStyle = 'rgba(255,255,255,0.25)';
    c.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      c.beginPath();
      c.ellipse(120, 60, 20 + i * 5, 14 + i * 3, 0, 0, 7);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.beginPath();
    c.arc(80, 62, 28, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.font = 'bold 34px Oswald, sans-serif';
    c.fillText('100.000', 120, 52);
    c.font = 'bold 22px Oswald, sans-serif';
    c.fillText('RUPIAH', 12, 28);
    c.fillText('100.000', 150, 100);
    c.strokeStyle = '#8f2b2b';
    c.lineWidth = 6;
    c.strokeRect(0, 0, 256, 120);
  });

export const MoneyStack: React.FC<{pos: [number, number, number]; n?: number; spread?: number; bounce?: number; scale?: number}> = ({
  pos,
  n = 4,
  spread = 1,
  bounce = 0,
  scale = 1,
}) => {
  const t = useMemo(() => moneyTex(), []);
  return (
    <group position={pos} scale={scale}>
      {Array.from({length: n}).map((_, i) => (
        <mesh
          key={i}
          position={[i * 0.05 * spread, 0.004 + i * 0.002 + bounce * (i % 2 ? 1 : 0.6), i * 0.03 * spread - 0.04]}
          rotation={[-Math.PI / 2, 0, (i - n / 2) * 0.13 * spread]}
        >
          <planeGeometry args={[0.16, 0.075]} />
          <meshBasicMaterial map={t} />
        </mesh>
      ))}
    </group>
  );
};

export const NotePaper: React.FC<{pos: [number, number, number]; rot?: number; text: string[]; w?: number}> = ({pos, rot = 0, text, w = 0.2}) => {
  const t = useMemo(
    () =>
      canvasTexture(320, 200, (c) => {
        c.fillStyle = '#FBF6EA';
        c.fillRect(0, 0, 320, 200);
        c.fillStyle = '#3a3030';
        c.font = 'italic 25px Lora, serif';
        text.forEach((s, i) => c.fillText(s, 20, 75 + i * 44));
      }),
    [text.join('|')]
  );
  return (
    <mesh position={pos} rotation={[-Math.PI / 2 + 0.04, 0, rot]}>
      <planeGeometry args={[w, w * 0.625]} />
      <meshBasicMaterial map={t} />
    </mesh>
  );
};

export const MartabakBox: React.FC<{pos: [number, number, number]; rotY?: number; plastic?: number; wrapT?: number}> = ({
  pos,
  rotY = 0,
  plastic = 0,
  wrapT = 0,
}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <OMesh g={geo('rbox', 0.36, 0.09, 0.36, 0.02)} color="#D9A56B" pos={[0, 0.045, 0]} />
    <OMesh g={geo('rbox', 0.38, 0.03, 0.38, 0.01)} color="#C4864A" pos={[0, 0.105, 0]} />
    <OMesh g={geo('box', 0.07, 0.034, 0.39)} color="#E24A3B" pos={[0, 0.108, 0]} outline={0} />
    {plastic > 0 ? (
      <group>
        <OMesh g={geo('rbox', 0.41, 0.07 + 0.12 * Math.min(plastic, 1), 0.41, 0.04)} color="#F2F7FA" pos={[0, 0.09, 0]} opacity={0.2} outline={0} noShadow />
        {plastic > 1 ? <OMesh g={geo('rbox', 0.44, 0.2, 0.44, 0.05)} color="#F2F7FA" pos={[0, 0.1, 0]} opacity={0.16} outline={0} noShadow /> : null}
        <OMesh g={geo('box', 0.035, 0.012, 0.44)} color="#D9423A" pos={[0, 0.2, 0]} outline={0} noShadow />
        <OMesh g={geo('box', 0.44, 0.012, 0.035)} color="#D9423A" pos={[0, 0.2, 0]} outline={0} noShadow />
      </group>
    ) : null}
  </group>
);

const Wisps: React.FC<{frame: number}> = ({frame}) => {
  const geos = useMemo(() => {
    return [0, 1, 2].map((i) => {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 14; k++) {
        const y = k / 14;
        const amp = 0.012 + y * 0.05;
        pts.push(new THREE.Vector3((i - 1) * 0.028 + Math.sin(y * 9 + frame * 0.07 + i * 2.1) * amp, 0.15 + y * 0.42, Math.cos(y * 7 + frame * 0.05 + i) * amp * 0.5));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.0035, 5, false);
    });
  }, [frame]);
  React.useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  return (
    <group>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color="#F4F1EC" transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

export const CoffeeGlass: React.FC<{pos: [number, number, number]; frame: number}> = ({pos, frame}) => (
  <group position={pos}>
    <OMesh g={geo('cyl', 0.1, 0.1, 0.012, 20)} color="#EFEAE0" pos={[0, 0.006, 0]} outline={1.05} />
    <OMesh g={geo('cyl', 0.052, 0.042, 0.13, 18)} color="#E8F0F2" pos={[0, 0.075, 0]} opacity={0.45} outline={1.04} />
    <mesh position={[0, 0.07, 0]}>
      <cylinderGeometry args={[0.046, 0.04, 0.1, 18]} />
      <meshToonMaterial color="#2a1a14" />
    </mesh>
    <Wisps frame={frame} />
  </group>
);

export const Umbrella: React.FC<{pos: [number, number, number]; rotY?: number}> = ({pos, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <OMesh g={geo('cap', 0.05, 0.5)} color="#35508A" rot={[0, 0, Math.PI / 2]} outline={1.1} />
    <OMesh g={geo('cyl', 0.04, 0.04, 0.12, 10)} color="#F2C14E" pos={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} outline={1.1} scale={[1, 1.01, 1]}>
    </OMesh>
    <OMesh g={geo('cap', 0.02, 0.16)} color="#2b2a2f" pos={[-0.37, -0.03, 0]} rot={[0, 0, Math.PI / 2]} outline={1.15} />
    <OMesh g={geo('cyl', 0.012, 0.012, 0.12, 8)} color="#2b2a2f" pos={[-0.48, -0.08, 0]} outline={1.2} />
  </group>
);

const plateTex = () =>
  canvasTexture(256, 96, (c) => {
    c.fillStyle = '#111';
    c.fillRect(0, 0, 256, 96);
    c.fillStyle = '#fff';
    c.font = 'bold 54px Oswald, sans-serif';
    c.textAlign = 'center';
    c.fillText('B 4217 RK', 128, 66);
  });

let _glow: THREE.CanvasTexture | null = null;
const glowTex = () => {
  if (_glow) return _glow;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,232,150,0.9)');
  g.addColorStop(1, 'rgba(255,232,150,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c);
  return _glow;
};
export const Scooter: React.FC<{pos: [number, number, number]; rotY?: number; wheel?: number; lightOn?: boolean; bounce?: number; children?: React.ReactNode}> = ({
  pos,
  rotY = 0,
  wheel = 0,
  lightOn = true,
  bounce = 0,
  children,
}) => {
  const plate = useMemo(() => plateTex(), []);
  const red = '#C93B3B';
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <ContactShadow pos={[0, 0, 0]} size={[1.9, 0.7]} opacity={0.3} />
      <group position={[0, bounce, 0]}>
      {[[0.62, 0.26], [-0.55, 0.24]].map(([x, r], i) => (
        <group key={i} position={[x, r, 0]} rotation={[0, 0, -wheel]}>
          <OMesh g={geo('cyl', r, r, 0.1, 22)} color="#2c2a30" rot={[Math.PI / 2, 0, 0]} outline={1.06} />
          <OMesh g={geo('cyl', r * 0.55, r * 0.55, 0.12, 16)} color="#E6E1D8" rot={[Math.PI / 2, 0, 0]} outline={1.04} />
          <mesh position={[r * 0.3, 0, 0.065]}>
            <boxGeometry args={[0.05, 0.05, 0.01]} />
            <meshBasicMaterial color="#8a8a92" />
          </mesh>
        </group>
      ))}
      <OMesh g={geo('rbox', 0.55, 0.05, 0.4, 0.02)} color="#3a3a42" pos={[0.12, 0.28, 0]} />
      <OMesh g={geo('rbox', 0.74, 0.46, 0.42, 0.14)} color={red} pos={[-0.42, 0.5, 0]} />
      <OMesh g={geo('rbox', 0.13, 0.7, 0.4, 0.06)} color={red} pos={[0.4, 0.6, 0]} rot={[0, 0, -0.15]} />
      <OMesh g={geo('rbox', 0.62, 0.1, 0.34, 0.04)} color="#262228" pos={[-0.3, 0.8, 0]} />
      <OMesh g={geo('cap', 0.025, 0.55)} color="#262228" pos={[0.5, 1.0, 0]} rot={[Math.PI / 2, 0, 0]} outline={1.2} />
      <OMesh g={geo('cap', 0.03, 0.55)} color="#D9D6D0" pos={[0.56, 0.62, 0]} rot={[0, 0, -0.2]} outline={1.15} />
      <OMesh g={geo('sph', 0.1)} color={lightOn ? '#FFF2B2' : '#CFC9B0'} emissive={lightOn ? '#FFE98A' : '#000'} pos={[0.64, 1.0, 0]} outline={1.1} />
      {lightOn ? (
        <pointLight position={[0.9, 0.95, 0]} color="#FFF2B2" intensity={5} distance={3.5} decay={2} />
      ) : null}
      <mesh position={[0.485, 0.5, 0]} rotation={[0, Math.PI / 2, -0.15]}>
        <planeGeometry args={[0.2, 0.075]} />
        <meshBasicMaterial map={plate} />
      </mesh>
      {children}
      </group>
      {lightOn ? (
        <mesh position={[1.6, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 0.8, 1]}>
          <circleGeometry args={[1, 28]} />
          <meshBasicMaterial map={glowTex()} transparent opacity={0.5} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/* ------------------------------------------------------------------ rain */

export const Rain: React.FC<{frame: number; count?: number; area?: [number, number, number, number]; opacity?: number; speed?: number}> = ({
  frame,
  count = 340,
  area = [-7, 7, -6, 8],
  opacity = 0.55,
  speed = 0.5,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: area[0] + hash(i + 1) * (area[1] - area[0]),
        z: area[2] + hash(i + 77) * (area[3] - area[2]),
        o: hash(i + 301) * 9,
        l: 0.5 + hash(i + 17) * 0.7,
      })),
    [count, area.join(',')]
  );
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const H = 7;
    seeds.forEach((s, i) => {
      const y = H - ((frame * speed + s.o * 1.7) % H);
      d.position.set(s.x - y * 0.18, y, s.z);
      d.rotation.set(0, 0, 0.18);
      d.scale.set(1, s.l, 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [frame, seeds, speed]);
  return (
    <instancedMesh ref={ref} args={[undefined as any, undefined as any, count]} frustumCulled={false}>
      <cylinderGeometry args={[0.006, 0.006, 0.9, 4]} />
      <meshBasicMaterial color="#DDE6F5" transparent opacity={opacity} depthWrite={false} />
    </instancedMesh>
  );
};

export const Ripples: React.FC<{frame: number; y?: number; area?: [number, number, number, number]; count?: number}> = ({
  frame,
  y = 0.012,
  area = [-5, 5, 0.8, 6],
  count = 22,
}) => {
  const items = [];
  for (let i = 0; i < count; i++) {
    const cyc = 10;
    const off = Math.floor(hash(i + 9) * cyc);
    const k = Math.floor((frame + off) / cyc);
    const p = ((frame + off) % cyc) / cyc;
    const x = area[0] + hash(i * 3 + k * 17) * (area[1] - area[0]);
    const z = area[2] + hash(i * 5 + k * 29 + 3) * (area[3] - area[2]);
    items.push(
      <mesh key={i} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} scale={0.2 + p * 0.9}>
        <ringGeometry args={[0.1, 0.13, 14]} />
        <meshBasicMaterial color="#DDE6F5" transparent opacity={0.6 * (1 - p)} depthWrite={false} />
      </mesh>
    );
  }
  return <group>{items}</group>;
};

/* ------------------------------------------------------------ environments */

const tileTex = () => {
  const t = canvasTexture(128, 128, (c) => {
    c.fillStyle = '#E9E3D6';
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = '#CFC8B8';
    c.lineWidth = 3;
    c.strokeRect(0, 0, 128, 128);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 8);
  return t;
};
const backsplashTex = () => {
  const t = canvasTexture(128, 64, (c) => {
    c.fillStyle = '#F2F2EE';
    c.fillRect(0, 0, 128, 64);
    c.fillStyle = '#B8D3DA';
    c.fillRect(0, 0, 32, 32);
    c.fillRect(32, 32, 32, 32);
    c.fillRect(64, 0, 32, 32);
    c.fillRect(96, 32, 32, 32);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 1);
  t.magFilter = THREE.NearestFilter;
  return t;
};

export const KitchenEnv: React.FC = () => {
  const floor = useMemo(() => tileTex(), []);
  const bs = useMemo(() => backsplashTex(), []);
  const wall = '#EFECE6';
  return (
    <group>
      <color attach="background" args={['#E8E1D3']} />
      <ambientLight color="#FFF5E4" intensity={0.35} />
      <hemisphereLight args={['#FFF6E5', '#C9BFAE', 0.55]} />
      <directionalLight
        position={[3, 5, 4]}
        color="#FFF1D0"
        intensity={1.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-3, 3, -4]} color="#FFE8A3" intensity={0.9} />
      <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.4, 5.4]} />
        <meshBasicMaterial color="#F1ECDF" side={THREE.DoubleSide} />
      </mesh>
      {/* shell */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.4, 5.4]} />
        <meshBasicMaterial map={floor} />
      </mesh>
      <mesh position={[0, 1.4, -2.7]}>
        <planeGeometry args={[6.4, 2.8]} />
        <meshToonMaterial color={wall} gradientMap={undefined as any} />
      </mesh>
      <mesh position={[0, 1.4, 2.7]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[6.4, 2.8]} />
        <meshToonMaterial color="#E6DFD0" />
      </mesh>
      <mesh position={[-3.2, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.4, 2.8]} />
        <meshToonMaterial color="#E9E4D8" />
      </mesh>
      <mesh position={[3.2, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[5.4, 2.8]} />
        <meshToonMaterial color="#EFE9DB" />
      </mesh>
      {/* back wall: counter, backsplash, rice cooker, stove, cabinets */}
      <mesh position={[0, 1.2, -2.68]}>
        <planeGeometry args={[3.2, 0.5]} />
        <meshBasicMaterial map={bs} />
      </mesh>
      <OMesh g={geo('rbox', 3.4, 0.9, 0.6, 0.03)} color="#D6D1C7" pos={[0, 0.45, -2.35]} />
      <OMesh g={geo('rbox', 3.44, 0.05, 0.64, 0.02)} color="#3A3A3E" pos={[0, 0.92, -2.35]} />
      <OMesh g={geo('cyl', 0.19, 0.2, 0.28, 18)} color="#F2F2F2" pos={[-1.0, 1.1, -2.4]} />
      <OMesh g={geo('cyl', 0.19, 0.19, 0.05, 18)} color="#B9BCC3" pos={[-1.0, 1.26, -2.4]} outline={1.05} />
      <OMesh g={geo('rbox', 0.8, 0.08, 0.5, 0.02)} color="#2c2c30" pos={[0.8, 0.98, -2.35]} />
      {[0.62, 0.98].map((x, i) => (
        <OMesh key={i} g={geo('cyl', 0.1, 0.1, 0.03, 14)} color="#555a63" pos={[x, 1.03, -2.35]} outline={1.1} />
      ))}
      <OMesh g={geo('rbox', 1.5, 0.75, 0.4, 0.03)} color="#E8E1D1" pos={[-0.6, 2.05, -2.5]} />
      <OMesh g={geo('rbox', 1.0, 0.75, 0.4, 0.03)} color="#E8E1D1" pos={[1.1, 2.05, -2.5]} />
      <OMesh g={geo('rbox', 0.9, 0.04, 0.3, 0.01)} color="#6e4a33" pos={[-2.5, 1.7, -2.5]} />
      <OMesh g={geo('sph', 0.12)} color="#D96B2B" pos={[-2.4, 1.85, -2.5]} scale={[1, 1.1, 0.8]} />
      {/* front wall: fridge, door */}
      <OMesh g={geo('rbox', 0.8, 1.75, 0.7, 0.05)} color="#E7E7EA" pos={[-1.8, 0.88, 2.3]} />
      <OMesh g={geo('box', 0.12, 0.12, 0.02)} color="#F2C14E" pos={[-1.7, 1.35, 1.94]} outline={0} />
      <OMesh g={geo('box', 0.1, 0.1, 0.02)} color="#5B8ED6" pos={[-1.9, 1.25, 1.94]} outline={0} />
      <OMesh g={geo('rbox', 1.0, 2.1, 0.08, 0.03)} color="#B98B5E" pos={[1.7, 1.05, 2.64]} />
      {/* right wall: window with warm light */}
      <mesh position={[3.18, 1.55, -0.6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 1.1]} />
        <meshBasicMaterial color="#FFF1B8" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[3.16, 1.55, -0.6 + (i - 1) * 0.5]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.04, 1.1]} />
          <meshBasicMaterial color="#8a7a63" />
        </mesh>
      ))}
      <mesh position={[3.16, 1.55, -0.6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 0.04]} />
        <meshBasicMaterial color="#8a7a63" />
      </mesh>
      {/* back-wall window with warm glow + rim light from it toward the camera side */}
      <mesh position={[2.35, 1.6, -2.66]}>
        <planeGeometry args={[1.2, 1.0]} />
        <meshBasicMaterial color="#FFF1B8" />
      </mesh>
      {[[0, 0, 1.2, 0.05], [0, 0, 0.05, 1.0], [0, 0.5, 1.26, 0.06], [0, -0.5, 1.26, 0.06], [-0.6, 0, 0.06, 1.0], [0.6, 0, 0.06, 1.0]].map(([dx, dy, w, h], i) => (
        <mesh key={i} position={[2.35 + dx, 1.6 + dy, -2.655]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      ))}
      <directionalLight position={[2.4, 2.2, -3]} color="#FFF1B8" intensity={0.55} />
      <group position={[0.62, 0.755, -0.28]}>
        <OMesh g={geo('cyl', 0.09, 0.09, 0.24, 20)} color="#E8F0F2" pos={[0, 0.12, 0]} opacity={0.4} outline={1.03} noShadow />
        {[[-0.03, 0.03], [0.03, 0.03], [0, 0.06], [-0.02, 0.09]].map(([x, y], i) => (
          <OMesh key={i} g={geo('rbox', 0.07, 0.025, 0.05, 0.01)} color="#F3E5AB" pos={[x, y, (i - 1.5) * 0.015]} rot={[0.3 * i, i, 0.2]} outline={1.1} />
        ))}
        <OMesh g={geo('cyl', 0.095, 0.095, 0.04, 20)} color="#D9423A" pos={[0, 0.26, 0]} outline={1.06} />
      </group>
      <group position={[0.38, 2.05, -2.66]} rotation={[Math.PI / 2, 0, 0]}>
        <OMesh g={geo('cyl', 0.2, 0.2, 0.04, 24)} color="#F6F3EA" outline={1.06} />
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0.3]}><planeGeometry args={[0.015, 0.14]} /><meshBasicMaterial color="#222" /></mesh>
        <mesh position={[0.03, 0.025, 0.02]} rotation={[-Math.PI / 2, 0, -1.2]}><planeGeometry args={[0.015, 0.1]} /><meshBasicMaterial color="#222" /></mesh>
      </group>
      <Table />
      <Chair pos={[-0.4, 0, -0.78]} rotY={0} />
      <Chair pos={[0.45, 0, 0.78]} rotY={Math.PI} />
    </group>
  );
};

const stripeTex = () => {
  const t = canvasTexture(64, 128, (c) => {
    c.fillStyle = '#C8C2B8';
    c.fillRect(0, 0, 64, 128);
    c.fillStyle = '#A39C90';
    for (let y = 0; y < 128; y += 5) c.fillRect(0, y, 64, 2);
  });
  return t;
};
const sidewalkTex = () => {
  const t = canvasTexture(64, 64, (c) => {
    c.fillStyle = '#4c5168';
    c.fillRect(0, 0, 64, 64);
    c.strokeStyle = '#3a3f55';
    c.lineWidth = 3;
    c.strokeRect(0, 0, 64, 64);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(80, 4);
  return t;
};
const truckTex = () =>
  canvasTexture(256, 64, (c) => {
    c.fillStyle = '#F4F1EA';
    c.fillRect(0, 0, 256, 64);
    c.fillStyle = '#C42B2B';
    c.font = '700 40px Oswald, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('DAMKAR', 128, 34);
  });
/** simple red box truck passing far behind the pos ronda (never in front of the camera) */
const Car: React.FC<{x: number}> = ({x}) => {
  const tex = useMemo(() => truckTex(), []);
  return (
    <group position={[x, 0, -2.05]} scale={0.9}>
      <OMesh g={geo('rbox', 2.5, 1.45, 1.25, 0.08)} color="#D2362E" pos={[-0.6, 1.05, 0]} outline={0} noShadow />
      <OMesh g={geo('rbox', 1.0, 1.15, 1.2, 0.1)} color="#D2362E" pos={[1.1, 0.95, 0]} outline={0} noShadow />
      <mesh position={[1.62, 1.25, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.9, 0.4]} />
        <meshBasicMaterial color="#2c3550" />
      </mesh>
      <mesh position={[-0.6, 1.1, 0.635]}>
        <planeGeometry args={[2.2, 0.55]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh position={[-0.6, 1.1, -0.635]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.2, 0.55]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh position={[1.1, 1.62, 0]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshBasicMaterial color="#FF9A2E" />
      </mesh>
      {[-1.1, 0.0, 1.15].map((xx, i) => (
        <OMesh key={i} g={geo('cyl', 0.32, 0.32, 0.3, 14)} color="#1b1c24" pos={[xx, 0.32, 0.6]} rot={[Math.PI / 2, 0, 0]} outline={0} noShadow />
      ))}
      <mesh position={[1.62, 0.7, 0.4]}><sphereGeometry args={[0.09, 8, 6]} /><meshBasicMaterial color="#FFF2B2" /></mesh>
      <mesh position={[1.62, 0.7, -0.4]}><sphereGeometry args={[0.09, 8, 6]} /><meshBasicMaterial color="#FFF2B2" /></mesh>
    </group>
  );
};

const signTex = () =>
  canvasTexture(512, 80, (c) => {
    c.fillStyle = '#2B3E63';
    c.fillRect(0, 0, 512, 80);
    c.strokeStyle = '#E9EEF8';
    c.lineWidth = 4;
    c.strokeRect(6, 6, 500, 68);
    c.fillStyle = '#F4F7FF';
    c.font = '700 52px Oswald, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.letterSpacing = '6px';
    c.fillText('POS RONDA', 256, 42);
  });
const shutterTex = (h: number) => {
  const t = canvasTexture(8, 16, (c) => {
    c.fillStyle = '#C8C2B8';
    c.fillRect(0, 0, 8, 16);
    c.fillStyle = '#9E988E';
    c.fillRect(0, 0, 8, 3);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, h / 0.12);
  return t;
};

export const NightEnv: React.FC<{frame: number; rain?: boolean; lampOn?: boolean; hut?: boolean; bg?: boolean; carX?: number | null}> = ({frame, rain = true, lampOn = true, hut = true, bg = true, carX = null}) => {
  const shut = useMemo(() => stripeTex(), []);
  const sw = useMemo(() => sidewalkTex(), []);
  const sgn = useMemo(() => signTex(), []);
  const stL = useMemo(() => shutterTex(1.25), []);
  const stU = useMemo(() => shutterTex(0.9), []);
  const stW = useMemo(() => shutterTex(2.6), []);
  const flick = 1 + Math.sin(frame * 0.9) * 0.03;
  return (
    <group>
      <color attach="background" args={['#2A3050']} />
      <fog attach="fog" args={['#2A3050', 9, 26]} />
      <ambientLight color="#B8C6E8" intensity={0.65} />
      <hemisphereLight args={['#6f7ab0', '#232845', 0.35]} />
      <directionalLight position={[-3, 6, 4]} color="#9fb0e0" intensity={0.45} />
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[40, 16]} />
        <meshBasicMaterial color="#2E3344" />
      </mesh>
      {/* center line + yellow lines */}
      {[-12, -8, -4, 0, 4, 8, 12].map((x, i) => (
        <mesh key={i} position={[x, 0.008, 5.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 0.1]} />
          <meshBasicMaterial color="#D8DCE6" />
        </mesh>
      ))}
      {[4.4, 4.62].map((z, i) => (
        <mesh key={i} position={[0, 0.008, z + 3.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 0.07]} />
          <meshBasicMaterial color="#E8C24A" />
        </mesh>
      ))}
      {/* sidewalk */}
      <OMesh g={geo('box', 40, 0.14, 2.2)} color="#4a4f66" pos={[0, 0.07, 0.0]} outline={0} />
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 2.2]} />
        <meshBasicMaterial map={sw} />
      </mesh>
      {carX !== null ? <Car x={carX} /> : null}
      {/* background wall + buildings */}
      {bg ? <group>
      <mesh position={[0, 1.3, -2.98]}>
        <planeGeometry args={[40, 2.6]} />
        <meshToonMaterial map={stW} />
      </mesh>
      <OMesh g={geo('box', 40, 4, 0.4)} color="#C8C2B8" pos={[0, 2, -3.2]} outline={0} />
      {[-7, -3.5, 4.2, 7.5].map((x, i) => (
        <group key={i} position={[x, 0, -3.3]}>
          <OMesh g={geo('box', 2.6, 3 + (i % 2), 0.3)} color={i % 2 ? '#CFC9BF' : '#C2BCB1'} pos={[0, 1.6, 0.1]} outline={0} />
          <mesh position={[0, 2.4 + (i % 2), 0.28]}>
            <planeGeometry args={[0.5, 0.45]} />
            <meshBasicMaterial color={i % 2 ? '#F5C87A' : '#2a2f48'} />
          </mesh>
        </group>
      ))}
      {[-9.2, -6.6, -4.0, 4.4, 7.0, 9.6].map((x, i) => (
        <group key={'sh' + i} position={[x, 0, -3.05]}>
          <mesh position={[0, 1.15, 0]}>
            <planeGeometry args={[2.3, 2.3]} />
            <meshToonMaterial map={shut} />
          </mesh>
          <OMesh g={geo('box', 2.5, 0.16, 0.1)} color="#4d5370" pos={[0, 2.38, 0.02]} outline={0} noShadow />
        </group>
      ))}
      </group> : null}
      {/* hut: roof, posts, back wall, bench, table */}
      {hut ? <group position={[0, 0.14, 0]}>
        <OMesh g={geo('rbox', 3.9, 0.1, 2.6, 0.02)} color="#4a4650" pos={[0, 2.2, 0.1]} />
        <OMesh g={geo('box', 3.9, 0.35, 0.06)} color="#2B3E63" pos={[0, 2.38, 1.4]} outline={0} />
        {[[-1.8, -0.9], [1.8, -0.9], [-1.8, 1.2], [1.8, 1.2]].map(([x, z], i) => (
          <OMesh key={i} g={geo('box', 0.09, 2.15, 0.09)} color="#8E94A0" pos={[x, 1.07, z]} />
        ))}
        <OMesh g={geo('box', 3.7, 1.25, 0.1)} color="#C8C2B8" pos={[0, 0.62, -1.0]} />
        <mesh position={[0, 0.62, -0.945]}><planeGeometry args={[3.7, 1.25]} /><meshToonMaterial map={stL} /></mesh>
        <mesh position={[0, 1.65, -0.945]}><planeGeometry args={[3.7, 0.9]} /><meshToonMaterial map={stU} /></mesh>
        <mesh position={[0, 2.37, 1.435]}><planeGeometry args={[2.3, 0.33]} /><meshBasicMaterial map={sgn} /></mesh>
        <OMesh g={geo('box', 3.7, 0.9, 0.1)} color="#BDB7AC" pos={[0, 1.65, -1.0]} outline={0} />
        <OMesh g={geo('rbox', 2.2, 0.07, 0.5, 0.02)} color="#B0B6C2" pos={[-0.7, 0.33, -0.65]} />
        <OMesh g={geo('box', 0.06, 0.3, 0.06)} color="#8E94A0" pos={[-1.7, 0.15, -0.65]} />
        <OMesh g={geo('box', 0.06, 0.3, 0.06)} color="#8E94A0" pos={[0.3, 0.15, -0.65]} />
        <OMesh g={geo('rbox', 0.8, 0.05, 0.55, 0.02)} color="#9B6A45" pos={[1.2, 0.62, -0.55]} />
        {[[0.85, -0.78], [1.55, -0.78], [0.85, -0.33], [1.55, -0.33]].map(([x, z], i) => (
          <OMesh key={i} g={geo('box', 0.05, 0.6, 0.05)} color="#7A4F34" pos={[x, 0.3, z]} />
        ))}
        {/* hanging bulb */}
        <mesh position={[-0.2, 1.95, 0.2]}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshBasicMaterial color={lampOn ? '#FFE4A0' : '#777'} />
        </mesh>
        {lampOn ? (
          <>
            <pointLight position={[-0.2, 1.45, 0.5]} color="#FFE4A0" intensity={6 * flick} distance={6} decay={2} />
            <mesh position={[-0.2, 0.3, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1.7, 24]} />
              <meshBasicMaterial color="#FFE4A0" transparent opacity={0.1} depthWrite={false} />
            </mesh>
          </>
        ) : null}
      </group> : null}
      {/* street lamp */}
      <group position={[5.2, 0, 0.4]}>
        <OMesh g={geo('box', 0.1, 3.6, 0.1)} color="#59607a" pos={[0, 1.8, 0]} outline={0} />
        <mesh position={[0, 3.62, 0]}>
          <sphereGeometry args={[0.16, 10, 8]} />
          <meshBasicMaterial color="#FFF0B8" />
        </mesh>
        <mesh position={[0, 3.62, 0]}>
          <sphereGeometry args={[0.45, 12, 10]} />
          <meshBasicMaterial color="#FFE9A0" transparent opacity={0.16} depthWrite={false} />
        </mesh>
        <pointLight position={[0, 3.4, 0.6]} color="#FFE2A0" intensity={9} distance={9} decay={2} />
      </group>
      {rain ? (
        <>
          <Rain frame={frame} />
          <Ripples frame={frame} y={0.15} area={[-1.7, 1.7, -0.8, 1.2]} count={8} />
          <Ripples frame={frame} y={0.02} area={[-8, 8, 2.4, 7.5]} count={20} />
          <Ripples frame={frame} y={2.27} area={[-1.8, 1.8, -1.1, 1.3]} count={8} />
        </>
      ) : null}
    </group>
  );
};
