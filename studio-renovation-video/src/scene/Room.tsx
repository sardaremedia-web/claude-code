import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import {Cam, PIL_X, RD, RH, RState, RW, V3, clamp01} from '../timeline';
import {ACCENT, Box, BoxMM, Cable, Highlight, Mat, Pop, Rod, aim, rng, useCanvasTex} from './parts';

// ---------------- Тұрақты өлшемдер ----------------
const PIL0 = PIL_X - 0.15; // 2.45
const PIL1 = PIL_X + 0.15; // 2.75
const WIN = [
  {x0: 0.65, x1: 1.75}, // сол терезе
  {x0: 3.58, x1: 4.68}, // оң терезе (подкаст A)
];
const WIN_Y0 = 1.9;
const WIN_Y1 = 2.5;
const RAD = [
  {cx: 1.2, w: 0.9},
  {cx: 4.13, w: 0.9},
];
const RAD_Y0 = 0.1;
const RAD_Y1 = 0.65;
const DOOR = {x0: 3.2, x1: 4.1};
const LOGO_C: V3 = [4.13, 1.42, 0.075];
const LAMPS: {p: V3; alongZ?: boolean}[] = [
  {p: [1.25, RH - 0.03, 1.4]},
  {p: [4.1, RH - 0.03, 1.4]},
  {p: [1.25, RH - 0.03, 4.3]},
  {p: [4.1, RH - 0.03, 4.3]},
  {p: [PIL_X, RH - 0.33, 3.2], alongZ: true},
];
const LED_PANELS: [number, number][] = [
  [1.25, 1.2],
  [1.25, 2.9],
  [1.25, 4.6],
  [4.15, 0.55],
  [4.15, 2.75],
  [4.15, 5.2],
];
const ACOUSTIC: [number, number][] = [
  [3.5, 1.65],
  [4.8, 1.65],
  [3.55, 3.95],
  [4.8, 3.95],
];

const COL = {
  wallOld: '#E2E2DD',
  wallWhite: '#F7F7F5',
  wallCream: '#EFE6D6',
  ceilYellow: '#C9D02B',
  graphite: '#15171C',
  green: '#203627',
  slat: '#2A4632',
  velvet: '#2C4B37',
  cream: '#F5D8AB',
  boucle: '#EEDFC4',
  wood: '#B88A57',
  frame: '#F4F4F2',
};

// ---------------- Камера ----------------
const CameraRig: React.FC<{cam: Cam}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.near = 0.03;
  camera.far = 80;
  camera.fov = cam.fov;
  camera.up.set(0, 1, 0);
  camera.position.set(...cam.p);
  camera.lookAt(...cam.t);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};

// ---------------- Текстуралар ----------------
const useFloorTex = () =>
  useCanvasTex(
    1024,
    1024,
    (g) => {
      const r = rng(7);
      g.fillStyle = '#9C9D9A';
      g.fillRect(0, 0, 1024, 1024);
      const plankW = 1024 / 6;
      for (let i = 0; i < 6; i++) {
        let y = -r() * 400;
        while (y < 1024) {
          const len = 380 + r() * 300;
          const shade = 140 + r() * 40;
          g.fillStyle = `rgb(${shade},${shade + 2},${shade + 2})`;
          g.fillRect(i * plankW + 2, y + 2, plankW - 4, len - 4);
          for (let k = 0; k < 40; k++) {
            const gx = i * plankW + 6 + r() * (plankW - 12);
            const s2 = shade - 30 + r() * 60;
            g.strokeStyle = `rgba(${s2},${s2},${s2 + 6},0.45)`;
            g.lineWidth = 1 + r() * 2;
            g.beginPath();
            g.moveTo(gx, y + 4);
            g.bezierCurveTo(gx + r() * 8 - 4, y + len * 0.3, gx + r() * 8 - 4, y + len * 0.6, gx + r() * 6 - 3, y + len - 4);
            g.stroke();
          }
          g.fillStyle = 'rgba(60,60,65,0.55)';
          g.fillRect(i * plankW, y, plankW, 3);
          y += len;
        }
        g.fillStyle = 'rgba(70,70,75,0.6)';
        g.fillRect(i * plankW, 0, 2, 1024);
      }
    },
    [4.5, 4.5],
  );

const useStripeTex = () =>
  useCanvasTex(
    512,
    256,
    (g) => {
      g.fillStyle = '#EDE3DA';
      g.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 16; i++) {
        g.fillStyle = i % 2 ? '#B8323A' : '#F2ECE6';
        g.fillRect(i * 32, 0, 32, 150);
      }
      g.fillStyle = '#7d6f66';
      g.fillRect(0, 150, 512, 106);
    },
    [3, 1],
  );

const useGlowTex = () =>
  useCanvasTex(256, 256, (g) => {
    const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    grd.addColorStop(0, 'rgba(255,214,150,1)');
    grd.addColorStop(0.45, 'rgba(255,190,110,0.45)');
    grd.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
  });

