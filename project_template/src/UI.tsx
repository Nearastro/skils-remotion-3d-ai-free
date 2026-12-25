import React from 'react';
import {interpolate, spring, staticFile} from 'remotion';

/* All UI is authored in a 1080x1920 coordinate space. */

const pop = (frame: number, fps = 30) => {
  const t = Math.min(1, Math.max(0, frame / 5));
  return {position: 'absolute', inset: 0, opacity: t, transform: `scale(${0.92 + 0.08 * t})`};
};

export const Watermark: React.FC<{text: string; opacity?: number}> = ({text, opacity = 0.1}) => (
  <div
    style={{
      position: 'absolute',
      top: '12%',
      left: 0,
      right: 0,
      textAlign: 'center',
      color: '#FFFFFF',
      opacity,
      fontSize: 28,
      fontWeight: 700,
      fontFamily: 'Oswald, sans-serif',
      letterSpacing: 1.5,
      pointerEvents: 'none',
      zIndex: 40,
      userSelect: 'none',
    }}
  >
    {text}
  </div>
);

export type Caption = {text: string; startFrame: number; endFrame: number; speaker: string | null};

const BADGE: Record<string, {bg: string; fg: string; label: string}> = {
  RAKA: {bg: '#E5E7EB', fg: '#1F2937', label: 'RAKA'},
  'KAK SARI': {bg: '#C084FC', fg: '#FFFFFF', label: 'KAK SARI'},
};

export const Subtitles: React.FC<{frame: number; captions: Caption[]}> = ({frame, captions}) => {
  const cap = captions.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!cap) return null;
  const f = frame - cap.startFrame;
  const b = cap.speaker ? BADGE[cap.speaker] : undefined;
  const t = Math.min(1, f / 4);
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom: '19%',
        textAlign: 'center',
        zIndex: 30,
        opacity: t,
        transform: `scale(${0.9 + 0.1 * t})`,
      }}
    >
      {b ? (
        <div style={{marginBottom: 10}}>
          <span
            style={{
              display: 'inline-block',
              background: b.bg,
              color: b.fg,
              borderRadius: 8,
              padding: '5px 16px',
              fontFamily: 'Oswald, sans-serif',
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: 1,
            }}
          >
            {b.label}
          </span>
        </div>
      ) : null}
      <div
        style={{
          fontFamily: 'Oswald, sans-serif',
          fontWeight: 700,
          fontSize: 66,
          lineHeight: 1.15,
          color: '#fff',
          textTransform: 'uppercase',
          WebkitTextStroke: '9px #111',
          paintOrder: 'stroke fill',
          letterSpacing: 0.5,
        }}
      >
        {cap.text}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- phone UI */

