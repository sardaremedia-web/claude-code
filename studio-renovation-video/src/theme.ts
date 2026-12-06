import {continueRender, delayRender, staticFile} from 'remotion';

export const C = {
  green: '#203627',
  greenDeep: '#16261B',
  greenLine: '#2F4D39',
  cream: '#F5D8AB',
  creamSoft: '#F7E9D2',
  graphite: '#15171C',
  white: '#FFFFFF',
  muted: 'rgba(245,216,171,0.62)',
};

export const FPS = 30;
export const W_VIDEO = 1920;
export const H_VIDEO = 1080;
export const VIEW_W = 1248; // 65% — 3D көрініс
export const PANEL_W = W_VIDEO - VIEW_W; // 35% — ақпарат панелі

export const FONT = "'Manrope', 'DejaVu Sans', sans-serif";

const RANGES = {
  latin:
    'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  'cyrillic-ext': 'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F',
};

let fontsStarted = false;
export const loadFonts = () => {
  if (fontsStarted || typeof document === 'undefined') return;
  fontsStarted = true;
  const handle = delayRender('Manrope қарпін жүктеу');
  const faces: FontFace[] = [];
  for (const weight of [300, 800]) {
    for (const [subset, range] of Object.entries(RANGES)) {
      const url = staticFile(`fonts/manrope-${subset}-${weight}-normal.woff2`);
      faces.push(
        new FontFace('Manrope', `url(${url}) format('woff2')`, {
          weight: String(weight),
          unicodeRange: range,
        }),
      );
    }
  }
  Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      return document.fonts.ready;
    })
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