export const logoImage: {img: HTMLImageElement | null} = {img: null};
const useLogoTex = () =>
  useMemo(() => {
    if (!logoImage.img) return null;
    const t = new THREE.Texture(logoImage.img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }, []);

// ---------------- Бөлменің қабықшасы ----------------
const wallShape = (x0: number, x1: number, holes: {x0: number; x1: number}[]) => {
  const s = new THREE.Shape();
  s.moveTo(x0, 0);
  s.lineTo(x1, 0);
  s.lineTo(x1, RH);
  s.lineTo(x0, RH);
  s.lineTo(x0, 0);
  for (const h of holes) {
    const p = new THREE.Path();
    p.moveTo(h.x0, WIN_Y0);
    p.lineTo(h.x0, WIN_Y1);
    p.lineTo(h.x1, WIN_Y1);
    p.lineTo(h.x1, WIN_Y0);
    p.lineTo(h.x0, WIN_Y0);
    s.holes.push(p);
  }
  return new THREE.ShapeGeometry(s);
};

const Window: React.FC<{x0: number; x1: number}> = ({x0, x1}) => {
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  const cy = (WIN_Y0 + WIN_Y1) / 2;
  const h = WIN_Y1 - WIN_Y0;
  const f = 0.06;
  return (
    <group>
      {/* сыртқы жарық + жалюзи */}
      <Box p={[cx, cy, -0.16]} s={[w, h, 0.01]} c="#D8D1BC" em="#E9E2CC" emI={0.55} basic />
      {Array.from({length: 11}).map((_, i) => (
        <Box key={i} p={[x0 + (i + 0.5) * (w / 11), cy, -0.12]} s={[0.012, h, 0.01]} c="#BDB49C" basic />
      ))}
      {/* терезе қуысының ішкі беттері */}
      <BoxMM min={[x0, WIN_Y0 - 0.005, -0.2]} max={[x1, WIN_Y0, 0]} c="#EDEDEA" />
      <BoxMM min={[x0, WIN_Y1, -0.2]} max={[x1, WIN_Y1 + 0.005, 0]} c="#D9D9D5" />
      <BoxMM min={[x0 - 0.005, WIN_Y0, -0.2]} max={[x0, WIN_Y1, 0]} c="#E4E4E0" />
      <BoxMM min={[x1, WIN_Y0, -0.2]} max={[x1 + 0.005, WIN_Y1, 0]} c="#E4E4E0" />
      {/* ПВХ рама */}
      <BoxMM min={[x0, WIN_Y0, -0.1]} max={[x1, WIN_Y0 + f, -0.04]} c={COL.frame} />
      <BoxMM min={[x0, WIN_Y1 - f, -0.1]} max={[x1, WIN_Y1, -0.04]} c={COL.frame} />
      <BoxMM min={[x0, WIN_Y0, -0.1]} max={[x0 + f, WIN_Y1, -0.04]} c={COL.frame} />
      <BoxMM min={[x1 - f, WIN_Y0, -0.1]} max={[x1, WIN_Y1, -0.04]} c={COL.frame} />
    </group>
  );
};

const Radiator: React.FC<{cx: number; w: number}> = ({cx, w}) => {
  const n = 10;
  return (
    <group>
      {Array.from({length: n}).map((_, i) => (
        <Box key={i} p={[cx - w / 2 + (i + 0.5) * (w / n), (RAD_Y0 + RAD_Y1) / 2, 0.07]} s={[w / n - 0.012, RAD_Y1 - RAD_Y0, 0.08]} c="#F2F2F0" rough={0.5} />
      ))}
      <Rod a={[cx - w / 2 - 0.05, 0.06, 0.05]} b={[cx + w / 2 + 0.05, 0.06, 0.05]} r={0.012} c="#E8E3D8" />
    </group>
  );
};

/** Шыны қалқа сегменті (рамасы, төменгі ақ панелі, шынысы) — жергілікті X бойымен */
const GlassRun: React.FC<{len: number; top: number; door?: [number, number]; glassOp: number}> = ({len, top, door, glassOp}) => {
  const mull: number[] = [];
  const n = Math.round(len / 0.95);
  for (let i = 0; i <= n; i++) mull.push((i * len) / n);
  if (door) mull.push(door[0], door[1]);
  const f = 0.05;
  const panelTop = Math.min(0.8, top);
  const inDoor = (x: number) => door && x > door[0] && x < door[1];
  return (
    <group>
      {/* төменгі ақ панель (есіктен басқа жерде) */}
      {door ? (
        <>
          <BoxMM min={[0, 0, -0.03]} max={[door[0], panelTop, 0.03]} c="#F1F1EE" rough={0.6} />
          <BoxMM min={[door[1], 0, -0.03]} max={[len, panelTop, 0.03]} c="#F1F1EE" rough={0.6} />
          <BoxMM min={[door[0] + 0.05, 0.05, -0.02]} max={[door[1] - 0.05, Math.min(0.7, top), 0.02]} c="#EDEDEA" rough={0.6} />
        </>
      ) : (
        <BoxMM min={[0, 0, -0.03]} max={[len, panelTop, 0.03]} c="#F1F1EE" rough={0.6} />
      )}
      {/* тік профильдер */}
      {mull.map((x, i) => (
        <BoxMM key={i} min={[x - f / 2, 0, -0.035]} max={[x + f / 2, top, 0.035]} c={COL.frame} rough={0.5} />
      ))}
      {/* көлденең профильдер */}
      {[0.8, 2.15, top - 0.03].filter((y) => y <= top).map((y, i) => (
        <BoxMM key={i} min={[0, y - 0.025, -0.035]} max={[len, y + 0.025, 0.035]} c={COL.frame} rough={0.5} />
      ))}
      {/* шыны */}
      {top > 0.8 && (
        <mesh position={[len / 2, (0.8 + top) / 2, 0]}>
          <planeGeometry args={[len, top - 0.8]} />
          <meshStandardMaterial color="#C9DADF" roughness={0.05} metalness={0.1} transparent opacity={glassOp} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      {door && top > 0.8 && !inDoor(0) && null}
    </group>
  );
};

type ShellProps = {st: RState; cutRight: boolean; cutFront: boolean; above: boolean; mirror?: boolean; floorTex: THREE.Texture; stripeTex: THREE.Texture};

/** Бөлменің негізгі қабықшасы (қабырға, еден, терезе, радиатор, шыны, арқалық, шамдар) */
const Shell: React.FC<ShellProps> = ({st, cutRight, cutFront, above, mirror, floorTex, stripeTex}) => {
  const backL = useMemo(() => wallShape(0, PIL0, [WIN[0]]), []);
  const backR = useMemo(() => wallShape(PIL1, RW, [WIN[1]]), []);
  const otherPaint = clamp01(st.paintOther);
  const wallOldToCream = new THREE.Color(COL.wallOld).lerp(new THREE.Color(COL.wallCream), otherPaint).getStyle();
  const beamCol = new THREE.Color('#ECECE8').lerp(new THREE.Color(COL.graphite), st.beam).getStyle();
  const lampK = 1 - st.lampsOff;
  const showOutside = !above;
  return (
    <group>
      {/* Еден */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[RW / 2, 0, RD / 2]}>
        <planeGeometry args={[RW, RD]} />
        <meshStandardMaterial map={floorTex} roughness={0.75} />
      </mesh>
      {/* Артқы қабырға: сол бөлігі, оң бөлігі */}
      <mesh geometry={backL}>
        <Mat c={wallOldToCream} rough={0.95} />
      </mesh>
      <mesh geometry={backR}>
        <Mat c={COL.wallOld} rough={0.95} />
      </mesh>
      {/* Пилястр */}
      <BoxMM min={[PIL0, 0, 0]} max={[PIL1, RH, 0.2]} c={wallOldToCream} rough={0.95} />
      {/* Сол қабырға */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[0, RH / 2, RD / 2]}>
        <planeGeometry args={[RD, RH]} />
        <Mat c={COL.wallOld} rough={0.95} />
      </mesh>
      {/* Қабырға қалыңдығы (сырттан қарағанда) */}
      {!mirror && (
        <>
          <BoxMM min={[-0.22, -0.2, -0.22]} max={[RW + 0.06, RH, -0.012]} c="#CFCFCA" />
          <BoxMM min={[-0.22, -0.2, -0.012]} max={[-0.012, RH, RD + 0.06]} c="#CFCFCA" />
          <BoxMM min={[-0.22, -0.2, -0.22]} max={[RW + 0.06, -0.002, RD + 0.06]} c="#1C211D" />
        </>
      )}
      {/* Терезелер, радиаторлар */}
      {WIN.map((w, i) => (
        <Window key={i} {...w} />
      ))}
      {RAD.map((r, i) => (
        <Radiator key={i} {...r} />
      ))}
      {/* Арқалық пен колонна */}
      <BoxMM min={[PIL0, RH - 0.3, 0.2]} max={[PIL1, RH - 0.001, RD - 0.3]} c={beamCol} rough={0.9} />
      <BoxMM min={[PIL_X - 0.2, 0, RD - 0.3]} max={[PIL_X + 0.2, RH, RD]} c={wallOldToCream} rough={0.95} />
      {/* Оң шыны қалқа (X = 5.51) */}
      <group position={[RW, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <GlassRun len={RD} top={cutRight ? 1.0 : RH} glassOp={0.2} />
      </group>
      {/* Алдыңғы витрина (Z = 5.87), есігімен */}
      <group position={[0, 0, RD]}>
        <GlassRun len={RW} top={cutFront ? 1.0 : RH} door={[DOOR.x0, DOOR.x1]} glassOp={0.2} />
      </group>
      {/* Көрші дүкендер (шыны артында) */}
      {showOutside && (
        <>
          <mesh position={[RW + 3.2, 1.3, RD / 2]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[9, 2.6]} />
            <meshBasicMaterial map={stripeTex} />
          </mesh>
          <mesh position={[RW / 2, 1.3, RD + 4]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[12, 2.6]} />
            <meshBasicMaterial map={stripeTex} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[RW + 3, -0.001, RD + 3]}>
            <planeGeometry args={[14, 14]} />
            <meshStandardMaterial color="#B9B2A6" roughness={0.6} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[RW + 2.5, RH + 0.2, RD / 2 + 1.5]}>
            <planeGeometry args={[5, RD + 6]} />
            <meshBasicMaterial color="#D9D8CF" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[RW / 2, RH + 0.2, RD + 2.5]}>
            <planeGeometry args={[RW + 6, 5]} />
            <meshBasicMaterial color="#D9D8CF" />
          </mesh>
        </>
      )}
      {/* Люминесцент шамдар */}
      {lampK > 0 &&
        !above &&
        LAMPS.map((l, i) => (
          <group key={i} position={[l.p[0], l.p[1] - (1 - lampK) * 0.8, l.p[2]]} scale={[lampK, lampK, lampK]} rotation={[0, l.alongZ ? Math.PI / 2 : 0, 0]}>
            <Box p={[0, 0, 0]} s={[1.25, 0.05, 0.13]} c="#EDEDEA" />
            <Box p={[0, -0.03, 0]} s={[1.18, 0.015, 0.09]} c="#F4FBFF" em="#EAF6FF" emI={2.2} toneMapped={false} />
          </group>
        ))}
    </group>
  );
};

// ---------------- Жөндеу элементтері ----------------
const Electric: React.FC<{st: RState}> = ({st}) => {
  const op = 1 - st.wiresHide;
  const y = 0.25;
  const w = 0.03;
  const A: V3[] = [
    [2.1, 1.3, w],
    [2.1, y, w],
    [PIL0 - 0.03, y, w],
    [PIL0 - 0.03, y, 0.23],
    [PIL1 + 0.03, y, 0.23],
    [PIL1 + 0.03, y, w],
    [RW - 0.06, y, w],
    [RW - 0.06, y, 4.8],
  ];
  const photo: V3[] = [
    [2.1, y, w],
    [w, y, w],
    [w, y, 4.55],
    [w, 1.0, 4.55],
    [w, 1.0, 5.65],
  ];
  const ceil: V3[] = [
    [2.1, 1.8, w],
    [2.1, RH - 0.04, w],
    [2.1, RH - 0.04, 5.2],
  ];
  const ceilA: V3[] = [
    [0.8, RH - 0.04, 1.2],
    [4.7, RH - 0.04, 1.2],
  ];
  const ceilB: V3[] = [
    [0.8, RH - 0.04, 2.9],
    [4.7, RH - 0.04, 2.9],
  ];
  const ceilC: V3[] = [
    [0.8, RH - 0.04, 4.6],
    [4.7, RH - 0.04, 4.6],
  ];
  const logo: V3[] = [
    [LOGO_C[0] + 0.45, y, w],
    [LOGO_C[0] + 0.45, 1.35, w],
  ];
  const sockets: V3[] = [
    // фотозона — 4 (сол қабырға)
    [0.012, 0.3, 0.9],
    [0.012, 0.3, 1.9],
    [0.012, 0.3, 3.1],
    [0.012, 0.3, 4.1],
    // подкаст A — 4 (артқы қабырға оң бөлігі)
    [3.0, 0.3, 0.012],
    [3.35, 0.3, 0.012],
    [4.95, 0.3, 0.012],
    [5.3, 0.3, 0.012],
    // подкаст B — 3 (шыны қалқаның төменгі панелі)
    [RW - 0.04, 0.3, 3.3],
    [RW - 0.04, 0.3, 4.0],
    [RW - 0.04, 0.3, 4.7],
    // гримёрка — 2
    [0.012, 1.05, 4.95],
    [0.012, 1.05, 5.6],
  ];
  return (
    <group>
      {st.shield > 0 && (
        <group position={[2.1, 1.55, 0.06]} scale={[st.shield, st.shield, st.shield]}>
          <Box p={[0, 0, 0]} s={[0.4, 0.52, 0.1]} c="#CDD0D4" rough={0.5} />
          <Box p={[0, 0.05, 0.052]} s={[0.3, 0.12, 0.01]} c="#2D3035" />
          <Box p={[0, 0.05, 0.058]} s={[0.26, 0.06, 0.01]} c={ACCENT} />
        </group>
      )}
      <Cable pts={A} p={st.wires} op={op} />
      <Cable pts={photo} p={st.wires} op={op} />
      <Cable pts={logo} p={st.wires} op={op} />
      <Cable pts={ceil} p={st.ceilWires} op={op} />
      <Cable pts={ceilA} p={st.ceilWires} op={op} />
      <Cable pts={ceilB} p={st.ceilWires} op={op} />
      <Cable pts={ceilC} p={st.ceilWires} op={op} />
      {sockets.map((s, i) => {
        const k = clamp01(st.sockets * 13 - i * 0.85);
        if (k <= 0) return null;
        const onLeft = s[0] < 0.05;
        const onRight = s[0] > RW - 0.1;
        const size: V3 = onLeft || onRight ? [0.03, 0.09, 0.09] : [0.09, 0.09, 0.03];
        return (
          <group key={i} position={s} scale={[k, k, k]}>
            <Box p={[0, 0, 0]} s={size} c="#FAFAF8" rough={0.4} />
            <Box p={[0, 0, 0]} s={[size[0] * 1.05, 0.03, size[2] * 1.05]} c={k < 1 ? ACCENT : '#3A3D42'} basic />
          </group>
        );
      })}
    </group>
  );
};

const Ceiling: React.FC<{st: RState; above: boolean}> = ({st, above}) => {
  const oldFrom = st.ceilOld * RD;
  const newTo = st.ceilNew * RD;
  return (
    <group>
      {/* Ескі сары жылтыр төбе (шағылысу — айна көшірмесі арқылы) */}
      {st.ceilOld < 1 && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[RW / 2, RH, (oldFrom + RD) / 2]}>
          <planeGeometry args={[RW, RD - oldFrom]} />
          <meshStandardMaterial
            color={COL.ceilYellow}
            emissive="#5A600E"
            emissiveIntensity={0.9}
            roughness={0.25}
            transparent
            opacity={st.ceilOld > 0 ? 0.97 : 0.66}
            depthWrite={false}
          />
        </mesh>
      )}
      {/* Бетон плита (ауыстыру кезінде көрінеді) */}
      {st.ceilOld > 0 && st.ceilNew < 1 && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[RW / 2, RH + 0.12, RD / 2]}>
          <planeGeometry args={[RW, RD]} />
          <meshStandardMaterial color="#8E8E89" roughness={1} />
        </mesh>
      )}
      {/* Жаңа графит төбе */}
      {st.ceilNew > 0 && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[RW / 2, RH - 0.002, newTo / 2]}>
          <planeGeometry args={[RW, newTo]} />
          <meshStandardMaterial color={COL.graphite} roughness={0.95} />
        </mesh>
      )}
      {/* «Жайылып жатқан» жиек */}
      {st.ceilNew > 0 && st.ceilNew < 1 && <Box p={[RW / 2, RH - 0.03, newTo]} s={[RW, 0.05, 0.05]} c="#2a2d33" />}
      {/* LED панельдер */}
      {LED_PANELS.map(([x, z], i) => {
        const k = clamp01(st.ledPanels * 6 - i * 0.9);
        if (k <= 0) return null;
        return (
          <group key={i}>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[x, RH - 0.006, z]} scale={[k, k, 1]}>
              <planeGeometry args={[0.6, 0.6]} />
              <meshBasicMaterial color={new THREE.Color('#FFF6E6').multiplyScalar(0.55 + 0.6 * k)} toneMapped={false} />
            </mesh>
            {!above && <Box p={[x, RH - 0.004, z]} s={[0.64 * k, 0.006, 0.64 * k]} c="#2d3036" />}
          </group>
        );
      })}
    </group>
  );
};

