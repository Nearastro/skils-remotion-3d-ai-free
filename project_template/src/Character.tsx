import React, {useMemo} from 'react';
import * as THREE from 'three';
import {OMesh, geo, ContactShadow} from './lib';

export type Eyes = 'normal' | 'half_lid' | 'closed' | 'wide' | 'look_side';
export type Brows = 'neutral' | 'angry' | 'sad' | 'raised';
export type Mouth = 'closed' | 'open_small' | 'open_wide' | 'smirk' | 'frown';

export const drawFace = (
  c: CanvasRenderingContext2D,
  eyes: Eyes,
  brows: Brows,
  mouth: Mouth,
  look: number
) => {
  c.clearRect(0, 0, 256, 240);
  const ink = '#231f26';
  const ex = [82, 174];
  const ey = 104;
  // blush (always on)
  c.fillStyle = 'rgba(242,125,114,0.55)';
  [[58, 152, -0.1], [198, 152, 0.1]].forEach(([x, y, r]) => {
    c.beginPath();
    c.ellipse(x, y, 20, 10, r, 0, Math.PI * 2);
    c.fill();
  });
  // eyes
  ex.forEach((x, i) => {
    c.fillStyle = ink;
    c.strokeStyle = ink;
    c.lineWidth = 5;
    c.lineCap = 'round';
    const ox = eyes === 'look_side' ? 7 * (look || 1) : look * 3;
    if (eyes === 'closed') {
      c.beginPath();
      c.moveTo(x - 15, ey + 2);
      c.quadraticCurveTo(x, ey + 12, x + 15, ey + 2);
      c.stroke();
    } else if (eyes === 'half_lid') {
      c.save();
      c.beginPath();
      c.rect(x - 20, ey - 2, 40, 40);
      c.clip();
      c.beginPath();
      c.ellipse(x + ox, ey + 2, 11, 16, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
      c.beginPath();
      c.moveTo(x - 16, ey - 2);
      c.lineTo(x + 16, ey - 2);
      c.stroke();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x + ox + 4, ey + 4, 3, 0, 7);
      c.fill();
    } else {
      const w = eyes === 'wide' ? 14 : 11;
      const h = eyes === 'wide' ? 21 : 16;
      c.beginPath();
      c.ellipse(x + ox, ey, w, h, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x + ox + 4.5, ey - 6, eyes === 'wide' ? 5 : 3.6, 0, 7);
      c.fill();
    }
    // brows
    c.strokeStyle = '#2b2a2f';
    c.lineWidth = 5;
    const by = ey - (brows === 'raised' ? 44 : 34);
    const inner = i === 0 ? 1 : -1; // toward center
    c.beginPath();
    if (brows === 'angry') {
      c.moveTo(x - 16 * inner * -1, by - 6);
      c.lineTo(x + 16 * inner * -1 * -1 + 0, by + 6);
      c.beginPath();
      c.moveTo(x - inner * 16, by - 6);
      c.lineTo(x + inner * 16, by + 6);
    } else if (brows === 'sad') {
      c.moveTo(x - inner * 16, by + 6);
      c.lineTo(x + inner * 16, by - 6);
    } else {
      c.moveTo(x - 16, by + 2);
      c.quadraticCurveTo(x, by - (brows === 'raised' ? 8 : 4), x + 16, by + 2);
    }
    c.stroke();
  });
  // mouth
  const mx = 128;
  const my = 170;
  c.strokeStyle = '#5a3328';
  c.lineWidth = 4;
  c.lineCap = 'round';
  if (mouth === 'closed') {
    c.beginPath();
    c.moveTo(mx - 11, my);
    c.quadraticCurveTo(mx, my + 6, mx + 11, my);
    c.stroke();
  } else if (mouth === 'open_small') {
    c.fillStyle = '#5b2a2a';
    c.beginPath();
    c.ellipse(mx, my + 2, 8, 9, 0, 0, 7);
    c.fill();
  } else if (mouth === 'open_wide') {
    c.fillStyle = '#5b2a2a';
    c.beginPath();
    c.ellipse(mx, my + 3, 16, 14, 0, 0, 7);
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#E07A7A';
    c.beginPath();
    c.ellipse(mx, my + 14, 11, 8, 0, 0, 7);
    c.fill();
    c.restore();
  } else if (mouth === 'smirk') {
    c.beginPath();
    c.moveTo(mx - 12, my + 3);
    c.quadraticCurveTo(mx + 4, my + 8, mx + 14, my - 4);
    c.stroke();
  } else {
    c.beginPath();
    c.moveTo(mx - 12, my + 6);
    c.quadraticCurveTo(mx, my - 5, mx + 12, my + 6);
    c.stroke();
  }
};

