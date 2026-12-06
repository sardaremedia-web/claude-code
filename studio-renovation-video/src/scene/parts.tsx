import React, {useMemo} from 'react';
import * as THREE from 'three';
import {V3} from '../timeline';

export const ACCENT = '#FF6B3D';

type MatProps = {
  c?: string;
  rough?: number;
  metal?: number;
  em?: string;
  emI?: number;
  op?: number;
  basic?: boolean;
  side?: THREE.Side;
  toneMapped?: boolean;
};

export const Mat: React.FC<MatProps> = ({c = '#ffffff', rough = 0.85, metal = 0, em, emI = 1, op = 1, basic, side, toneMapped = true}) =>
  basic ? (
    <meshBasicMaterial color={c} transparent={op < 1} opacity={op} depthWrite={op >= 1} side={side ?? THREE.FrontSide} toneMapped={toneMapped} />
  ) : (
    <meshStandardMaterial
      color={c}
      roughness={rough}
      metalness={metal}
      emissive={em ?? '#000000'}
      emissiveIntensity={em ? emI : 0}
      transparent={op < 1}
      opacity={op}
      depthWrite={op >= 1}
      side={side ?? THREE.FrontSide}
      toneMapped={toneMapped}
    />
  );

/** Қорап: min/max бұрыштары арқылы */
export const BoxMM: React.FC<{min: V3; max: V3} & MatProps> = ({min, max, ...m}) => {
  const s: V3 = [Math.max(1e-3, max[0] - min[0]), Math.max(1e-3, max[1] - min[1]), Math.max(1e-3, max[2] - min[2])];
  return (
    <mesh position={[(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2]}>
      <boxGeometry args={s} />
      <Mat {...m} />
    </mesh>
  );
};

/** Қорап: орталық + өлшем */
export const Box: React.FC<{p: V3; s: V3; r?: V3} & MatProps> = ({p, s, r, ...m}) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]}>
    <boxGeometry args={s} />
    <Mat {...m} />
  </mesh>
);

const UP = new THREE.Vector3(0, 1, 0);
/** Екі нүкте арасындағы цилиндр (тұтқа, аяқ, кабель) */
export const Rod: React.FC<{a: V3; b: V3; r?: number} & MatProps> = ({a, b, r = 0.015, ...m}) => {
  const {pos, quat, len} = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    const len = d.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
    return {pos: va.add(vb).multiplyScalar(0.5), quat, len};
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 10]} />
      <Mat {...m} />
    </mesh>
  );
};

/** Сызық бойымен біртіндеп «тартылатын» кабель (ось бойымен түзу сегменттер) */
export const Cable: React.FC<{pts: V3[]; p: number; r?: number; c?: string; op?: number}> = ({pts, p, r = 0.022, c = ACCENT, op = 1}) => {
  const segs = useMemo(() => {
    const out: {a: THREE.Vector3; dir: THREE.Vector3; len: number}[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = new THREE.Vector3(...pts[i]);
      const b = new THREE.Vector3(...pts[i + 1]);
      const d = b.clone().sub(a);
      out.push({a, dir: d.clone().normalize(), len: d.length()});
    }
    return out;
  }, [pts]);
  const total = segs.reduce((x, s) => x + s.len, 0);
  let rem = p * total;
  if (p <= 0 || op <= 0.01) return null;
  return (
    <group>
      {segs.map((s, i) => {
        const l = Math.min(s.len, Math.max(0, rem));
        rem -= s.len;
        if (l <= 0.001) return null;
        const c3 = s.a.clone().add(s.dir.clone().multiplyScalar(l / 2));
        const size: V3 = [Math.abs(s.dir.x) * l + r, Math.abs(s.dir.y) * l + r, Math.abs(s.dir.z) * l + r];
        return (
          <mesh key={i} position={c3}>
            <boxGeometry args={size} />
            <Mat c={c} em={c} emI={0.35} rough={0.6} op={op} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Пайда болу: easeOutBack масштаб */
export const backOut = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const Pop: React.FC<{p: number; at: V3; children: React.ReactNode; drop?: number}> = ({p, at, children, drop = 0.6}) => {
  if (p <= 0) return null;
  const s = backOut(p);
  const y = (1 - Math.min(1, p * 1.4)) * drop;
  return (
    <group position={[at[0], at[1] + y, at[2]]} scale={[s, s, s]}>
      {children}
    </group>
  );
};

/** Белгілеу: түсті мөлдір қорап + жиектер */
export const Highlight: React.FC<{min: V3; max: V3; k: number}> = ({min, max, k}) => {
  const geo = useMemo(() => {
    const s: V3 = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
    return new THREE.EdgesGeometry(new THREE.BoxGeometry(...s));
  }, [min.join(), max.join()]);
  if (k <= 0.01) return null;
  const c: V3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  return (
    <group position={c}>
      <lineSegments geometry={geo}>
        <lineBasicMaterial color={ACCENT} transparent opacity={k} toneMapped={false} />
      </lineSegments>
      <mesh>
        <boxGeometry args={[max[0] - min[0], max[1] - min[1], max[2] - min[2]]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.22 * k} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Бағыттау: +Z алдыңғы беті нысанаға қарайтын бұрыш */
export const aim = (from: V3, to: V3): V3 => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  const h = Math.sqrt(dx * dx + dz * dz);
  return [-Math.atan2(dy, h), Math.atan2(dx, dz), 0];
};

/** Canvas-тан текстура */
export const useCanvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) =>
  useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const g = cv.getContext('2d')!;
    draw(g);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

// Тұрақты кездейсоқ сандар
export const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
