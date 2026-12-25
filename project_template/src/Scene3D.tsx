import React, {useLayoutEffect} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Easing} from 'remotion';
import {EffectComposer, DepthOfField} from '@react-three/postprocessing';
import {BlockyCharacter} from './Character';
import {
  KitchenEnv,
  NightEnv,
  MoneyStack,
  NotePaper,
  MartabakBox,
  CoffeeGlass,
  Umbrella,
  Scooter,
  Rain,
} from './World';
import {easeInOut, lerp, lerp3, hash} from './lib';
import audio from './data/audio.json';
import {dropBounce, springFollow} from './physics';

export type Lines = {id: string; speaker: string; start: number; end: number}[];

const ease = Easing.bezier(0.25, 1, 0.5, 1);
const camPose = (cam: any, t: number) => {
  const k = ease(Math.min(1, Math.max(0, t)));
  return {p: lerp3(cam.from, cam.to, k), l: lerp3(cam.lookFrom ?? cam.lookAt, cam.lookAt, k), k};
};

const CameraRig: React.FC<{cam: any; t: number; local: number}> = ({cam, t, local}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const {p, l, k} = camPose(cam, t);
    let sx = 0;
    let sy = 0;
    if (cam.shake) {
      const a = cam.shake.amp ?? 0.012;
      sx = Math.sin(local * 1.7) * a;
      sy = Math.cos(local * 2.3) * a * 0.8;
    }
    camera.position.set(p[0] + sx, p[1] + sy, p[2]);
    camera.lookAt(l[0], l[1], l[2]);
    if (cam.roll) camera.rotateZ(cam.roll);
    (camera as any).fov = lerp(cam.fovFrom ?? cam.fov, cam.fov, k);
    camera.updateProjectionMatrix();
  }, [t, local, cam]);
  return null;
};

const blink = (f: number, off: number) => {
  const period = 84 + Math.floor(hash(off) * 34);
  return (f + off * 13) % period < 5;
};

const speakerName = (who: string) => (who === 'raka' ? 'RAKA' : 'KAK SARI');

