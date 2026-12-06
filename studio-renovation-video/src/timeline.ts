import {FPS} from './theme';

export type V3 = [number, number, number];
export type Cam = {p: V3; t: V3; fov: number};
export type CamKey = {at: number; p: V3; t: V3; fov?: number};

export type Seg = {
  id: string;
  kind: 'title' | 'scene' | 'summary';
  chapter: number; // 0..6
  dur: number; // секунд
  start: number; // секунд (есептеледі)
  keys?: CamKey[];
  camFn?: (s: number) => Cam;
  continueCam?: boolean;
  step?: number; // 1..6
};

// Бөлме өлшемі (метр)
export const RW = 5.51; // X
export const RD = 5.87; // Z
export const RH = 2.84; // Y
export const PIL_X = 2.6; // пилястр / колонна / арқалық осі

const CENTER: V3 = [RW / 2, 0.6, RD / 2];

export const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const orbit =
  (o: {c?: V3; r: number; h: number; a0: number; a1: number; dur: number; fov?: number; easeIt?: boolean}) =>
  (s: number): Cam => {
    const c = o.c ?? CENTER;
    const k = o.easeIt === false ? clamp01(s / o.dur) : ease(s / o.dur);
    const a = lerp(o.a0, o.a1, k);
    return {p: [c[0] + o.r * Math.sin(a), c[1] + o.h, c[2] + o.r * Math.cos(a)], t: c, fov: o.fov ?? 42};
  };

const TITLE = 2.5;
const title = (chapter: number): Omit<Seg, 'start'> => ({id: `title${chapter}`, kind: 'title', chapter, dur: TITLE});

const TOP: CamKey = {at: 0, p: [RW / 2, 9.4, RD / 2 + 0.12], t: [RW / 2, 0, RD / 2], fov: 50};

