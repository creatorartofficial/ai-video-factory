import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import config from './video-config.json';

const FPS = 30;
const durationInSeconds = Math.max(3, Number(config.durationInSeconds) || 15);

export const Root: React.FC = () => (
  <Composition
    id="MainVideo"
    component={MainVideo}
    durationInFrames={Math.ceil(durationInSeconds * FPS)}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
