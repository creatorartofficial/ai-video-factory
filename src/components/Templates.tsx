import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const KineticHeadline: React.FC<{
  text: string;
  accent?: string;
  fontSize?: number;
}> = ({ text, accent = '#facc15', fontSize = 84 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 18,
        padding: '0 64px',
        textAlign: 'center',
      }}
    >
      {words.map((word, idx) => {
        const pop = spring({
          frame: Math.max(0, frame - idx * 4),
          fps,
          config: { damping: 12, stiffness: 200 },
        });
        const isHighlight = idx === words.length - 1;
        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: 'inline-block',
              fontSize,
              fontWeight: 900,
              lineHeight: 1.05,
              color: isHighlight ? '#09090b' : '#ffffff',
              backgroundColor: isHighlight ? accent : 'transparent',
              padding: isHighlight ? '8px 22px' : '8px 4px',
              borderRadius: isHighlight ? 20 : 0,
              transform: `scale(${0.7 + 0.3 * pop}) translateY(${(1 - pop) * 24}px)`,
              opacity: pop,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const ChatBubble: React.FC<{
  text: string;
  side: 'left' | 'right';
  time?: string;
  delayFrames?: number;
}> = ({ text, side, time = '12:04', delayFrames = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 15, stiffness: 180 },
  });
  const isRight = side === 'right';

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isRight ? 'flex-end' : 'flex-start',
        width: '100%',
        opacity: pop,
        transform: `translateY(${(1 - pop) * 20}px) scale(${0.92 + 0.08 * pop})`,
      }}
    >
      <div
        style={{
          maxWidth: '78%',
          backgroundColor: isRight ? '#005c4b' : '#202c33',
          color: '#e9edef',
          borderRadius: 24,
          padding: '20px 26px',
          fontSize: 38,
          lineHeight: 1.25,
          fontWeight: 500,
        }}
      >
        <div>{text}</div>
        <div
          style={{
            marginTop: 8,
            fontSize: 22,
            opacity: 0.7,
            textAlign: 'right',
          }}
        >
          {time} {isRight ? '✓✓' : ''}
        </div>
      </div>
    </div>
  );
};

export const MetricCard: React.FC<{
  label: string;
  from: number;
  to: number;
  prefix?: string;
  suffix?: string;
  accent?: string;
}> = ({ label, from, to, prefix = '', suffix = '', accent = '#22c55e' }) => {
  const frame = useCurrentFrame();
  const value = Math.round(
    interpolate(frame, [0, 45], [from, to], { extrapolateRight: 'clamp' }),
  );

  return (
    <div
      style={{
        width: '82%',
        backgroundColor: 'rgba(15,23,42,0.88)',
        border: `2px solid rgba(255,255,255,0.14)`,
        borderRadius: 32,
        padding: '44px 48px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 30, color: '#94a3b8', fontWeight: 700, marginBottom: 16 }}>
        {label}
      </div>
      <div style={{ fontSize: 96, color: accent, fontWeight: 900, letterSpacing: -2 }}>
        {prefix}
        {value.toLocaleString()}
        {suffix}
      </div>
    </div>
  );
};

export const VectorCharacter: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rms?: number[];
  shirtColor?: string;
  skinColor?: string;
}> = ({
  x = 540,
  y = 1040,
  scale = 1,
  rms = [],
  shirtColor = '#2563eb',
  skinColor = '#f1c27d',
}) => {
  const frame = useCurrentFrame();
  const loudness = rms[frame] ?? 0;
  const mouthOpen = loudness > 0.14 ? Math.min(18, loudness * 28) : 4;
  const isBlinking = frame % 110 > 105;
  const breathe = Math.sin(frame / 18) * 5;

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <g transform={`translate(${x}, ${y + breathe}) scale(${scale})`}>
        {/* Shoulders / Torso */}
        <path
          d="M -110 260 C -110 120, -65 75, 0 75 C 65 75, 110 120, 110 260 Z"
          fill={shirtColor}
          stroke="#111827"
          strokeWidth="6"
        />
        {/* Neck */}
        <rect x="-24" y="38" width="48" height="48" rx="14" fill={skinColor} stroke="#111827" strokeWidth="5" />
        {/* Head */}
        <ellipse cx="0" cy="-35" rx="76" ry="88" fill={skinColor} stroke="#111827" strokeWidth="6" />
        {/* Hair */}
        <path
          d="M -78 -48 C -80 -128, 80 -128, 78 -48 C 52 -90, -52 -90, -78 -48 Z"
          fill="#1f2937"
          stroke="#111827"
          strokeWidth="5"
        />
        {/* Eyes */}
        {isBlinking ? (
          <>
            <line x1="-38" y1="-34" x2="-14" y2="-34" stroke="#111827" strokeWidth="6" strokeLinecap="round" />
            <line x1="14" y1="-34" x2="38" y2="-34" stroke="#111827" strokeWidth="6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="-26" cy="-34" r="9" fill="#111827" />
            <circle cx="26" cy="-34" r="9" fill="#111827" />
          </>
        )}
        {/* Lip-synced mouth */}
        <ellipse cx="0" cy="14" rx="20" ry={mouthOpen} fill="#7f1d1d" stroke="#111827" strokeWidth="4" />
      </g>
    </svg>
  );
};