const Walls: React.FC<{st: RState; logoTex: THREE.Texture | null; glowTex: THREE.Texture}> = ({st, logoTex, glowTex}) => {
  // Сол қабырғаны ақ матовый бояу (валик)
  const pz = st.paintLeft * RD;
  const rollerY = 0.3 + (Math.sin(st.paintLeft * Math.PI * 14) * 0.5 + 0.5) * (RH - 0.6);
  const n = 36;
  const pitch = (RW - PIL1) / n;
  const slats: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const k = clamp01(st.slats * (n + 8) - i);
    if (k <= 0) continue;
    const x = PIL1 + (i + 0.5) * pitch;
    const inWin = x > WIN[1].x0 - 0.02 && x < WIN[1].x1 + 0.02;
    const inRad = x > RAD[1].cx - 0.5 && x < RAD[1].cx + 0.5;
    const ranges: [number, number][] = [];
    const y0 = inRad ? 0.75 : 0.02;
    if (inWin) {
      ranges.push([y0, WIN_Y0 - 0.05], [WIN_Y1 + 0.05, RH - 0.01]);
    } else ranges.push([y0, RH - 0.01]);
    ranges.forEach(([a, b], j) => {
      const top = a + (b - a) * k;
      slats.push(<BoxMM key={`${i}-${j}`} min={[x - 0.024, a, 0.012]} max={[x + 0.024, top, 0.05]} c={COL.slat} rough={0.6} />);
    });
  }
  return (
    <group>
      {/* Сол қабырға — ақ матовый */}
      {st.paintLeft > 0 && (
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.004, RH / 2, pz / 2]}>
          <planeGeometry args={[pz, RH]} />
          <Mat c={COL.wallWhite} rough={1} />
        </mesh>
      )}
      {st.paintLeft > 0 && st.paintLeft < 1 && (
        <group position={[0.06, rollerY, pz]}>
          <Rod a={[0, -0.12, 0]} b={[0, 0.12, 0]} r={0.045} c="#F5F5F0" />
          <Rod a={[0.02, 0, 0]} b={[0.45, -0.5, 0]} r={0.012} c={ACCENT} />
        </group>
      )}
      {/* Фетр + рейка (подкаст A) */}
      {st.felt > 0 && (
        <mesh position={[(PIL1 + RW) / 2, RH / 2, 0.006]}>
          <planeGeometry args={[RW - PIL1, RH]} />
          <meshStandardMaterial color="#0F1A13" roughness={1} transparent={st.felt < 1} opacity={st.felt} />
        </mesh>
      )}
      {st.felt > 0 && (
        <>
          {/* терезе мен радиатор маңын фетрмен жабамыз, қуыс шеттерін көрсетпейміз */}
          <BoxMM min={[WIN[1].x0, WIN_Y0 - 0.05, 0.007]} max={[WIN[1].x1, WIN_Y0, 0.01]} c="#0F1A13" />
        </>
      )}
      {slats}
      {/* Жарықты S логотипі */}
      {st.logo > 0 && logoTex && (
        <group position={LOGO_C}>
          <mesh position={[0, 0, 0.002]} scale={[1.5, 1.5, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={glowTex} transparent opacity={0.85 * st.logo} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.02]} scale={[0.4 + 0.6 * st.logo, 0.4 + 0.6 * st.logo, 1]}>
            <planeGeometry args={[0.8 * 0.701, 0.8]} />
            <meshBasicMaterial map={logoTex} transparent opacity={st.logo} color={new THREE.Color(1.25, 1.18, 1.1)} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Жасыл барқыт перде: ұзындығы бойымен жиналған қатпарлар */
const useCurtainGeo = (len: number) =>
  useMemo(() => {
    const g = new THREE.PlaneGeometry(len, 2.78, Math.round(len * 40), 1);
    g.translate(len / 2, 2.78 / 2, 0);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin((x / 0.17) * Math.PI * 2) * 0.055);
    }
    g.computeVertexNormals();
    return g;
  }, [len]);