const RAW: Omit<Seg, 'start'>[] = [
  // 0. КІРІСПЕ
  title(0),
  {
    id: 'intro',
    kind: 'scene',
    chapter: 0,
    dur: 14,
    keys: [
      {at: 0, p: [3.65, 1.6, 8.4], t: [3.5, 1.4, 3.0], fov: 60},
      {at: 3.2, p: [3.6, 1.6, 5.1], t: [3.2, 1.45, 1.0], fov: 66},
      {at: 7, p: [3.4, 1.6, 4.4], t: [0.4, 1.4, 1.9], fov: 66},
      {at: 10.5, p: [3.1, 1.6, 3.7], t: [0.3, 1.3, 4.8], fov: 66},
      {at: 14, p: [2.3, 1.6, 3.0], t: [5.3, 1.5, 4.9], fov: 66},
    ],
  },
  // 1. БӨЛМЕ ДЕРЕГІ
  title(1),
  {id: 'data', kind: 'scene', chapter: 1, dur: 22, camFn: orbit({r: 8.6, h: 6.0, a0: 0.5, a1: 0.9, dur: 22, fov: 42})},
  // 2. МӘСЕЛЕЛЕР
  title(2),
  {
    id: 'p1',
    kind: 'scene',
    chapter: 2,
    dur: 8,
    keys: [
      {at: 0, p: [2.75, 1.6, 5.4], t: [2.75, 1.6, 0], fov: 64},
      {at: 2.8, p: [1.6, 1.3, 5.2], t: [3.4, 2.84, 1.6], fov: 66},
      {at: 8, p: [1.8, 1.3, 5.0], t: [3.4, 2.84, 1.6], fov: 66},
    ],
  },
  {
    id: 'p2',
    kind: 'scene',
    chapter: 2,
    dur: 8,
    continueCam: true,
    keys: [
      {at: 2.8, p: [0.8, 1.55, 1.0], t: [5.51, 1.3, 4.3], fov: 68},
      {at: 8, p: [0.8, 1.55, 1.3], t: [5.51, 1.3, 4.5], fov: 68},
    ],
  },
  {
    id: 'p3',
    kind: 'scene',
    chapter: 2,
    dur: 8,
    continueCam: true,
    keys: [
      {at: 2.8, p: [2.0, 1.35, 5.0], t: [2.9, 2.8, 2.4], fov: 68},
      {at: 8, p: [1.9, 1.35, 4.8], t: [2.9, 2.8, 2.3], fov: 68},
    ],
  },
  {
    id: 'p4',
    kind: 'scene',
    chapter: 2,
    dur: 8,
    continueCam: true,
    keys: [
      {at: 2.8, p: [2.75, 1.45, 4.3], t: [2.75, 1.35, 0], fov: 64},
      {at: 8, p: [2.75, 1.45, 4.0], t: [2.75, 1.35, 0], fov: 64},
    ],
  },
  {
    id: 'p5',
    kind: 'scene',
    chapter: 2,
    dur: 8,
    continueCam: true,
    keys: [
      {at: 2.8, p: [5.25, 1.35, 2.94], t: [2.6, 1.75, 2.94], fov: 80},
      {at: 8, p: [5.15, 1.35, 2.94], t: [2.6, 1.75, 2.94], fov: 80},
    ],
  },
  // 3. ЖОСПАР
  title(3),
  {
    id: 'plan',
    kind: 'scene',
    chapter: 3,
    dur: 27,
    keys: [
      {at: 0, p: [9.0, 7.0, 10.0], t: [RW / 2, 0.4, RD / 2], fov: 42},
      {...TOP, at: 2.6},
      {...TOP, at: 27},
    ],
  },
  // 4. ЖӨНДЕУ — 6 ҚАДАМ
  title(4),
  {id: 'step1', kind: 'scene', chapter: 4, step: 1, dur: 29, camFn: orbit({c: [2.5, 0.8, 2.6], r: 8.0, h: 5.6, a0: 0.5, a1: 0.85, dur: 29, fov: 44})},
  {
    id: 'step2',
    kind: 'scene',
    chapter: 4,
    step: 2,
    dur: 29,
    keys: [
      {at: 0, p: [1.0, 1.3, 5.5], t: [3.4, 2.8, 1.4], fov: 70},
      {at: 29, p: [1.5, 1.3, 5.3], t: [3.6, 2.7, 1.2], fov: 70},
    ],
  },
  {
    id: 'step3',
    kind: 'scene',
    chapter: 4,
    step: 3,
    dur: 29,
    keys: [
      {at: 0, p: [4.7, 1.5, 4.9], t: [0, 1.3, 2.5], fov: 64},
      {at: 11, p: [4.3, 1.5, 4.6], t: [0, 1.3, 2.6], fov: 64},
      {at: 13.5, p: [3.0, 1.45, 4.5], t: [4.15, 1.4, 0], fov: 64},
      {at: 23, p: [3.25, 1.45, 4.1], t: [4.15, 1.4, 0], fov: 64},
      {at: 25.5, p: [4.2, 1.6, 5.2], t: [1.6, 1.4, 0], fov: 68},
      {at: 29, p: [4.4, 1.6, 5.3], t: [1.4, 1.4, 0], fov: 68},
    ],
  },
  {
    id: 'step4',
    kind: 'scene',
    chapter: 4,
    step: 4,
    dur: 29,
    keys: [
      {at: 0, p: [0.9, 1.6, 0.9], t: [5.51, 1.3, 4.4], fov: 70},
      {at: 12.5, p: [0.9, 1.6, 0.9], t: [5.51, 1.3, 4.7], fov: 70},
      {at: 15, p: [0.9, 1.6, 0.9], t: [3.8, 1.3, 5.87], fov: 70},
      {at: 29, p: [1.1, 1.6, 1.1], t: [3.4, 1.3, 5.87], fov: 70},
    ],
  },
  {
    id: 'step5',
    kind: 'scene',
    chapter: 4,
    step: 5,
    dur: 29,
    keys: [
      {at: 0, p: [2.3, 1.3, 4.9], t: [4.1, 2.0, 0.6], fov: 72},
      {at: 15, p: [2.4, 1.3, 4.7], t: [4.1, 1.9, 0.6], fov: 72},
      {at: 17.5, p: [1.4, 2.0, 1.6], t: [4.4, 0.4, 4.0], fov: 68},
      {at: 29, p: [1.4, 2.0, 1.8], t: [4.4, 0.4, 4.0], fov: 68},
    ],
  },
  {id: 'step6', kind: 'scene', chapter: 4, step: 6, dur: 32, camFn: orbit({r: 8.4, h: 6.0, a0: 0.35, a1: 1.2, dur: 32, fov: 42})},
  // 5. ДАЙЫН СТУДИЯ
  title(5),
  {
    id: 'f1',
    kind: 'scene',
    chapter: 5,
    dur: 7,
    keys: [
      {at: 0, p: [3.3, 1.45, 2.62], t: [0, 1.2, 2.62], fov: 60},
      {at: 7, p: [2.9, 1.4, 2.62], t: [0, 1.2, 2.62], fov: 60},
    ],
  },
  {
    id: 'f2',
    kind: 'scene',
    chapter: 5,
    dur: 7,
    keys: [
      {at: 0, p: [4.13, 1.3, 2.86], t: [4.13, 1.3, 0], fov: 44},
      {at: 7, p: [4.13, 1.3, 2.62], t: [4.13, 1.3, 0], fov: 44},
    ],
  },
  {
    id: 'f3',
    kind: 'scene',
    chapter: 5,
    dur: 7,
    keys: [
      {at: 0, p: [2.3, 1.2, 4.1], t: [5.5, 1.0, 4.0], fov: 50},
      {at: 7, p: [2.6, 1.15, 3.8], t: [5.5, 1.0, 4.0], fov: 50},
    ],
  },
  {
    id: 'f4',
    kind: 'scene',
    chapter: 5,
    dur: 7,
    keys: [
      {at: 0, p: [2.75, 1.6, 3.85], t: [0.1, 1.15, 5.1], fov: 60},
      {at: 7, p: [2.45, 1.6, 4.0], t: [0.1, 1.15, 5.1], fov: 60},
    ],
  },
  {id: 'f5', kind: 'scene', chapter: 5, dur: 11, camFn: orbit({r: 8.6, h: 5.4, a0: 0.25, a1: 1.3, dur: 11, fov: 42})},
  // 6. ҚОРЫТЫНДЫ
  title(6),
  {id: 'summary', kind: 'summary', chapter: 6, dur: 20},
];

