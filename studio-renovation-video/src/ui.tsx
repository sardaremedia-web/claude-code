import React from 'react';
import * as THREE from 'three';
import {Img, staticFile} from 'remotion';
import {C, FONT, PANEL_W, VIEW_W, H_VIDEO} from './theme';
import {CHAPTERS, FINAL, PROBLEMS, STEPS, SUMMARY, ZONE_INFO} from './content';
import {Cam, PIL_X, RD, RH, RW, Seg, TOTAL_SEC, V3, clamp01, ease} from './timeline';
import {ZONES} from './scene/Room';

const ACCENT = '#FF6B3D';
const LS = '-0.02em';

const fade = (s: number, at: number, dur = 0.45) => clamp01((s - at) / dur);

const Reveal: React.FC<{s: number; at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({s, at, children, style}) => {
  const k = ease(fade(s, at));
  return <div style={{opacity: k, transform: `translateY(${(1 - k) * 18}px)`, ...style}}>{children}</div>;
};

const Eyebrow: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontWeight: 800, fontSize: 32, color: C.cream, letterSpacing: '0.04em', textTransform: 'uppercase', opacity: 0.75}}>{children}</div>
);

const H1: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 64}) => (
  <div style={{fontWeight: 800, fontSize: size, lineHeight: 1.05, color: C.creamSoft, letterSpacing: LS, marginTop: 10}}>{children}</div>
);

const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontWeight: 800, fontSize: 32, color: C.cream, letterSpacing: LS, marginTop: 22, marginBottom: 4}}>{children}</div>
);

const Body: React.FC<{children: React.ReactNode; bullet?: boolean; size?: number}> = ({children, bullet, size = 32}) => (
  <div style={{display: 'flex', gap: 14, fontWeight: 300, fontSize: size, lineHeight: 1.22, color: C.creamSoft, letterSpacing: LS, marginTop: 6}}>
    {bullet && <div style={{width: 12, height: 12, borderRadius: 6, background: C.cream, marginTop: size * 0.45, flexShrink: 0}} />}
    <div>{children}</div>
  </div>
);

const Badge: React.FC<{n: string; color?: string; size?: number}> = ({n, color = C.cream, size = 52}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: color,
      color: C.green,
      fontWeight: 800,
      fontSize: size * 0.55,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    {n}
  </div>
);