const Curtains: React.FC<{st: RState; cutRight: boolean; cutFront: boolean; above: boolean}> = ({st, cutRight, cutFront, above}) => {
  const gR = useCurtainGeo(RD - 0.05);
  const gF = useCurtainGeo(RW - 0.25);
  const hR = cutRight ? 1.0 / 2.78 : 1;
  const hF = cutFront ? 1.0 / 2.78 : 1;
  const mat = <meshStandardMaterial color={COL.velvet} roughness={0.92} side={THREE.DoubleSide} />;
  return (
    <group>
      {/* төбелік карниз */}
      {st.rail > 0 && !above && (
        <>
          <BoxMM min={[RW - 0.16, RH - 0.05, 0.02]} max={[RW - 0.08, RH - 0.01, 0.02 + st.rail * (RD - 0.04)]} c="#2B2E33" />
          <BoxMM min={[RW - 0.02 - st.rail * (RW - 0.04), RH - 0.05, RD - 0.16]} max={[RW - 0.02, RH - 0.01, RD - 0.08]} c="#2B2E33" />
        </>
      )}
      {st.curtainR > 0 && (
        <mesh geometry={gR} position={[RW - 0.12, 0.02, 0.02]} rotation={[0, -Math.PI / 2, 0]} scale={[Math.max(0.03, st.curtainR), hR, 1]}>
          {mat}
        </mesh>
      )}
      {st.curtainF > 0 && (
        <mesh geometry={gF} position={[RW - 0.2, 0.02, RD - 0.12]} rotation={[0, Math.PI, 0]} scale={[Math.max(0.03, st.curtainF), hF, 1]}>
          {mat}
        </mesh>
      )}
    </group>
  );
};