export const Scene3D: React.FC<{scene: any; local: number; gf: number; lines: Lines; width: number; height: number}> = ({
  scene,
  local,
  gf,
  lines,
  width,
  height,
}) => {
  const dur = scene.durationInFrames;
  const t = Math.min(1, local / Math.max(1, dur - 1));
  const sec = gf / 30;
  const line = lines.find((l) => sec >= l.start - 0.05 && sec <= l.end + 0.05);
  const mouthState = (audio as any).mouth[Math.min(gf, (audio as any).mouth.length - 1)] ?? 0;

  const mv = (m: any) => (m ? lerp3(m.from, m.to, easeInOut(t * (m.speed ?? 1))) : null);

  const renderActor = (a: any, i: number, parentPos?: any) => {
    const talking = !!line && line.speaker === speakerName(a.who);
    let mouth = a.mouth ?? 'closed';
    if (talking) {
      // fast, natural lip-sync: shape changes every 2 frames while voiced, closed in pauses
      const seqW = ['open_wide', 'open_small', 'open_wide', 'closed'];
      const seqS = ['open_small', 'open_wide', 'open_small', 'closed'];
      const k = (Math.floor(gf / 2) + i) % 4;
      mouth = mouthState === 0 ? 'closed' : (mouthState === 2 ? seqW : seqS)[k];
    }
    let eyes = a.eyes ?? 'normal';
    if ((eyes === 'normal' || eyes === 'wide') && blink(gf, i + 1)) eyes = 'closed';
    const defYaw = parentPos ? [-0.85, -0.85] : a.pose === 'sit_table' ? [0.65, 0.65] : null;
    const yawKey = a.headYaw ?? defYaw;
    const hy = yawKey ? springFollow(gf, scene.startFrame, yawKey[0], yawKey[1], 0.8, 0.35) : 0;
    const pos = mv(a.move) ?? a.pos;
    return (
      <BlockyCharacter
        key={i}
        who={a.who}
        pose={a.pose}
        pos={parentPos ? undefined : pos}
        rotY={a.rotY}
        eyes={eyes}
        brows={a.brows}
        mouth={mouth}
        look={a.look}
        headYaw={hy}
        headPitch={a.headPitch}
        frame={gf}
        poncho={a.poncho}
        phone={a.phone}
        armLift={a.armLift}
        speaking={talking}
      />
    );
  };

  const props = (scene.props ?? []).map((p: any, i: number) => {
    const pos = mv(p.move) ?? p.pos;
    switch (p.type) {
      case 'money':
        const moneyY = p.bounce && pos
          ? dropBounce(gf, scene.startFrame, pos[1] + 0.08, pos[1], 0.32, 2)
          : (pos ? pos[1] : 0);
        const moneyPos = pos ? [pos[0], moneyY, pos[2]] as [number, number, number] : pos;
        return <MoneyStack key={i} pos={moneyPos} n={p.n} spread={p.spread} scale={p.scale} bounce={0} />;
      case 'notes':
        return (
          <group key={i}>
            {p.items.map((n: any, j: number) => (
              <NotePaper key={j} pos={n.pos} rot={n.rot} text={n.text} w={n.w} />
            ))}
          </group>
        );
      case 'martabak': {
        const pl = p.plastic ? lerp(p.plastic[0], p.plastic[1], easeInOut(t)) : 0;
        return <MartabakBox key={i} pos={pos} rotY={p.rotY} plastic={pl} />;
      }
      case 'coffee':
        return <CoffeeGlass key={i} pos={pos} frame={gf} />;
      case 'umbrella':
        return <Umbrella key={i} pos={pos} rotY={p.rotY} />;
      case 'scooter': {
        const dist = p.move ? Math.abs(pos[0] - p.move.from[0]) + Math.abs(pos[2] - p.move.from[2]) : 0;
        const wheel = p.wheelSpeed ? local * p.wheelSpeed : dist / 0.25;
        return (
          <Scooter key={i} pos={pos} rotY={p.rotY ?? 0} wheel={wheel} lightOn={p.lightOn !== false} bounce={scene.scroll || p.move ? Math.sin(gf * 1.15) * 0.015 : 0}>
            {(p.riders ?? []).map((r: any, j: number) => (
              <group key={j} position={[-0.12, 0.25, 0]}>
                {renderActor({...r, pos: [0, 0, 0], rotY: Math.PI / 2}, 20 + j, true)}
              </group>
            ))}
          </Scooter>
        );
      }
      default:
        return null;
    }
  });

  const cp = camPose(scene.camera, t);
  const focusDist = Math.hypot(cp.p[0] - cp.l[0], cp.p[1] - cp.l[1], cp.p[2] - cp.l[2]);
  const env = scene.env === 'kitchen' ? <KitchenEnv /> : <NightEnv frame={gf} rain={scene.rain !== false} lampOn={scene.lampOn !== false} hut={!scene.scroll} bg={!scene.scroll} carX={scene.car ? -12 + 24 * t : null} />;

  // scrolling background parallax for moving-scooter shots
  const scroll = scene.scroll ? (
    <group>
      {Array.from({length: 9}).map((_, i) => {
        const span = 4;
        const x = ((i * span - local * scene.scroll + 100 * span) % (9 * span)) - 4.5 * span;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 0.01, 4.8]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.6, 0.12]} />
              <meshBasicMaterial color="#D8DCE6" />
            </mesh>
            <mesh position={[0, 1.4, -2.2]}>
              <boxGeometry args={[0.2, 2.8, 0.2]} />
              <meshToonMaterial color="#59607a" />
            </mesh>
            <mesh position={[1.6, 1.2, -2.6]}>
              <boxGeometry args={[1.9, 2.4 + (i % 3) * 0.6, 0.4]} />
              <meshToonMaterial color={i % 2 ? '#CFC9BF' : '#C2BCB1'} />
            </mesh>
            <mesh position={[1.6, 1.4 + (i % 3) * 0.3, -2.38]}>
              <planeGeometry args={[0.4, 0.35]} />
              <meshBasicMaterial color={i % 3 === 0 ? '#F5C87A' : '#2a2f48'} />
            </mesh>
          </group>
        );
      })}
    </group>
  ) : null;

  return (
    <ThreeCanvas width={width} height={height} shadows camera={{fov: scene.camera.fov, position: scene.camera.from, near: 0.1, far: 80}}>
      <CameraRig cam={scene.camera} t={t} local={local} />
      {env}
      {scroll}
      {(scene.actors ?? []).map((a: any, i: number) => renderActor(a, i))}
      {props}
      {scene.dof ? (
        <EffectComposer multisampling={0}>
          <DepthOfField worldFocusDistance={focusDist} worldFocusRange={scene.dofRange ?? 1.8} bokehScale={scene.dofScale ?? 4} />
        </EffectComposer>
      ) : null}
    </ThreeCanvas>
  );
};