export const SEGMENTS: Seg[] = (() => {
  let t = 0;
  return RAW.map((s) => {
    const seg = {...s, start: t} as Seg;
    t += s.dur;
    return seg;
  });
})();

export const TOTAL_SEC = SEGMENTS.reduce((a, s) => a + s.dur, 0);
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS);

export const segAt = (g: number): Seg => {
  for (const s of SEGMENTS) if (g < s.start + s.dur) return s;
  return SEGMENTS[SEGMENTS.length - 1];
};
const segById = (id: string) => SEGMENTS.find((s) => s.id === id)!;

const evalKeys = (keys: CamKey[], s: number): Cam => {
  const fov = (k: CamKey) => k.fov ?? 60;
  if (s <= keys[0].at) return {p: keys[0].p, t: keys[0].t, fov: fov(keys[0])};
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (s <= b.at) {
      const k = ease((s - a.at) / (b.at - a.at));
      return {p: lerp3(a.p, b.p, k), t: lerp3(a.t, b.t, k), fov: lerp(fov(a), fov(b), k)};
    }
  }
  const l = keys[keys.length - 1];
  return {p: l.p, t: l.t, fov: fov(l)};
};

const camForSeg = (seg: Seg, s: number): Cam => {
  if (seg.camFn) return seg.camFn(s);
  let keys = seg.keys ?? [];
  if (seg.continueCam) {
    const idx = SEGMENTS.indexOf(seg);
    const prev = SEGMENTS[idx - 1];
    const pc = camForSeg(prev, prev.dur);
    keys = [{at: 0, p: pc.p, t: pc.t, fov: pc.fov}, ...keys];
  }
  return evalKeys(keys, s);
};

export const camAt = (g: number): Cam => {
  const seg = segAt(g);
  return camForSeg(seg, g - seg.start);
};

// ---------------- Жөндеу күйі ----------------
const SCHED: Record<string, [string, number, number]> = {
  shield: ['step1', 3, 5],
  wires: ['step1', 4.5, 13],
  sockets: ['step1', 7, 15],
  ceilWires: ['step1', 13, 19],
  lampsOff: ['step2', 3, 6],
  ceilOld: ['step2', 5.5, 11],
  ceilNew: ['step2', 10, 17],
  beam: ['step2', 15, 18],
  ledPanels: ['step2', 17, 21],
  wiresHide: ['step3', 1, 3],
  paintLeft: ['step3', 3, 11],
  felt: ['step3', 13.5, 15],
  slats: ['step3', 14, 23],
  paintOther: ['step3', 24, 27.5],
  rail: ['step4', 3, 6.5],
  curtainR: ['step4', 6.5, 13.5],
  curtainF: ['step4', 15, 22],
  acoustic: ['step5', 3, 9],
  windowPanel: ['step5', 9, 12],
  radScreens: ['step5', 12, 16],
  rugs: ['step5', 18, 22],
  photoGear: ['step6', 3, 9],
  furnA: ['step6', 9, 15],
  logo: ['step6', 13, 17],
  furnB: ['step6', 16, 21],
  grim: ['step6', 21, 25],
  ledStrip: ['step6', 25, 28],
  warm: ['step6', 25, 29],
};

export type RState = Record<keyof typeof SCHED, number> & {
  highlight: string | null;
  hl: number; // 0..1 белгілеу күші
  zones: [number, number, number, number];
  divider: number;
};

export const stateAt = (g: number): RState => {
  const st: any = {};
  for (const [k, [sid, a, b]] of Object.entries(SCHED)) {
    const s0 = segById(sid).start;
    st[k] = clamp01((g - s0 - a) / (b - a));
  }
  const seg = segAt(g);
  const s = g - seg.start;
  const hlMap: Record<string, string> = {p1: 'ceiling', p2: 'glass', p3: 'lamps', p4: 'radiators', p5: 'structure'};
  st.highlight = hlMap[seg.id] ?? null;
  st.hl = st.highlight ? clamp01((s - 2.2) / 0.8) * (0.65 + 0.35 * Math.sin(s * 5)) : 0;
  st.divider = seg.id === 'p5' ? clamp01((s - 3) / 1.5) : 0;
  const z = (i: number) => (seg.id === 'plan' ? clamp01((s - (3 + 6 * i)) / 1.2) : 0);
  st.zones = [z(0), z(1), z(2), z(3)];
  return st as RState;
};

export const stepLocal = (g: number) => {
  const seg = segAt(g);
  return {seg, s: g - seg.start};
};
