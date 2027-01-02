import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type CaptionCue = {
  start: number;
  end: number;
  text: string;
};

export const ProgressBar: React.FC<{ colorA?: string; colorB?: string }> = ({
  colorA = '#facc15',
  colorB = '#f97316',
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        height: 10,
        width: `${progress * 100}%`,
        background: `linear-gradient(90deg, ${colorA}, ${colorB})`,
        zIndex: 40,
      }}
    />
  );
};

export const Vignette: React.FC<{ color?: string; strength?: number }> = ({
  color = 'rgba(0,0,0,0.55)',
  strength = 60,
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background: `radial-gradient(circle, rgba(0,0,0,0) ${strength}%, ${color} 100%)`,
      zIndex: 20,
    }}
  />
);

export const SceneTag: React.FC<{ label: string; accent?: string }> = ({
  label,
  accent = '#facc15',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });

  return (
    <div
      style={{
        position: 'absolute',
        top: 72,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 35,
        transform: `scale(${0.85 + 0.15 * pop})`,
        opacity: pop,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(9,9,11,0.82)',
          border: `3px solid ${accent}`,
          color: '#ffffff',
          borderRadius: 999,
          padding: '12px 30px',
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: 1,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const CaptionPill: React.FC<{
  cues: CaptionCue[];
  accent?: string;
  bottom?: number;
}> = ({ cues, accent = '#facc15', bottom = 290 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const active = cues.find((c) => t >= c.start && t <= c.end);
  if (!active) return null;

  const localFrame = Math.max(0, Math.round((t - active.start) * fps));
  const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 190 } });
  const scale = interpolate(pop, [0, 1], [0.86, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        bottom,
        left: '5%',
        width: '90%',
        display: 'flex',
        justifyContent: 'center',
        zIndex: 45,
        transform: `scale(${scale})`,
        opacity: pop,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(0,0,0,0.82)',
          border: `4px solid ${accent}`,
          borderRadius: 28,
          padding: '20px 36px',
          color: '#ffffff',
          fontSize: 56,
          fontWeight: 800,
          textAlign: 'center',
          textTransform: 'uppercase',
          lineHeight: 1.15,
          boxShadow: '0 12px 40px rgba(0,0,0,0.45)',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

export const BottomProgressBar: React.FC<{ color?: string; height?: number }> = ({
  color = '#facc15',
  height = 8,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height,
        backgroundColor: 'rgba(255,255,255,0.18)',
        zIndex: 50,
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${progress * 100}%`,
          backgroundColor: color,
        }}
      />
    </div>
  );
};

export const WordHighlightCaption: React.FC<{
  cues: CaptionCue[];
  top?: number;
  highlightColor?: string;
}> = ({ cues, top = 340, highlightColor = '#facc15' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const active = cues.find((c) => t >= c.start && t <= c.end);
  if (!active) return null;

  const words = active.text.split(/\s+/).filter(Boolean);
  const progress = Math.min(
    0.999,
    Math.max(0, (t - active.start) / Math.max(0.05, active.end - active.start)),
  );
  const activeIndex = Math.floor(progress * words.length);

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: '6%',
        width: '88%',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '10px 14px',
        zIndex: 45,
        textAlign: 'center',
      }}
    >
      {words.map((word, idx) => {
        const isCurrent = idx === activeIndex;
        return (
          <span
            key={`${word}-${idx}`}
            style={{
              fontSize: 62,
              fontWeight: 900,
              lineHeight: 1.1,
              color: isCurrent ? highlightColor : '#ffffff',
              textShadow: '0 4px 12px rgba(0,0,0,0.9), 0 0 3px #000000',
              transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const PhysicsArrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  label?: string;
  strokeWidth?: number;
}> = ({ x1, y1, x2, y2, color = '#f472b6', label, strokeWidth = 10 }) => {
  const frame = useCurrentFrame();
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const dashOffset = -(frame * 5);

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 32 }}
    >
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray="24 14"
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
      />
      <g transform={`translate(${x2}, ${y2}) rotate(${angle})`}>
        <polygon points={`0,0 -28,-16 -28,16`} fill={color} />
      </g>
      {label && (
        <text
          x={(x1 + x2) / 2}
          y={(y1 + y2) / 2 - 20}
          textAnchor="middle"
          fill={color}
          fontSize={34}
          fontWeight={900}
          stroke="#000000"
          strokeWidth={6}
          paintOrder="stroke"
          style={{ opacity: Math.min(1, len / 100) }}
        >
          {label}
        </text>
      )}
    </svg>
  );
};
