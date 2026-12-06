import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {FPS, H_VIDEO, VIEW_W, loadFonts} from './theme';
import {camAt, segAt, stateAt} from './timeline';
import {RoomScene, logoImage} from './scene/Room';
import {Overlay, Panel, Summary, TitleCard} from './ui';

loadFonts();

// Логотип суретін 3D-канвас құрылмай тұрып жүктеп аламыз
let logoReady = false;
const logoWaiters: (() => void)[] = [];
if (typeof window !== 'undefined') {
  const h = delayRender('S логотипі');
  const img = new Image();
  img.onload = () => {
    logoImage.img = img;
    logoReady = true;
    logoWaiters.forEach((f) => f());
    continueRender(h);
  };
  img.onerror = () => continueRender(h);
  img.src = staticFile('sardare.png');
}
const useLogoReady = () => {
  const [ok, setOk] = React.useState(logoReady);
  React.useEffect(() => {
    if (!ok) logoWaiters.push(() => setOk(true));
  }, [ok]);
  return ok;
};

export const Renovation: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useLogoReady();
  const g = frame / FPS;
  const seg = segAt(g);
  const s = g - seg.start;

  if (seg.kind === 'title') return <TitleCard seg={seg} s={s} g={g} />;
  if (seg.kind === 'summary') return <Summary seg={seg} s={s} g={g} />;

  const cam = camAt(g);
  const st = stateAt(g);
  // Сахна басында қысқа ағару (тақырып экранынан кейін)
  const fadeIn = Math.min(1, s / 0.4);
  return (
    <AbsoluteFill style={{background: '#121614'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: VIEW_W, height: H_VIDEO, opacity: fadeIn}}>
        {ready && (
        <ThreeCanvas
          width={VIEW_W}
          height={H_VIDEO}
          flat
          gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}
          dpr={1}
        >
          <RoomScene st={st} cam={cam} />
        </ThreeCanvas>
        )}
        <Overlay seg={seg} s={s} cam={cam} />
      </div>
      <Panel seg={seg} s={s} g={g} />
    </AbsoluteFill>
  );
};
