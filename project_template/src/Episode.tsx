import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import script from './data/episodeScript.json';
import linesJson from './data/lines.json';
import {Scene3D} from './Scene3D';
import {CallUI, ChatUI, EndCard, HandNote, LockScreenUI, Subtitles, Watermark} from './UI';

const META: any = (script as any).meta;
const OW: number = META.outputWidth || 1080; // lebar output (default HD vertikal 1080x1920)
const OH: number = META.outputHeight || 1920;
const K = OW / 1080; // UI dibuat di ruang 1080x1920 lalu diskalakan ke resolusi output
const WM = META.watermark || null; // null = tanpa watermark

const UIWrap: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${K})`}}>
    {children}
  </div>
);

const SceneView: React.FC<{scene: any}> = ({scene}) => {
  const local = useCurrentFrame();
  const gf = scene.startFrame + local;
  if (scene.kind === '3d') {
    const kitchen = scene.env === 'kitchen';
    // SLR bokeh via 2D layers: a blurred copy of the whole scene underneath, a sharp copy on top
    // masked to the subject area. (WebGL DepthOfField is skipped for kitchen shots.)
    const bokeh = kitchen && !!scene.dof;
    const sc3 = kitchen ? {...scene, dof: false} : scene;
    const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: OW, height: OH};
    const mask = 'radial-gradient(ellipse 72% 54% at 50% 46%, #000 55%, rgba(0,0,0,0.0) 100%)';
    return (
      <>
        {bokeh ? (
          <div style={{...abs, filter: `blur(${(4 * OW) / 720}px)`, transform: 'scale(1.025)'}}>
            <Scene3D scene={sc3} local={local} gf={gf} lines={linesJson as any} width={OW} height={OH} />
          </div>
        ) : null}
        <div style={bokeh ? {...abs, WebkitMaskImage: mask, maskImage: mask} : abs}>
          <Scene3D scene={sc3} local={local} gf={gf} lines={linesJson as any} width={OW} height={OH} />
        </div>
        {kitchen ? (
          <>
            <div style={{...abs, mixBlendMode: 'soft-light', background: 'radial-gradient(ellipse 95% 70% at 0% 0%, rgba(255,215,130,0.22) 0%, rgba(255,215,130,0.22) 35%, rgba(255,215,130,0) 100%)'}} />
            <div style={{...abs, background: 'radial-gradient(ellipse at 50% 50%, rgba(60,35,10,0) 62%, rgba(60,35,10,0.26) 100%)'}} />
          </>
        ) : (
          <div style={{...abs, background: 'radial-gradient(ellipse at 50% 50%, rgba(15,18,35,0) 52%, rgba(15,18,35,0.45) 100%)'}} />
        )}
        {scene.flashAt !== undefined && local >= scene.flashAt && local < scene.flashAt + 6 ? (
          <AbsoluteFill style={{background: '#fff', opacity: 0.9 * (1 - (local - scene.flashAt) / 6)}} />
        ) : null}
      </>
    );
  }
  const u = scene.ui;
  return (
    <UIWrap>
      {scene.kind === 'call' ? <CallUI frame={local} name={u.name} clock={u.clock} answerAt={u.answerAt} /> : null}
      {scene.kind === 'lock' ? <LockScreenUI frame={local} time={u.time} sender={u.sender} message={u.message} /> : null}
      {scene.kind === 'chat' ? <ChatUI frame={local} name={u.name} message={u.message} clock={u.clock} /> : null}
    </UIWrap>
  );
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const s: any = script;
  const note = s.overlays.find((o: any) => o.type === 'note');
  const end = s.overlays.find((o: any) => o.type === 'end');
  const endT = end ? Math.min(1, Math.max(0, (frame - end.startFrame) / 12)) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={endT > 0 ? {filter: `blur(${8 * endT}px) brightness(${1 - 0.55 * endT})`} : undefined}>
      {s.scenes.map((sc: any) => (
        <Sequence key={sc.id} from={sc.startFrame} durationInFrames={sc.durationInFrames} layout="none">
          <AbsoluteFill>
            <SceneView scene={sc} />
          </AbsoluteFill>
        </Sequence>
      ))}
      </AbsoluteFill>
      <UIWrap>
        {note && frame >= note.startFrame && frame < note.endFrame ? <HandNote frame={frame - note.startFrame} /> : null}
        {end && frame >= end.startFrame ? (
          <EndCard frame={frame - end.startFrame} title={end.title} subtitle={end.subtitle} footer={end.footer} />
        ) : null}
        {!(end && frame >= end.startFrame) ? <Subtitles frame={frame} captions={s.captions} /> : null}
        {WM && WM.text ? <Watermark text={WM.text} opacity={WM.opacity ?? 0.1} /> : null}
      </UIWrap>
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