export const FacePlane: React.FC<{eyes: Eyes; brows: Brows; mouth: Mouth; look: number; z: number; w: number; h: number}> = ({
  eyes,
  brows,
  mouth,
  look,
  z,
  w,
  h,
}) => {
  const {canvas, tex} = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 240;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return {canvas, tex};
  }, []);
  drawFace(canvas.getContext('2d')!, eyes, brows, mouth, look);
  tex.needsUpdate = true;
  return (
    <mesh position={[0, -0.02, z]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

export type Pose = 'stand' | 'sit_table' | 'sit_bench' | 'ride';

const POSES: Record<Pose, {pelvisY: number; thigh: number; shin: number; armL: number; armR: number; armZ: number}> = {
  stand: {pelvisY: 0.4, thigh: 0, shin: 0, armL: 0.06, armR: 0.06, armZ: 0.12},
  sit_table: {pelvisY: 0.3, thigh: -Math.PI / 2, shin: Math.PI / 2, armL: -1.3, armR: -1.3, armZ: 0.12},
  sit_bench: {pelvisY: 0.38, thigh: -Math.PI / 2, shin: Math.PI / 2, armL: -0.5, armR: -0.5, armZ: 0.12},
  ride: {pelvisY: 0.6, thigh: -1.35, shin: 1.3, armL: -1.2, armR: -1.2, armZ: -0.13},
};

export type CharProps = {
  who: 'raka' | 'sari';
  pose: Pose;
  pos?: [number, number, number];
  rotY?: number;
  eyes?: Eyes;
  brows?: Brows;
  mouth?: Mouth;
  look?: number;
  headYaw?: number;
  headPitch?: number;
  frame: number;
  poncho?: boolean;
  phone?: boolean;
  speaking?: boolean;
  armLift?: number; // extra raise of right arm
  shadow?: boolean;
};

const SKIN = '#E5B084';
const SKIN_S = '#C88D63';

export const BlockyCharacter: React.FC<CharProps> = (p) => {
  const P = POSES[p.pose];
  const f = p.frame;
  const sp = !!p.speaking;
  const bob = sp ? Math.abs(Math.sin(f * 0.45)) * 0.012 : Math.sin(f * 0.12) * 0.006;
  const nod = sp ? Math.sin(f * 0.45) * 0.05 : Math.sin(f * 0.1) * 0.015;
  const tilt = sp ? Math.sin(f * 0.22) * 0.04 : 0;
  const ride = p.pose === 'ride';
  const lean = ride ? 0.14 : 0;
  const raka = p.who === 'raka';
  const cloth = p.poncho ? '#E8B838' : raka ? '#C4C6CA' : '#8F889E';
  const armCol = p.poncho ? '#E8B838' : raka ? '#C4C6CA' : '#8F889E';
  const hijab = '#DFB4C4';
  const rArm = P.armR - (p.armLift ?? 0);
  const armSwing = p.speaking ? Math.sin(f * 0.21) * 0.07 : 0;

  const Arm: React.FC<{side: 1 | -1; rotX: number}> = ({side, rotX}) => (
    <group position={[side * 0.3, 0.46, 0]} rotation={[rotX, 0, side * P.armZ]} scale={[1, ride ? 1.32 : 1, 1]}>
      <OMesh g={geo('cap', 0.075, 0.26)} color={armCol} pos={[0, -0.18, 0]} outline={1.08} surface="skin" />
      <OMesh g={geo('sph', 0.095)} color={SKIN} matte pos={[0, -0.37, 0]} surface="skin" outline={1.1} scale={[1, 0.9, 1.05]}>
        {p.phone && side === 1 ? (
          <group position={[0, -0.02, 0.1]} rotation={[0.2, 0, 0]}>
            <OMesh g={geo('rbox', 0.13, 0.24, 0.02, 0.012)} color="#E24A3B" outline={1.08} />
            <mesh position={[0, 0, 0.0115]}>
              <planeGeometry args={[0.11, 0.21]} />
              <meshBasicMaterial color="#9fd6ff" />
            </mesh>
          </group>
        ) : null}
      </OMesh>
    </group>
  );

  return (
    <group position={p.pos} rotation={[0, p.rotY ?? 0, 0]}>
      {p.shadow !== false && p.pose !== 'ride' ? <ContactShadow pos={[0, 0, 0.05]} size={[0.95, 0.7]} opacity={0.28} /> : null}
      <group position={[0, P.pelvisY + bob, 0]}>
        {/* legs */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.13, 0, 0]} rotation={[P.thigh, 0, 0]}>
            <OMesh g={geo('cap', 0.085, 0.14)} color="#33384a" pos={[0, -0.13, 0]} outline={1.08} />
            <group position={[0, -0.26, 0]} rotation={[P.shin, 0, 0]}>
              <OMesh g={geo('cap', 0.08, 0.14)} color="#33384a" pos={[0, -0.12, 0]} outline={1.08} />
              <OMesh g={geo('rbox', 0.15, 0.08, 0.24, 0.03)} color="#2c2a30" pos={[0, -0.26, 0.05]} outline={1.1} />
            </group>
          </group>
        ))}
        <group rotation={[lean, 0, 0]}>
        {/* torso */}
        <OMesh g={geo('rbox', 0.5, 0.56, 0.38, 0.12)} color={cloth} pos={[0, 0.27, 0]} surface="fabric" />
        {raka && !p.poncho ? (
          <>
            <OMesh g={geo('torus', 0.2, 0.05)} color="#B4B6BB" pos={[0, 0.56, 0]} rot={[Math.PI / 2, 0, 0]} outline={1.12} />
            <OMesh g={geo('sph', 0.26)} color="#B4B6BB" pos={[0, 0.5, -0.17]} scale={[1.1, 0.8, 0.5]} outline={1.06} />
            <OMesh g={geo('cap', 0.012, 0.1)} color="#D9423A" pos={[-0.07, 0.38, 0.2]} outline={1.2} />
            <OMesh g={geo('cap', 0.012, 0.1)} color="#D9423A" pos={[0.07, 0.38, 0.2]} outline={1.2} />
          </>
        ) : null}
        {p.poncho ? (
          <OMesh g={geo('cyl', 0.3, 0.54, 0.66, 22)} color="#E8B838" pos={[0, 0.3, 0]} outline={1.03} />
        ) : null}
        {/* arms */}
        <group position={[0, 0, 0]}>
          <Arm side={-1} rotX={P.armL + armSwing} />
          <Arm side={1} rotX={rArm - armSwing} />
        </group>
        {/* neck + head */}
        <group position={[0, 0.56, 0]}>
          <group
            position={[0, 0.3, 0]}
            rotation={[(p.headPitch ?? 0) + nod, p.headYaw ?? 0, tilt]}
          >
            <OMesh g={geo('rbox', 0.62, 0.59, 0.56, 0.16)} color={SKIN} matte surface="skin" />
            <FacePlane
              eyes={p.eyes ?? 'normal'}
              brows={p.brows ?? 'neutral'}
              mouth={p.mouth ?? 'closed'}
              look={p.look ?? 0}
              z={0.285}
              w={0.56}
              h={0.53}
            />
            {raka ? (
              <>
                <OMesh g={geo('rbox', 0.68, 0.22, 0.6, 0.08)} color="#2B2A2F" pos={[0, 0.3, -0.02]} surface="hair" />
                {[-0.19, 0, 0.19].map((x, i) => (
                  <OMesh
                    key={i}
                    g={geo('rbox', 0.2, 0.17, 0.12, 0.05)}
                    color="#2B2A2F"
                    pos={[x, 0.22, 0.29]}
                    rot={[0, 0, (i - 1) * 0.12]}
                  />
                ))}
                <OMesh g={geo('rbox', 0.14, 0.12, 0.14, 0.05)} color="#2B2A2F" pos={[-0.15, 0.43, 0]} surface="hair" />
                <OMesh g={geo('rbox', 0.14, 0.12, 0.14, 0.05)} color="#2B2A2F" pos={[0.12, 0.43, 0.05]} surface="hair" />
                <OMesh g={geo('rbox', 0.07, 0.2, 0.28, 0.03)} color="#2B2A2F" pos={[-0.33, 0.14, -0.12]} surface="hair" />
                <OMesh g={geo('rbox', 0.07, 0.2, 0.28, 0.03)} color="#2B2A2F" pos={[0.33, 0.14, -0.12]} surface="hair" />
              </>
            ) : (
              <>
                <OMesh g={geo('lathe', 0, 0.95, Math.PI * 2 - 1.9)} color={hijab} double outline={0} matte surface="fabric" />
                <OMesh g={geo('lathe', 1, 0, Math.PI * 2)} color={hijab} double outline={0} matte surface="fabric" />
              </>
            )}
            {p.poncho ? <OMesh g={geo('lathe', 2, 0.85, Math.PI * 2 - 1.7)} color="#E8B838" double outline={0} matte surface="fabric" /> : null}
          </group>
        </group>
        </group>
      </group>
    </group>
  );
};