const Acoustics: React.FC<{st: RState; above: boolean}> = ({st, above}) => (
  <group>
    {!above &&
      ACOUSTIC.map(([x, z], i) => {
        const k = clamp01(st.acoustic * 4 - i * 0.8);
        if (k <= 0) return null;
        return (
          <group key={i} position={[x, RH - 0.035 - (1 - k) * 0.5, z]} scale={[k, 1, k]}>
            <Box p={[0, 0, 0]} s={[1.0, 0.06, 0.6]} c="#3E5446" rough={1} />
            <Box p={[0, -0.032, 0]} s={[0.92, 0.005, 0.52]} c="#567060" rough={1} />
          </group>
        );
      })}
    {/* Подкаст A терезесін жабатын акустикалық панель */}
    <Pop p={st.windowPanel} at={[(WIN[1].x0 + WIN[1].x1) / 2, (WIN_Y0 + WIN_Y1) / 2, 0.08]} drop={0}>
      <Box p={[0, 0, 0]} s={[1.22, 0.74, 0.06]} c="#1A2C20" rough={1} />
      {Array.from({length: 8}).map((_, i) => (
        <Box key={i} p={[-0.53 + i * 0.152, 0, 0.032]} s={[0.1, 0.66, 0.012]} c="#24392B" rough={1} />
      ))}
    </Pop>
    {/* Радиатор экрандары */}
    {RAD.map((r, ri) => (
      <Pop key={ri} p={clamp01(st.radScreens * 2 - ri * 0.6)} at={[r.cx, (RAD_Y0 + RAD_Y1) / 2 + 0.03, 0.12]} drop={0}>
        <Box p={[0, 0.36, 0]} s={[1.08, 0.04, 0.2]} c={ri ? COL.slat : '#EFE9DD'} />
        {Array.from({length: 14}).map((_, i) => (
          <Box key={i} p={[-0.5 + i * (1.0 / 13), 0, 0.08]} s={[0.035, 0.7, 0.03]} c={ri ? COL.slat : '#EFE9DD'} />
        ))}
      </Pop>
    ))}
    {/* Кілемдер */}
    {st.rugs > 0 && (
      <>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.13, 0.008, 1.45]} scale={[st.rugs, st.rugs, 1]}>
          <circleGeometry args={[1.25, 48]} />
          <meshStandardMaterial color="#4A4237" roughness={1} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.55, 0.008, 4.0]} scale={[st.rugs, st.rugs, 1]}>
          <planeGeometry args={[1.8, 1.9]} />
          <meshStandardMaterial color="#CDB894" roughness={1} />
        </mesh>
      </>
    )}
  </group>
);

const Tripod: React.FC<{h: number}> = ({h}) => (
  <group>
    {[0, 2.09, 4.19].map((a, i) => (
      <Rod key={i} a={[0, h, 0]} b={[Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32]} r={0.012} c="#1E2024" />
    ))}
  </group>
);

const VideoCam: React.FC<{p: V3; to: V3}> = ({p, to}) => {
  const r = aim([p[0], 1.3, p[2]], to);
  return (
    <group position={[p[0], 0, p[2]]}>
      <Tripod h={1.2} />
      <group position={[0, 1.3, 0]} rotation={[r[0], r[1], 0]}>
        <Box p={[0, 0, 0]} s={[0.14, 0.11, 0.12]} c="#16181C" rough={0.4} />
        <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.045, 0.1, 16]} />
          <Mat c="#0B0C0E" rough={0.3} />
        </mesh>
        <Box p={[0.08, 0.07, -0.02]} s={[0.07, 0.05, 0.005]} c="#2F3540" em="#4D6A8A" emI={0.5} />
        <Box p={[0, 0.065, 0.04]} s={[0.025, 0.02, 0.02]} c="#ff3b30" em="#ff3b30" emI={2} toneMapped={false} />
      </group>
    </group>
  );
};

const Chair: React.FC<{p: V3; ry: number}> = ({p, ry}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <RoundedBox args={[0.5, 0.09, 0.5]} radius={0.03} position={[0, 0.46, 0]}>
      <Mat c="#26292E" rough={0.8} />
    </RoundedBox>
    <RoundedBox args={[0.5, 0.48, 0.07]} radius={0.03} position={[0, 0.74, -0.24]}>
      <Mat c="#26292E" rough={0.8} />
    </RoundedBox>
    {[
      [-0.2, -0.2],
      [0.2, -0.2],
      [-0.2, 0.2],
      [0.2, 0.2],
    ].map(([x, z], i) => (
      <Rod key={i} a={[x, 0, z]} b={[x, 0.42, z]} r={0.015} c="#111214" />
    ))}
  </group>
);

const Armchair: React.FC<{p: V3; ry: number}> = ({p, ry}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <RoundedBox args={[0.82, 0.42, 0.78]} radius={0.12} smoothness={4} position={[0, 0.24, 0]}>
      <Mat c={COL.boucle} rough={1} />
    </RoundedBox>
    <RoundedBox args={[0.82, 0.6, 0.24]} radius={0.11} smoothness={4} position={[0, 0.62, -0.28]}>
      <Mat c={COL.boucle} rough={1} />
    </RoundedBox>
    {[-0.36, 0.36].map((x, i) => (
      <RoundedBox key={i} args={[0.18, 0.5, 0.74]} radius={0.08} smoothness={4} position={[x, 0.42, 0]}>
        <Mat c={COL.boucle} rough={1} />
      </RoundedBox>
    ))}
  </group>
);

const Mic: React.FC<{base: V3; tip: V3}> = ({base, tip}) => {
  const elbow: V3 = [base[0], base[1] + 0.42, base[2]];
  return (
    <group>
      <Rod a={base} b={elbow} r={0.012} c="#15171A" />
      <Rod a={elbow} b={tip} r={0.012} c="#15171A" />
      <mesh position={tip} rotation={aim(elbow, tip)}>
        <cylinderGeometry args={[0.035, 0.03, 0.16, 14]} />
        <Mat c="#1A1C20" rough={0.5} metal={0.4} />
      </mesh>
    </group>
  );
};

