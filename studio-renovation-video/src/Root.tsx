import React from 'react';
import {Composition} from 'remotion';
import {Renovation} from './Video';
import {FPS, H_VIDEO, W_VIDEO} from './theme';
import {TOTAL_FRAMES} from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition id="Renovation" component={Renovation} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W_VIDEO} height={H_VIDEO} />
);