// ---------------- Прогресс ----------------
export const Progress: React.FC<{seg: Seg; g: number}> = ({seg, g}) => {
  const label =
    seg.chapter === 4 && seg.step ? `Қадам ${seg.step} / 6` : seg.chapter === 0 ? 'Кіріспе' : `Тарау ${seg.chapter} / 6`;
  const stepFrac = seg.chapter === 4 && seg.step ? seg.step / 6 : seg.chapter / 6;
  return (
    <div style={{position: 'absolute', left: 48, right: 48, bottom: 36}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <div style={{fontWeight: 800, fontSize: 32, color: C.cream, letterSpacing: LS}}>{label}</div>
        <div style={{fontWeight: 300, fontSize: 32, color: C.muted, letterSpacing: LS}}>{seg.chapter === 0 ? 'Жөндеу жоспары' : CHAPTERS[seg.chapter].title}</div>
      </div>
      <div style={{display: 'flex', gap: 6, marginTop: 12}}>
        {Array.from({length: 6}).map((_, i) => (
          <div key={i} style={{flex: 1, height: 8, borderRadius: 4, background: i < Math.round(stepFrac * 6) ? C.cream : 'rgba(245,216,171,0.18)'}} />
        ))}
      </div>
      <div style={{height: 3, marginTop: 8, background: 'rgba(245,216,171,0.12)'}}>
        <div style={{height: 3, width: `${(g / TOTAL_SEC) * 100}%`, background: 'rgba(245,216,171,0.55)'}} />
      </div>
    </div>
  );
};

// ---------------- Панель мазмұны ----------------
const PhotoBox: React.FC<{src: string; pos: string; h?: number; caption?: string}> = ({src, pos, h = 300, caption = 'Нақты фото'}) => (
  <div style={{position: 'relative', marginTop: 22, height: h, borderRadius: 18, overflow: 'hidden', border: `2px solid ${C.greenLine}`}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
    <div style={{position: 'absolute', left: 14, top: 12, background: 'rgba(21,23,28,0.78)', color: C.cream, fontWeight: 800, fontSize: 32, padding: '2px 14px', borderRadius: 10, letterSpacing: LS}}>
      {caption}
    </div>
  </div>
);

const IntroPanel: React.FC<{s: number}> = ({s}) => (
  <>
    <Reveal s={s} at={0.2}>
      <Eyebrow>Sardare Media · Жаркент</Eyebrow>
    </Reveal>
    <Reveal s={s} at={0.5}>
      <H1 size={70}>
        Подкаст
        <span style={{fontWeight: 300}}> + фото</span>
        <br />
        студия
      </H1>
    </Reveal>
    <Reveal s={s} at={1.2}>
      <Body size={36}>Жөндеу жоспары: ескі бөлмеден дайын студияға дейін.</Body>
    </Reveal>
    <Reveal s={s} at={2.0}>
      <Label>Видеоны қалай қолдану керек</Label>
      <Body bullet>Әр тарау басында тоқтатыңыз</Body>
      <Body bullet>Шеберге керек қадамды көрсетіңіз</Body>
      <Body bullet>Барлық өлшем — метрмен</Body>
    </Reveal>
    <Reveal s={s} at={3.2}>
      <PhotoBox src="photos/IMG_3193.jpeg" pos="50% 55%" h={300} caption="Қазіргі күйі" />
    </Reveal>
  </>
);

const DataPanel: React.FC<{s: number}> = ({s}) => {
  const tiles = [
    ['Ұзындығы × ені', '5,87 × 5,51 м'],
    ['Биіктігі', '2,84 м'],
    ['Ауданы', '≈ 32,3 м²'],
  ];
  return (
    <>
      <Reveal s={s} at={0.1}>
        <Eyebrow>Бөлме дерегі</Eyebrow>
        <H1>Өлшемдер</H1>
      </Reveal>
      <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20}}>
        {tiles.map(([a, b], i) => (
          <Reveal key={i} s={s} at={1 + i * 1.4}>
            <div style={{background: C.greenDeep, borderRadius: 16, padding: '12px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <div style={{fontWeight: 300, fontSize: 32, color: C.muted, letterSpacing: LS}}>{a}</div>
              <div style={{fontWeight: 800, fontSize: 44, color: C.cream, letterSpacing: LS}}>{b}</div>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal s={s} at={6}>
        <Label>Қабырғалар</Label>
        <Body bullet>2 бетон / сылақ — артқы, сол</Body>
        <Body bullet>2 шыны қалқа — оң, алдыңғы</Body>
      </Reveal>
      <Reveal s={s} at={9}>
        <Label>Нысандар</Label>
        <Body bullet>2 терезе (≈ 1,1 × 0,6 м, еденнен 1,9 м)</Body>
        <Body bullet>2 радиатор (≈ 0,9 × 0,55 м)</Body>
        <Body bullet>Пилястр, колонна, төбеде арқалық</Body>
      </Reveal>
    </>
  );
};

const ProblemPanel: React.FC<{s: number; i: number}> = ({s, i}) => {
  const p = PROBLEMS[i];
  return (
    <>
      <Reveal s={s} at={0.1}>
        <Eyebrow>Мәселе {i + 1} / 5</Eyebrow>
        <H1>{p.title}</H1>
      </Reveal>
      <Reveal s={s} at={1.6}>
        <Label>Неге мәселе?</Label>
        {p.why.map((w, k) => (
          <Body key={k} bullet>
            {w}
          </Body>
        ))}
      </Reveal>
      <Reveal s={s} at={3.2}>
        <div style={{marginTop: 22, background: C.cream, color: C.green, borderRadius: 16, padding: '14px 22px'}}>
          <div style={{fontWeight: 800, fontSize: 32, letterSpacing: LS}}>Шешімі →</div>
          <div style={{fontWeight: 300, fontSize: 32, letterSpacing: LS, lineHeight: 1.2}}>{p.fix}</div>
        </div>
      </Reveal>
      <Reveal s={s} at={2.4}>
        <PhotoBox src={p.photo} pos={p.pos} h={290} />
      </Reveal>
    </>
  );
};

const PlanPanel: React.FC<{s: number}> = ({s}) => (
  <>
    <Reveal s={s} at={0.1}>
      <Eyebrow>Жоспар · үстінен</Eyebrow>
      <H1>4 аймақ</H1>
    </Reveal>
    {ZONE_INFO.map((z, i) => (
      <Reveal key={i} s={s} at={3 + 6 * i}>
        <div style={{display: 'flex', gap: 18, marginTop: 24, alignItems: 'flex-start'}}>
          <Badge n={z.n} color={ZONES[i].color} />
          <div>
            <div style={{fontWeight: 800, fontSize: 36, color: C.creamSoft, letterSpacing: LS}}>{z.name}</div>
            <div style={{fontWeight: 800, fontSize: 32, color: C.cream, letterSpacing: LS}}>{z.size}</div>
            <div style={{fontWeight: 300, fontSize: 32, color: C.creamSoft, letterSpacing: LS, lineHeight: 1.2}}>{z.note}</div>
          </div>
        </div>
      </Reveal>
    ))}
  </>
);

const StepPanel: React.FC<{s: number; i: number}> = ({s, i}) => {
  const st = STEPS[i];
  const big = i === 5;
  return (
    <>
      <Reveal s={s} at={0.1}>
        <Eyebrow>Қадам {st.num} / 06</Eyebrow>
        <H1 size={60}>{st.title}</H1>
      </Reveal>
      <Reveal s={s} at={1.2}>
        <Label>Не істеу керек</Label>
      </Reveal>
      {st.todo.map((t, k) => (
        <Reveal key={k} s={s} at={1.6 + k * (big ? 3.4 : 2.2)}>
          <Body bullet>{t}</Body>
        </Reveal>
      ))}
      {st.material && (
        <Reveal s={s} at={11}>
          <Label>Материал</Label>
          <Body>{st.material}</Body>
        </Reveal>
      )}
      {st.volume && (
        <Reveal s={s} at={13}>
          <Label>Шамамен көлемі</Label>
          <Body>{st.volume}</Body>
        </Reveal>
      )}
      <Reveal s={s} at={big ? 19 : 15}>
        <div style={{marginTop: 24, background: C.cream, color: C.green, borderRadius: 16, padding: '14px 22px'}}>
          <div style={{fontWeight: 800, fontSize: 32, letterSpacing: LS}}>Кеңес</div>
          <div style={{fontWeight: 300, fontSize: 32, letterSpacing: LS, lineHeight: 1.2}}>{st.tip}</div>
        </div>
      </Reveal>
    </>
  );
};

const FinalPanel: React.FC<{s: number; i: number}> = ({s, i}) => {
  if (i === 4) {
    return (
      <>
        <Reveal s={s} at={0.1}>
          <Eyebrow>Дайын студия</Eyebrow>
          <H1>Бір бөлмеде 4 локация</H1>
        </Reveal>
        {FINAL.map((f, k) => (
          <Reveal key={k} s={s} at={0.8 + k * 0.6}>
            <div style={{display: 'flex', gap: 16, marginTop: 18, alignItems: 'center'}}>
              <Badge n={f.n} color={ZONES[k].color} size={46} />
              <div style={{fontWeight: 800, fontSize: 34, color: C.creamSoft, letterSpacing: LS}}>{f.name}</div>
            </div>
          </Reveal>
        ))}
        <Reveal s={s} at={3.5}>
          <Label>Түстер</Label>
          <div style={{display: 'flex', gap: 14, marginTop: 8}}>
            {[
              ['#203627', 'жасыл'],
              ['#F5D8AB', 'крем'],
              ['#15171C', 'графит'],
            ].map(([c, n]) => (
              <div key={c} style={{flex: 1}}>
                <div style={{height: 60, borderRadius: 12, background: c, border: `2px solid ${C.greenLine}`}} />
                <div style={{fontWeight: 300, fontSize: 32, color: C.creamSoft, letterSpacing: LS}}>{n}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </>
    );
  }
  const f = FINAL[i];
  return (
    <>
      <Reveal s={s} at={0.1}>
        <Eyebrow>Дайын студия · аймақ {f.n}</Eyebrow>
        <div style={{display: 'flex', gap: 18, alignItems: 'center', marginTop: 12}}>
          <Badge n={f.n} color={ZONES[i].color} size={64} />
          <H1>{f.name}</H1>
        </div>
      </Reveal>
      {f.items.map((t, k) => (
        <Reveal key={k} s={s} at={0.8 + k * 0.7}>
          <Body bullet size={34}>
            {t}
          </Body>
        </Reveal>
      ))}
    </>
  );
};

export const Panel: React.FC<{seg: Seg; s: number; g: number}> = ({seg, s, g}) => {
  let body: React.ReactNode = null;
  if (seg.id === 'intro') body = <IntroPanel s={s} />;
  else if (seg.id === 'data') body = <DataPanel s={s} />;
  else if (seg.id.startsWith('p') && seg.id.length === 2) body = <ProblemPanel s={s} i={Number(seg.id[1]) - 1} />;
  else if (seg.id === 'plan') body = <PlanPanel s={s} />;
  else if (seg.step) body = <StepPanel s={s} i={seg.step - 1} />;
  else if (seg.id.startsWith('f')) body = <FinalPanel s={s} i={Number(seg.id[1]) - 1} />;
  return (
    <div
      style={{
        position: 'absolute',
        left: VIEW_W,
        top: 0,
        width: PANEL_W,
        height: H_VIDEO,
        background: C.green,
        fontFamily: FONT,
        boxSizing: 'border-box',
        padding: '44px 48px 0 48px',
        overflow: 'hidden',
      }}
    >
      {body}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: `linear-gradient(transparent, ${C.green} 35%)`}} />
      <Progress seg={seg} g={g} />
    </div>
  );
};

// ---------------- Тақырып экраны ----------------
export const TitleCard: React.FC<{seg: Seg; s: number; g: number}> = ({seg, s, g}) => {
  const ch = CHAPTERS[seg.chapter];
  const k = ease(fade(s, 0, 0.5));
  const out = 1 - ease(fade(s, seg.dur - 0.35, 0.35));
  return (
    <div style={{position: 'absolute', inset: 0, background: C.green, fontFamily: FONT, overflow: 'hidden'}}>
      <Img src={staticFile('sardare.png')} style={{position: 'absolute', right: 120, top: 150, height: 780, opacity: 0.12}} />
      <div style={{position: 'absolute', left: 140, top: 250, opacity: k * out, transform: `translateX(${(1 - k) * -40}px)`}}>
        <div style={{fontWeight: 800, fontSize: 40, color: C.cream, letterSpacing: '0.06em', opacity: 0.7}}>ТАРАУ {ch.num}</div>
        <div style={{fontWeight: 800, fontSize: 150, color: C.creamSoft, letterSpacing: LS, lineHeight: 1.0, marginTop: 16}}>{ch.title}</div>
        <div style={{fontWeight: 300, fontSize: 52, color: C.cream, letterSpacing: LS, marginTop: 30, maxWidth: 1300, lineHeight: 1.2}}>{ch.sub}</div>
      </div>
      <div style={{position: 'absolute', left: 140, right: 140, bottom: 90, display: 'flex', gap: 10}}>
        {CHAPTERS.map((c, i) => (
          <div key={i} style={{flex: 1}}>
            <div style={{height: 8, borderRadius: 4, background: i <= seg.chapter ? C.cream : 'rgba(245,216,171,0.18)'}} />
            <div style={{fontWeight: i === seg.chapter ? 800 : 300, fontSize: 32, color: i === seg.chapter ? C.cream : C.muted, marginTop: 12, letterSpacing: LS}}>
              {c.num}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- 3D үстіндегі белгілер ----------------
const projector = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov, VIEW_W / H_VIDEO, 0.03, 80);
  c.position.set(...cam.p);
  c.up.set(0, 1, 0);
  c.lookAt(...cam.t);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  return (p: V3): [number, number, boolean] => {
    const v = new THREE.Vector3(...p).project(c);
    return [((v.x + 1) / 2) * VIEW_W, ((1 - v.y) / 2) * H_VIDEO, v.z < 1];
  };
};

const Tag: React.FC<{x: number; y: number; children: React.ReactNode; op?: number; big?: boolean; anchor?: 'c' | 'l'}> = ({x, y, children, op = 1, big, anchor = 'c'}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: anchor === 'c' ? 'translate(-50%,-50%)' : 'translate(0,-50%)',
      opacity: op,
      background: 'rgba(21,23,28,0.86)',
      color: C.cream,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: big ? 44 : 32,
      letterSpacing: LS,
      padding: big ? '8px 22px' : '4px 16px',
      borderRadius: 12,
      whiteSpace: 'nowrap',
      border: `2px solid rgba(245,216,171,0.35)`,
    }}
  >
    {children}
  </div>
);

const DimLine: React.FC<{a: V3; b: V3; label: string; proj: ReturnType<typeof projector>; k: number}> = ({a, b, label, proj, k}) => {
  if (k <= 0) return null;
  const [x1, y1] = proj(a);
  const bb: V3 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const [x2, y2] = proj(bb);
  const [mx, my] = proj([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  return (
    <>
      <svg style={{position: 'absolute', inset: 0}} width={VIEW_W} height={H_VIDEO}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.cream} strokeWidth={4} />
        <circle cx={x1} cy={y1} r={8} fill={C.cream} />
        <circle cx={x2} cy={y2} r={8} fill={C.cream} />
      </svg>
      <Tag x={mx} y={my} op={clamp01((k - 0.5) * 2)} big>
        {label}
      </Tag>
    </>
  );
};

export const Overlay: React.FC<{seg: Seg; s: number; cam: Cam}> = ({seg, s, cam}) => {
  const proj = projector(cam);
  const items: React.ReactNode[] = [];
  if (seg.id === 'data') {
    const d = 0.45;
    items.push(<DimLine key="w" a={[0, 0, RD + d]} b={[RW, 0, RD + d]} label="5,51 м" proj={proj} k={ease(fade(s, 1, 1.5))} />);
    items.push(<DimLine key="d" a={[RW + d, 0, RD]} b={[RW + d, 0, 0]} label="5,87 м" proj={proj} k={ease(fade(s, 2.4, 1.5))} />);
    items.push(<DimLine key="h" a={[0.08, 0, 0.08]} b={[0.08, RH, 0.08]} label="2,84 м" proj={proj} k={ease(fade(s, 3.8, 1.5))} />);
    const [ax, ay] = proj([RW / 2 - 0.6, 0, RD / 2 + 0.6]);
    items.push(
      <Tag key="a" x={ax} y={ay} big op={ease(fade(s, 5))}>
        ≈ 32,3 м²
      </Tag>,
    );
    const labels: [V3, string, number][] = [
      [[RW * 0.5, RH + 0.25, -0.1], 'Сылақ қабырға', 7],
      [[-0.1, RH + 0.25, RD * 0.4], 'Сылақ қабырға', 7.6],
      [[RW + 0.1, 1.3, RD * 0.55], 'Шыны қалқа', 8.2],
      [[RW * 0.3, 1.3, RD + 0.1], 'Шыны витрина', 8.8],
      [[PIL_X, RH + 0.15, RD * 0.82], 'Арқалық', 10.5],
      [[1.2, 2.2, 0], 'Терезе', 11.5],
      [[4.13, 2.2, 0], 'Терезе', 11.8],
    ];
    labels.forEach(([p, t, at], i) => {
      const [x, y] = proj(p);
      items.push(
        <Tag key={`l${i}`} x={x} y={y} op={ease(fade(s, at))}>
          {t}
        </Tag>,
      );
    });
  }
  if (seg.id === 'plan') {
    ZONES.forEach((z, i) => {
      const at = 3 + 6 * i;
      const k = ease(fade(s, at + 0.4));
      if (k <= 0) return;
      const [x, y] = proj([(z.min[0] + z.max[0]) / 2, 0, (z.min[1] + z.max[1]) / 2]);
      items.push(
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * k})`,
            opacity: k,
            textAlign: 'center',
            fontFamily: FONT,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(21,23,28,0.88)', padding: '6px 18px 6px 8px', borderRadius: 40}}>
            <Badge n={ZONE_INFO[i].n} color={z.color} size={48} />
            <div style={{textAlign: 'left'}}>
              <div style={{fontWeight: 800, fontSize: 32, color: C.creamSoft, letterSpacing: LS, whiteSpace: 'nowrap'}}>{ZONE_INFO[i].name}</div>
              <div style={{fontWeight: 300, fontSize: 32, color: C.cream, letterSpacing: LS, whiteSpace: 'nowrap'}}>{ZONE_INFO[i].size}</div>
            </div>
          </div>
        </div>,
      );
    });
    // Бөлме өлшемі — үстінен
    const k = ease(fade(s, 2.6));
    const [x1, y1] = proj([0, 0, -0.55]);
    const [x2] = proj([RW, 0, -0.55]);
    const [lx, ly1] = proj([-0.55, 0, 0]);
    const [, ly2] = proj([-0.55, 0, RD]);
    items.push(
      <div key="dims" style={{opacity: k}}>
        <svg style={{position: 'absolute', inset: 0}} width={VIEW_W} height={H_VIDEO}>
          <line x1={x1} y1={y1} x2={x2} y2={y1} stroke={C.cream} strokeWidth={3} />
          <line x1={lx} y1={ly1} x2={lx} y2={ly2} stroke={C.cream} strokeWidth={3} />
        </svg>
        <Tag x={(x1 + x2) / 2} y={y1}>
          5,51 м · артқы қабырға (терезе)
        </Tag>
        <div style={{position: 'absolute', left: lx, top: (ly1 + ly2) / 2, transform: 'translate(-50%,-50%) rotate(-90deg)'}}>
          <Tag x={0} y={0}>
            5,87 м · сол қабырға
          </Tag>
        </div>
      </div>,
    );
    const [ex, ey] = proj([(3.2 + 4.1) / 2, 0, RD + 0.3]);
    items.push(
      <Tag key="door" x={ex} y={ey} op={k}>
        кіру ↓
      </Tag>,
    );
  }
  if (seg.id.startsWith('p') && seg.id.length === 2) {
    const anchors: Record<string, V3> = {
      p1: [3.0, RH, 2.2],
      p2: [RW, 1.7, 3.6],
      p3: [4.1, RH - 0.05, 1.4],
      p4: [4.13, 0.4, 0.1],
      p5: [PIL_X, RH - 0.15, 2.9],
    };
    const [x, y, ok] = proj(anchors[seg.id]);
    const k = ease(fade(s, 2.6));
    if (ok)
      items.push(
        <div key="pin" style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`}}>
          <div style={{width: 74, height: 74, borderRadius: 37, background: ACCENT, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 10px rgba(255,107,61,0.3)'}}>
            {seg.id[1]}
          </div>
        </div>,
      );
  }
  // Қадам атауы (3D көріністің жоғарғы сол жағында)
  if (seg.step) {
    const st = STEPS[seg.step - 1];
    const big = 1 - ease(fade(s, 2.2, 0.6));
    items.push(
      <div key="stephdr" style={{position: 'absolute', left: 0, top: 0, right: 0, fontFamily: FONT}}>
        <div style={{position: 'absolute', inset: 0, height: 360, background: `linear-gradient(rgba(21,23,28,${0.75 * big}), transparent)`}} />
        <div style={{position: 'absolute', left: 44, top: 34, display: 'flex', alignItems: 'baseline', gap: 20 + 10 * big}}>
          <div style={{fontWeight: 800, fontSize: 48 + 110 * big, color: C.cream, letterSpacing: LS, lineHeight: 1}}>{st.num}</div>
          <div style={{fontWeight: 800, fontSize: 40 + 50 * big, color: '#fff', letterSpacing: LS, lineHeight: 1, textShadow: '0 2px 12px rgba(0,0,0,0.5)'}}>{st.title}</div>
        </div>
      </div>,
    );
  } else if (seg.chapter === 0 || seg.chapter === 5) {
    const t = seg.chapter === 0 ? 'Ескі күйі' : 'Дайын күйі';
    items.push(
      <div key="state" style={{position: 'absolute', left: 44, top: 34}}>
        <Tag x={0} y={22} anchor="l">
          {t}
        </Tag>
      </div>,
    );
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: VIEW_W, height: H_VIDEO, overflow: 'hidden', pointerEvents: 'none'}}>{items}</div>;
};

// ---------------- Қорытынды тізім ----------------
export const Summary: React.FC<{s: number; g: number; seg: Seg}> = ({s}) => (
  <div style={{position: 'absolute', inset: 0, background: C.green, fontFamily: FONT, padding: '60px 90px', boxSizing: 'border-box'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
      <div>
        <Eyebrow>Тарау 06 · Шеберлерге</Eyebrow>
        <H1 size={76}>Қорытынды тізім</H1>
      </div>
      <Img src={staticFile('sardare.png')} style={{height: 130}} />
    </div>
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 56, rowGap: 22, marginTop: 34}}>
      {SUMMARY.map((r, i) => (
        <Reveal key={i} s={s} at={0.4 + i * 0.5}>
          <div style={{display: 'flex', gap: 22, background: C.greenDeep, borderRadius: 18, padding: '18px 24px', minHeight: 196, boxSizing: 'border-box'}}>
            <div style={{fontWeight: 800, fontSize: 56, color: C.cream, letterSpacing: LS, lineHeight: 1}}>{r.num}</div>
            <div>
              <div style={{fontWeight: 800, fontSize: 38, color: C.creamSoft, letterSpacing: LS}}>{r.title}</div>
              <div style={{fontWeight: 300, fontSize: 32, color: C.creamSoft, letterSpacing: LS, lineHeight: 1.22, marginTop: 4}}>{r.text}</div>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
    <Reveal s={s} at={4} style={{position: 'absolute', left: 90, right: 90, bottom: 40}}>
      <div style={{display: 'flex', gap: 30, alignItems: 'center', fontWeight: 300, fontSize: 32, color: C.creamSoft, letterSpacing: LS}}>
        <span style={{fontWeight: 800, color: C.cream}}>Түстер:</span>
        {[
          ['#203627', 'қою жасыл'],
          ['#F5D8AB', 'крем'],
          ['#15171C', 'графит'],
        ].map(([c, n]) => (
          <span key={c} style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <span style={{width: 40, height: 40, borderRadius: 8, background: c, border: '2px solid rgba(245,216,171,0.4)', display: 'inline-block'}} />
            {n} {c}
          </span>
        ))}
        <span style={{marginLeft: 'auto'}}>Жарық: жылы 2700–3200K</span>
      </div>
    </Reveal>
  </div>
);
