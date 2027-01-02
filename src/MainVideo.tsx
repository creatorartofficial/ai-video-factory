import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import captions from './captions.json';
import config from './video-config.json';
import { CaptionCue, CaptionPill, ProgressBar, SceneTag, Vignette } from './components/Overlays';
import { KineticHeadline, MetricCard } from './components/Templates';
import { Rocket3D } from './components/Rocket3D';

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const sceneLabel =
    t < 4
      ? '🚀 Hook: Space Engineering'
      : t < 9
        ? '01 • Nose Cone (Fairing)'
        : t < 14
          ? '02 • Fuel & Liquid Oxygen'
          : t < 19
            ? '03 • Engine Nozzle & Thrust'
            : '04 • Liftoff!';

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #090d16 58%, #020617 100%)',
        color: '#ffffff',
        fontFamily: 'Inter, "Noto Sans Devanagari", system-ui, sans-serif',
        overflow: 'hidden',
      }}
    >
      {config.useVoice && <Audio src={staticFile('voice.mp3')} volume={1.0} />}
      {config.usePad && <Audio src={staticFile('sfx/pad.wav')} volume={0.22} />}

      {/* Sound effects synced to scene cuts */}
      <Sequence from={0}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} /></Sequence>
      <Sequence from={120}><Audio src={staticFile('sfx/pop.wav')} volume={0.35} /></Sequence>
      <Sequence from={270}><Audio src={staticFile('sfx/pop.wav')} volume={0.35} /></Sequence>
      <Sequence from={420}><Audio src={staticFile('sfx/stamp.wav')} volume={0.4} /></Sequence>
      <Sequence from={570}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.5} /></Sequence>

      {/* Pure-code 3D Rocket world */}
      <Rocket3D frame={frame} fps={fps} width={width} height={height} />

      <Vignette color="rgba(2,6,23,0.62)" strength={52} />
      <ProgressBar colorA="#facc15" colorB="#ef4444" />
      <SceneTag label={sceneLabel} accent="#facc15" />

      {/* Scene 1: Opening Hook */}
      <Sequence from={0} durationInFrames={120}>
        <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingTop: 175 }}>
          <KineticHeadline text="ROCKET KAISE BANTA HAI?" fontSize={74} accent="#facc15" />
        </AbsoluteFill>
      </Sequence>

      {/* Scene 3: Animated Fuel Weight Metric */}
      <Sequence from={270} durationInFrames={150}>
        <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingTop: 210 }}>
          <MetricCard label="TOTAL WEIGHT = FUEL + OXYGEN" from={0} to={85} suffix="%" accent="#38bdf8" />
        </AbsoluteFill>
      </Sequence>

      {/* Scene 5: Liftoff Badge */}
      <Sequence from={570} durationInFrames={180}>
        <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingTop: 205 }}>
          <KineticHeadline text="3... 2... 1... LIFTOFF!" fontSize={80} accent="#ef4444" />
        </AbsoluteFill>
      </Sequence>

      <CaptionPill cues={captions as CaptionCue[]} bottom={260} accent="#facc15" />
    </AbsoluteFill>
  );
};