const LightStand: React.FC<{p: V3; to: V3; kind: 'soft' | 'octo' | 'strip'; on: number}> = ({p, to, kind, on}) => {
  const r = aim(p, to);
  const face = new THREE.Color('#FFFFFF').multiplyScalar(0.35 + 0.75 * on);
  return (
    <group>
      <group position={[p[0], 0, p[2]]}>
        <Tripod h={0.6} />
        <Rod a={[0, 0.6, 0]} b={[0, p[1], 0]} r={0.016} c="#1E2024" />
      </group>
      <group position={p} rotation={[r[0], r[1], 0]}>
        {kind === 'octo' ? (
          <>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.6, 0.12, 0.35, 8, 1, true]} />
              <Mat c="#17191C" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0, 0.18]} rotation={[0, 0, Math.PI / 8]}>
              <circleGeometry args={[0.6, 8]} />
              <meshBasicMaterial color={face} toneMapped={false} />
            </mesh>
          </>
        ) : (
          <>
            <Box p={[0, 0, 0]} s={kind === 'soft' ? [0.6, 0.9, 0.3] : [0.3, 1.25, 0.25]} c="#17191C" />
            <mesh position={[0, 0, 0.152]}>
              <planeGeometry args={kind === 'soft' ? [0.56, 0.86] : [0.26, 1.2]} />
              <meshBasicMaterial color={face} toneMapped={false} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
};

const Furniture: React.FC<{st: RState}> = ({st}) => {
  const gear = st.photoGear;
  const backdrop = {z0: 2.62 - 1.36, z1: 2.62 + 1.36, x: 0.3};
  const paper = clamp01((gear - 0.35) / 0.65);
  return (
    <group>
      {/* ① ФОТОЗОНА */}
      {gear > 0 && (
        <group>
          <Pop p={clamp01(gear * 3)} at={[0, 0, 0]} drop={0}>
            <Rod a={[backdrop.x, 0, backdrop.z0]} b={[backdrop.x, 2.62, backdrop.z0]} r={0.02} c="#1E2024" />
            <Rod a={[backdrop.x, 0, backdrop.z1]} b={[backdrop.x, 2.62, backdrop.z1]} r={0.02} c="#1E2024" />
            <Rod a={[backdrop.x, 2.6, backdrop.z0]} b={[backdrop.x, 2.6, backdrop.z1]} r={0.018} c="#1E2024" />
            {[
              [0.17, '#F4F4F2'],
              [0.29, '#8F9196'],
              [0.41, '#D8C09B'],
            ].map(([x, c], i) => (
              <Rod key={i} a={[x as number, 2.5, backdrop.z0 + 0.03]} b={[x as number, 2.5, backdrop.z1 - 0.03]} r={0.055} c={c as string} />
            ))}
          </Pop>
          {paper > 0 && (
            <>
              <mesh position={[0.17, 2.5 - (2.5 * paper) / 2, 2.62]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[2.68, 2.5 * paper]} />
                <Mat c="#FAFAF8" rough={1} side={THREE.DoubleSide} />
              </mesh>
              {paper > 0.95 && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.17 + 0.7, 0.006, 2.62]}>
                  <planeGeometry args={[1.4, 2.68]} />
                  <Mat c="#F7F7F5" rough={1} />
                </mesh>
              )}
            </>
          )}
          <Pop p={clamp01(gear * 2 - 0.6)} at={[0, 0, 0]} drop={0}>
            <LightStand p={[2.0, 1.65, 1.35]} to={[0.3, 1.3, 2.62]} kind="soft" on={st.warm} />
            <LightStand p={[1.9, 1.85, 3.5]} to={[0.3, 1.3, 2.62]} kind="octo" on={st.warm} />
            <LightStand p={[0.95, 1.4, 0.55]} to={[1.6, 1.2, 2.62]} kind="strip" on={st.warm} />
          </Pop>
        </group>
      )}
      {/* ② ПОДКАСТ A */}
      <Pop p={clamp01(st.furnA * 3)} at={[4.13, 0, 1.45]}>
        <mesh position={[0, 0.74, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.04, 48]} />
          <Mat c={COL.wood} rough={0.55} />
        </mesh>
        <Rod a={[0, 0.02, 0]} b={[0, 0.72, 0]} r={0.06} c="#1A1C20" />
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.03, 32]} />
          <Mat c="#1A1C20" />
        </mesh>
      </Pop>
      <Pop p={clamp01(st.furnA * 3 - 0.6)} at={[0, 0, 0]}>
        <Chair p={[3.32, 0, 1.45]} ry={Math.PI / 2} />
        <Chair p={[4.94, 0, 1.45]} ry={-Math.PI / 2} />
      </Pop>
      <Pop p={clamp01(st.furnA * 3 - 1.2)} at={[0, 0, 0]} drop={0}>
        <Mic base={[3.9, 0.76, 1.0]} tip={[3.68, 1.08, 1.4]} />
        <Mic base={[4.36, 0.76, 1.0]} tip={[4.58, 1.08, 1.4]} />
      </Pop>
      <Pop p={clamp01(st.furnA * 3 - 1.8)} at={[0, 0, 0]} drop={0}>
        <VideoCam p={[4.13, 0, 3.05]} to={[4.13, 1.2, 0]} />
        <VideoCam p={[3.2, 0, 2.75]} to={[4.94, 1.1, 1.45]} />
        <VideoCam p={[5.06, 0, 2.75]} to={[3.32, 1.1, 1.45]} />
      </Pop>
      {/* ③ ПОДКАСТ B */}
      <Pop p={clamp01(st.furnB * 2.5)} at={[0, 0, 0]}>
        <Armchair p={[4.92, 0, 3.4]} ry={-1.2} />
        <Armchair p={[4.92, 0, 4.6]} ry={-1.94} />
      </Pop>
      <Pop p={clamp01(st.furnB * 2.5 - 0.7)} at={[5.05, 0, 4.0]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.03, 32]} />
          <Mat c={COL.wood} rough={0.5} />
        </mesh>
        <Rod a={[0, 0, 0]} b={[0, 0.5, 0]} r={0.03} c="#1A1C20" />
      </Pop>
      <Pop p={clamp01(st.furnB * 2.5 - 1.3)} at={[5.28, 0, 4.0]}>
        <Rod a={[0, 0, 0]} b={[0, 1.55, 0]} r={0.018} c="#1A1C20" />
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.02, 24]} />
          <Mat c="#1A1C20" />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <sphereGeometry args={[0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color={new THREE.Color('#FFD9A0').multiplyScalar(1.2)} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </Pop>
      {/* ④ ГРИМЁРКА + ҚОЙМА */}
      <Pop p={clamp01(st.grim * 3)} at={[0, 0, 0]}>
        <BoxMM min={[0.02, 0.73, 4.78]} max={[0.48, 0.77, 5.55]} c="#EDE6D9" />
        <BoxMM min={[0.04, 0.05, 4.8]} max={[0.44, 0.73, 5.1]} c="#E2DACB" />
        <Rod a={[0.42, 0, 5.5]} b={[0.42, 0.73, 5.5]} r={0.015} c="#1A1C20" />
        <mesh position={[0.75, 0.24, 5.15]}>
          <cylinderGeometry args={[0.17, 0.17, 0.46, 24]} />
          <Mat c={COL.green} rough={1} />
        </mesh>
      </Pop>
      <Pop p={clamp01(st.grim * 3 - 0.6)} at={[0.015, 1.5, 5.16]} drop={0}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.72, 0.92]} />
          <Mat c="#CBD5DA" rough={0.25} metal={0.15} em="#9FB0B8" emI={0.35} />
        </mesh>
        {Array.from({length: 12}).map((_, i) => {
          const t = i / 12;
          const per = 2 * (0.72 + 0.92);
          let d = t * per;
          let z = 0;
          let y = 0;
          if (d < 0.72) [z, y] = [-0.36 + d, 0.5];
          else if ((d -= 0.72) < 0.92) [z, y] = [0.4, 0.46 - d];
          else if ((d -= 0.92) < 0.72) [z, y] = [0.36 - d, -0.5];
          else ((d -= 0.72), ([z, y] = [-0.4, -0.46 + d]));
          return (
            <mesh key={i} position={[0.03, y, z]}>
              <sphereGeometry args={[0.03, 10, 8]} />
              <meshBasicMaterial color={new THREE.Color('#FFE2B0').multiplyScalar(1.3)} toneMapped={false} />
            </mesh>
          );
        })}
      </Pop>
      <Pop p={clamp01(st.grim * 3 - 1.2)} at={[1.7, 0, 5.36]}>
        <Box p={[0, 1.05, 0]} s={[0.9, 2.1, 0.55]} c="#E6DFD2" rough={0.8} />
        <Box p={[0, 1.05, -0.28]} s={[0.006, 2.0, 0.01]} c="#9A9284" />
        <Box p={[-0.06, 1.05, -0.285]} s={[0.02, 0.25, 0.02]} c="#2A2C30" />
        <Box p={[0.06, 1.05, -0.285]} s={[0.02, 0.25, 0.02]} c="#2A2C30" />
      </Pop>
      <Pop p={clamp01(st.grim * 3 - 1.8)} at={[0.32, 0, 4.42]}>
        <group rotation={[0, Math.PI / 2, 0]}>
        <Rod a={[-0.3, 0, 0]} b={[-0.3, 1.6, 0]} r={0.015} c="#1A1C20" />
        <Rod a={[0.3, 0, 0]} b={[0.3, 1.6, 0]} r={0.015} c="#1A1C20" />
        <Rod a={[-0.3, 1.6, 0]} b={[0.3, 1.6, 0]} r={0.013} c="#1A1C20" />
        {['#F5D8AB', '#203627', '#E9E9E6', '#3B3F46'].map((c, i) => (
          <Box key={i} p={[-0.2 + i * 0.13, 1.12, 0]} s={[0.05, 0.85, 0.42]} c={c} rough={1} />
        ))}
        </group>
      </Pop>
    </group>
  );
};