const PhoneShell: React.FC<{children: React.ReactNode; bg: string; dim?: boolean}> = ({children, bg}) => (
  <div style={{position: 'absolute', inset: 0, background: '#14172b'}}>
    <div
      style={{
        position: 'absolute',
        left: 18,
        right: 18,
        top: 70,
        bottom: -80,
        borderRadius: 90,
        border: '28px solid #C94A38',
        background: bg,
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  </div>
);

const StatusBar: React.FC<{time: string; dark?: boolean}> = ({time, dark}) => (
  <div
    style={{
      position: 'absolute',
      top: 26,
      left: 40,
      right: 40,
      display: 'flex',
      justifyContent: 'space-between',
      fontFamily: 'Oswald, sans-serif',
      fontWeight: 400,
      fontSize: 34,
      color: dark ? '#222' : '#cbd2e6',
    }}
  >
    <span>{time}</span>
    <span style={{display: 'flex', gap: 14, alignItems: 'center'}}>
      <span style={{letterSpacing: 2}}>▂▄▆</span>
      <span>4G</span>
      <span
        style={{
          width: 64,
          height: 28,
          border: '3px solid currentColor',
          borderRadius: 7,
          display: 'inline-block',
          position: 'relative',
        }}
      >
        <span style={{position: 'absolute', inset: 3, background: 'currentColor', borderRadius: 3, right: 10}} />
      </span>
    </span>
  </div>
);

export const CallUI: React.FC<{frame: number; name: string; clock: string; answerAt?: number}> = ({frame, name, clock, answerAt}) => {
  const answered = answerAt !== undefined && frame >= answerAt;
  const sec = answered ? Math.floor((frame - (answerAt as number)) / 30) + 1 : 0;
  const timer = `00:${String(sec).padStart(2, '0')}`;
  return (
    <div style={pop(frame) as any}>
      <PhoneShell bg="linear-gradient(180deg,#1a2540 0%,#26304f 55%,#434D6E 100%)">
        <StatusBar time={clock} />
        <div style={{position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center'}}>
          <div
            style={{
              width: 380,
              height: 380,
              borderRadius: '50%',
              background: '#C3CAD0',
              margin: '0 auto',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{position: 'absolute', left: 120, top: 80, width: 140, height: 140, borderRadius: '50%', background: '#F0F2F5'}} />
            <div style={{position: 'absolute', left: 60, top: 240, width: 260, height: 220, borderRadius: '50%', background: '#F0F2F5'}} />
          </div>
          <div style={{fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 84, color: '#fff', marginTop: 56}}>{name}</div>
          <div style={{fontFamily: 'Oswald, sans-serif', fontWeight: 400, fontSize: 48, color: '#b9c1d9', marginTop: 14}}>
            {answered ? timer : 'Panggilan masuk'}
          </div>
        </div>
        <div style={{position: 'absolute', bottom: 190, left: 0, right: 0, display: 'flex', justifyContent: 'space-around', padding: '0 150px'}}>
          <div style={{width: 160, height: 160, borderRadius: '50%', background: '#E04545', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 70, height: 22, background: '#fff', borderRadius: 11, transform: 'rotate(135deg)'}} />
          </div>
          {answered ? null : (
            <div style={{width: 160, height: 160, borderRadius: '50%', background: '#2FB45A', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{width: 70, height: 22, background: '#fff', borderRadius: 11, transform: 'rotate(-45deg)'}} />
            </div>
          )}
        </div>
      </PhoneShell>
    </div>
  );
};

const WaIcon: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.24, background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24">
      <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M8.8 8.3c.3 2.8 2.9 5.4 6 6l1.1-1.2-1.9-1-0.8.7c-.9-.4-1.6-1.1-2-2l.7-.8-1-1.9z" fill="#fff" />
    </svg>
  </div>
);

export const LockScreenUI: React.FC<{frame: number; time: string; sender: string; message: string}> = ({frame, time, sender, message}) => {
  const card = spring({frame: frame - 6, fps: 30, config: {damping: 14, stiffness: 160}});
  return (
    <div style={pop(frame) as any}>
      <PhoneShell bg="linear-gradient(180deg,#1d2150 0%,#2a2766 60%,#231f55 100%)">
        <div style={{position: 'absolute', inset: 0}}>
          <div style={{position: 'absolute', right: -160, bottom: 240, width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(#4a46a0aa,transparent 65%)'}} />
        </div>
        <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: 'Oswald, sans-serif', fontWeight: 200, fontSize: 330, color: '#fff', letterSpacing: 4}}>
          {time}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 640,
            left: 36,
            right: 36,
            borderRadius: 32,
            background: 'rgba(255,255,255,0.88)',
            padding: '28px 32px',
            transform: `translateY(${(1 - card) * -60}px) scale(${0.92 + 0.08 * card})`,
            opacity: Math.min(1, card * 1.4),
            boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 20, fontFamily: 'Oswald, sans-serif', fontSize: 34, color: '#555'}}>
            <WaIcon size={54} />
            <span>Pesan · sekarang</span>
          </div>
          <div style={{fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 54, color: '#111', marginTop: 20, textTransform: 'uppercase'}}>{sender}</div>
          <div style={{fontFamily: 'Oswald, sans-serif', fontWeight: 400, fontSize: 46, color: '#222', marginTop: 6, lineHeight: 1.2}}>{message}</div>
        </div>
      </PhoneShell>
    </div>
  );
};

export const ChatUI: React.FC<{frame: number; name: string; message: string; clock: string}> = ({frame, name, message, clock}) => {
  const b = spring({frame: frame - 8, fps: 30, config: {damping: 13, stiffness: 170}});
  return (
    <div style={pop(frame) as any}>
      <PhoneShell bg="#EFEAE2">
        <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 270, background: '#075E54'}} />
        <StatusBar time={clock} />
        <div style={{position: 'absolute', top: 100, left: 36, right: 36, display: 'flex', alignItems: 'center', gap: 26}}>
          <span style={{fontSize: 70, color: '#fff', fontFamily: 'Oswald, sans-serif'}}>‹</span>
          <div style={{width: 96, height: 96, borderRadius: '50%', background: '#C3CAD0'}} />
          <div style={{fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 54, color: '#fff'}}>{name}</div>
        </div>
        <div
          style={{
            position: 'absolute',
            top: 330,
            left: 0,
            right: 0,
            textAlign: 'center',
          }}
        >
          <span style={{background: '#E1F3FB', borderRadius: 14, padding: '8px 22px', fontFamily: 'Oswald, sans-serif', fontSize: 28, color: '#54656F'}}>HARI INI</span>
        </div>
        <div
          style={{
            position: 'absolute',
            top: 430,
            left: 30,
            maxWidth: 760,
            background: '#fff',
            borderRadius: '8px 34px 34px 34px',
            padding: '30px 38px',
            fontFamily: 'Oswald, sans-serif',
            fontSize: 52,
            lineHeight: 1.25,
            color: '#111',
            transform: `scale(${0.85 + 0.15 * b})`,
            transformOrigin: 'top left',
            opacity: Math.min(1, b * 1.5),
            boxShadow: '0 3px 0 rgba(0,0,0,0.12)',
          }}
        >
          {message}
        </div>
        <div style={{position: 'absolute', bottom: 150, left: 24, right: 24, display: 'flex', gap: 20, alignItems: 'center'}}>
          <div style={{flex: 1, height: 110, borderRadius: 55, background: '#fff', padding: '0 40px', display: 'flex', alignItems: 'center', fontFamily: 'Oswald, sans-serif', fontSize: 44, color: '#8696A0'}}>
            Ketik pesan
          </div>
          <div style={{width: 110, height: 110, borderRadius: '50%', background: '#00A884'}} />
        </div>
      </PhoneShell>
    </div>
  );
};

/* ------------------------------------------------------------ handwriting */

export const HandNote: React.FC<{frame: number}> = ({frame}) => {
  const drop = spring({frame, fps: 30, config: {damping: 14, stiffness: 110}});
  const titleP = interpolate(frame, [14, 62], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const strokes = [0, 1, 2, 3].map((i) =>
    interpolate(frame, [70 + i * 16, 82 + i * 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
  );
  const xs = [250, 340, 430, 520];
  // pen position
  let pen = {x: 120 + 640 * titleP, y: 220};
  let active = frame < 70;
  strokes.forEach((p, i) => {
    if (p > 0 && p < 1) {
      pen = {x: xs[i], y: 410 + 200 * p};
      active = true;
    }
  });
  const penOn = frame >= 14 && (active || frame < 140);
  return (
    <div style={{position: 'absolute', inset: 0, zIndex: 20}}>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(10,12,24,0.6)'}} />
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 380,
          width: 860,
          height: 900,
          background: '#FDFBF7',
          transform: `translateY(${(1 - drop) * -1400}px) rotate(-1.2deg)`,
          boxShadow: '0 30px 70px rgba(0,0,0,0.5)',
          borderRadius: 10,
          backgroundImage: 'repeating-linear-gradient(transparent 0 79px, #c9d3e6 79px 81px)',
          backgroundPosition: '0 70px',
        }}
      >
        <div style={{position: 'absolute', left: 70, top: 0, bottom: 0, width: 3, background: '#E88'}} />
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: 70,
            fontFamily: "'Patrick Hand', cursive",
            fontSize: 80,
            color: '#2a2a33',
            whiteSpace: 'nowrap',
            clipPath: `inset(-10px ${(1 - titleP) * 100}% -10px 0)`,
            letterSpacing: 1,
          }}
        >
          PESANAN POS RONDA
        </div>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={860} height={900}>
          {xs.map((x, i) => (
            <path
              key={i}
              d={`M ${x} 410 L ${x + 6} 610`}
              stroke="#2a2a33"
              strokeWidth={13}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={210}
              strokeDashoffset={210 * (1 - strokes[i])}
            />
          ))}
          {penOn ? (
            <g transform={`translate(${pen.x - 107 * 1.45},${pen.y - 318 * 1.45}) scale(1.45)`}>
              <image href={staticFile('hand_pen.svg')} x={0} y={0} width={320} height={320} />
              {/* forearm continues past the screen's bottom/right edge so the wrist is attached, not floating */}
              <polygon points="200,300 298,276 2600,1900 2600,3200 230,326" fill="#E5B084" />
              <path d="M 312 279 L 2600 1900" stroke="#3B2F2F" strokeWidth={3.5} fill="none" strokeLinecap="round" />
              <path d="M 221 321 L 2600 3200" stroke="#3B2F2F" strokeWidth={3.5} fill="none" strokeLinecap="round" />
            </g>
          ) : null}
        </svg>
      </div>
    </div>
  );
};

export const EndCard: React.FC<{frame: number; title: string; subtitle: string; footer: string}> = ({frame, title, subtitle, footer}) => {
  const t = Math.min(1, frame / 12);
  const s = spring({frame: frame - 6, fps: 30, config: {damping: 12, stiffness: 140}});
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 25,
        background: `rgba(8,10,20,${0.2 * t})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          fontFamily: 'Oswald, sans-serif',
          fontWeight: 700,
          fontSize: 230,
          color: '#FACC15',
          letterSpacing: 6,
          transform: `scale(${0.7 + 0.3 * s})`,
          opacity: Math.min(1, s * 1.5),
          textShadow: '0 8px 0 rgba(0,0,0,0.35)',
        }}
      >
        {title}
      </div>
      <div style={{fontFamily: 'Oswald, sans-serif', fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, marginTop: 10, opacity: t}}>{subtitle}</div>
      <div style={{position: 'absolute', bottom: 150, fontFamily: 'Oswald, sans-serif', fontWeight: 400, fontSize: 36, color: '#FDE68A', letterSpacing: 3, opacity: t * 0.85}}>{footer || null}</div>
    </div>
  );
};