const LedStrip: React.FC<{p: number}> = ({p}) => {
  if (p <= 0) return null;
  const runs: {a: V3; b: V3}[] = [
    {a: [0.03, 0.02, 0.03], b: [PIL0, 0.02, 0.03]},
    {a: [PIL1, 0.02, 0.06], b: [RW - 0.2, 0.02, 0.06]},
    {a: [0.03, 0.02, 0.03], b: [0.03, 0.02, RD - 0.3]},
    {a: [RW - 0.24, 0.02, 0.1], b: [RW - 0.24, 0.02, RD - 0.24]},
    {a: [RW - 0.24, 0.02, RD - 0.24], b: [0.1, 0.02, RD - 0.24]},
    {a: [PIL_X - 0.2, 0.02, RD - 0.31], b: [PIL_X - 0.2, RH - 0.02, RD - 0.31]},
  ];
  const c = new THREE.Color('#FFB867').multiplyScalar(1.6);
  return (
    <group>
      {runs.map((r, i) => {
        const b: V3 = [r.a[0] + (r.b[0] - r.a[0]) * p, r.a[1] + (r.b[1] - r.a[1]) * p, r.a[2] + (r.b[2] - r.a[2]) * p];
        const min: V3 = [Math.min(r.a[0], b[0]) - 0.012, Math.min(r.a[1], b[1]) - 0.012, Math.min(r.a[2], b[2]) - 0.012];
        const max: V3 = [Math.max(r.a[0], b[0]) + 0.012, Math.max(r.a[1], b[1]) + 0.012, Math.max(r.a[2], b[2]) + 0.012];
        return (
          <mesh key={i} position={[(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2]}>
            <boxGeometry args={[max[0] - min[0], max[1] - min[1], max[2] - min[2]]} />
            <meshBasicMaterial color={c} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------- Мәселелерді белгілеу, аймақтар ----------------
const Problems: React.FC<{st: RState}> = ({st}) => {
  const k = st.hl;
  return (
    <group>
      {st.highlight === 'ceiling' && k > 0 && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[RW / 2, RH - 0.01, RD / 2]}>
          <planeGeometry args={[RW, RD]} />
          <meshBasicMaterial color={ACCENT} transparent opacity={0.35 * k} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {st.highlight === 'glass' && (
        <>
          <Highlight min={[RW - 0.06, 0.01, 0.02]} max={[RW + 0.04, RH - 0.01, RD - 0.02]} k={k * 0.7} />
          <Highlight min={[0.02, 0.01, RD - 0.06]} max={[RW - 0.02, RH - 0.01, RD + 0.04]} k={k} />
        </>
      )}
      {st.highlight === 'lamps' &&
        LAMPS.map((l, i) => (
          <Highlight
            key={i}
            min={[l.p[0] - (l.alongZ ? 0.12 : 0.68), l.p[1] - 0.08, l.p[2] - (l.alongZ ? 0.68 : 0.12)]}
            max={[l.p[0] + (l.alongZ ? 0.12 : 0.68), l.p[1] + 0.04, l.p[2] + (l.alongZ ? 0.68 : 0.12)]}
            k={k}
          />
        ))}
      {st.highlight === 'radiators' && (
        <>
          {RAD.map((r, i) => (
            <Highlight key={`r${i}`} min={[r.cx - r.w / 2 - 0.05, RAD_Y0 - 0.06, 0.01]} max={[r.cx + r.w / 2 + 0.05, RAD_Y1 + 0.05, 0.16]} k={k} />
          ))}
          {WIN.map((w, i) => (
            <Highlight key={`w${i}`} min={[w.x0 - 0.04, WIN_Y0 - 0.04, 0.0]} max={[w.x1 + 0.04, WIN_Y1 + 0.04, 0.06]} k={k} />
          ))}
        </>
      )}
      {st.highlight === 'structure' && (
        <>
          <Highlight min={[PIL0 - 0.02, 0.01, 0.0]} max={[PIL1 + 0.02, RH - 0.31, 0.23]} k={k} />
          <Highlight min={[PIL0 - 0.02, RH - 0.32, 0.0]} max={[PIL1 + 0.02, RH - 0.005, RD]} k={k} />
          <Highlight min={[PIL_X - 0.22, 0.01, RD - 0.32]} max={[PIL_X + 0.22, RH - 0.31, RD + 0.01]} k={k} />
        </>
      )}
      {st.divider > 0 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[PIL_X, 0.012, (RD * st.divider) / 2]}>
          <planeGeometry args={[0.06, RD * st.divider]} />
          <meshBasicMaterial color={COL.cream} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

export const ZONES: {min: [number, number]; max: [number, number]; color: string}[] = [
  {min: [0.04, 0.04], max: [PIL0 - 0.04, 4.66], color: '#F5D8AB'},
  {min: [PIL1 + 0.04, 0.24], max: [RW - 0.04, 2.9], color: '#4C9A68'},
  {min: [3.2, 3.02], max: [RW - 0.04, 4.95], color: '#8FC49F'},
  {min: [0.04, 4.74], max: [PIL_X - 0.24, RD - 0.04], color: '#D9925A'},
];

const Zones: React.FC<{st: RState}> = ({st}) => (
  <group>
    {ZONES.map((z, i) => {
      const k = st.zones[i];
      if (k <= 0) return null;
      const w = z.max[0] - z.min[0];
      const d = z.max[1] - z.min[1];
      const cx = (z.min[0] + z.max[0]) / 2;
      const cz = (z.min[1] + z.max[1]) / 2;
      return (
        <group key={i} position={[cx, 0.015 + i * 0.002, cz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[0.6 + 0.4 * k, 0.6 + 0.4 * k, 1]}>
            <planeGeometry args={[w, d]} />
            <meshBasicMaterial color={z.color} transparent opacity={0.62 * k} depthWrite={false} toneMapped={false} />
          </mesh>
          {[
            [0, -d / 2, w, 0.04],
            [0, d / 2, w, 0.04],
            [-w / 2, 0, 0.04, d],
            [w / 2, 0, 0.04, d],
          ].map(([x, z2, ww, dd], j) => (
            <mesh key={j} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.002, z2]}>
              <planeGeometry args={[ww, dd]} />
              <meshBasicMaterial color={z.color} transparent opacity={k} toneMapped={false} />
            </mesh>
          ))}
        </group>
      );
    })}
  </group>
);

// ---------------- Жарық ----------------
const Lights: React.FC<{st: RState}> = ({st}) => {
  const old = 1 - st.ceilNew;
  const sky = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#ECF27A'), 0.55 * old * (1 - st.ceilOld * 0.6));
  const warm = st.warm;
  const lampK = 1 - st.lampsOff;
  return (
    <>
      <ambientLight intensity={0.55 + 0.25 * st.ledPanels} color={new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FFE9CC'), warm * 0.6)} />
      <hemisphereLight args={[sky, new THREE.Color('#77736B'), 1.25 * (0.55 + 0.45 * Math.max(lampK, st.ledPanels))]} />
      <directionalLight position={[2.0, 6, 4.5]} intensity={0.55} color="#FFFFFF" />
      {lampK > 0.01 && (
        <>
          <pointLight position={[1.6, 2.4, 2.0]} intensity={2.2 * lampK} distance={7} decay={1} color="#EAF4FF" />
          <pointLight position={[4.0, 2.4, 3.9]} intensity={2.2 * lampK} distance={7} decay={1} color="#EAF4FF" />
        </>
      )}
      {st.ledPanels > 0.01 && (
        <>
          <pointLight position={[1.3, 2.5, 2.9]} intensity={2.4 * st.ledPanels} distance={7} decay={1} color="#FFF3E2" />
          <pointLight position={[4.1, 2.5, 2.8]} intensity={2.4 * st.ledPanels} distance={7} decay={1} color="#FFF3E2" />
        </>
      )}
      {st.logo > 0.01 && <pointLight position={[4.13, 1.5, 0.6]} intensity={1.4 * st.logo} distance={2.6} decay={1.5} color="#FFB867" />}
      {st.furnB > 0.5 && <pointLight position={[5.1, 1.5, 4.0]} intensity={1.6 * clamp01(st.furnB * 2.5 - 1.3)} distance={2.8} decay={1.5} color="#FFC27A" />}
      {warm > 0.01 && <pointLight position={[2.6, 0.25, 3.0]} intensity={1.0 * warm} distance={4.5} decay={1.5} color="#FFB060" />}
    </>
  );
};

// ---------------- Бүкіл сахна ----------------
export const RoomScene: React.FC<{st: RState; cam: Cam}> = ({st, cam}) => {
  const floorTex = useFloorTex();
  const stripeTex = useStripeTex();
  const glowTex = useGlowTex();
  const logoTex = useLogoTex();
  const scene = useThree((s) => s.scene);
  scene.background = new THREE.Color('#121614');

  const above = cam.p[1] > RH + 0.3;
  const cutRight = above && cam.p[0] > RW;
  const cutFront = above && cam.p[2] > RD;
  const inside = cam.p[0] > 0 && cam.p[0] < RW && cam.p[2] > 0 && cam.p[2] < RD + 3 && cam.p[1] < RH;
  const mirror = inside && st.ceilOld === 0;

  return (
    <>
      <CameraRig cam={cam} />
      <Lights st={st} />
      <Shell st={st} cutRight={cutRight} cutFront={cutFront} above={above} floorTex={floorTex} stripeTex={stripeTex} />
      {/* Жылтыр төбедегі шағылысу: бөлменің айналы көшірмесі */}
      {mirror && (
        <group position={[0, 2 * RH, 0]} scale={[1, -1, 1]}>
          <Shell st={st} cutRight={false} cutFront={false} above={false} mirror floorTex={floorTex} stripeTex={stripeTex} />
        </group>
      )}
      <Ceiling st={st} above={above} />
      <Electric st={st} />
      <Walls st={st} logoTex={logoTex} glowTex={glowTex} />
      <Curtains st={st} cutRight={cutRight} cutFront={cutFront} above={above} />
      <Acoustics st={st} above={above} />
      <Furniture st={st} />
      <LedStrip p={st.ledStrip} />
      <Problems st={st} />
      <Zones st={st} />
    </>
  );
};
