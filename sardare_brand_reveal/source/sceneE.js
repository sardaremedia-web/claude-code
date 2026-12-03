// E — "Film strip": strip rolls with stop-motion frames of the mark assembling, stops, zooms into the gate,
// light leak, final film frame with grain + gate weave. Warm cream. 5 s.
const W = 1920, H = 1080, DUR = 5.0;
let TEX = {};
const NF = 16;                 // frame index we stop on
const STOP = 2.0;
const FW = 760, FH = 428, GAP = 40, PITCH = FH + GAP;   // frame size on strip
const SW = FW + 220;           // strip width (with sprocket margins)
const CREAM = '#EFE6D3', INK = '#0E3473';
const eSine = k => -(Math.cos(Math.PI * k) - 1) / 2;
const eIO5 = k => k < .5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2;
const PIECES = [
  { x0: 200, x1: 297.27, c0: 84, c1: 163, dir: [-1, -.6] },
  { x0: 297.27, x1: 400, c0: 30, c1: 109, dir: [1, -.9] },
  { x0: 297.27, x1: 400, c0: 136, c1: 215, dir: [1, .6] },
  { x0: 200, x1: 297.27, c0: 189, c1: 269, dir: [-1, .9] },
];
function stripPos(t) { return NF * (1 - Math.pow(1 - seg(t, 0, STOP), 3)); }   // frames travelled (shared with sound)
function initTextures() {
  TEX.grain = buildGrain();
  const r = rng(9); TEX.dust = Array.from({ length: 60 }, () => ({ x: r() * W, y: r() * H, s: 1 + r() * 3, hair: r() < .15, a: r() * 6.28, f: Math.floor(r() * 300) }));
}
// mark in a frame at assembly progress p (stop-motion: pieces step in)
function frameMark(ctx, x, y, h, p) {
  const s = h / MH;
  if (p >= 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-MCX, -MCY); ctx.fillStyle = INK; ctx.fill(MARK); ctx.restore(); return; }
  PIECES.forEach((pc, k) => {
    const pk = clamp(p * 1.4 - k * .1);
    const e = 1 - Math.pow(1 - pk, 2);
    const d = (1 - e) * 340;
    const len = Math.hypot(pc.dir[0], pc.dir[1]);
    ctx.save(); ctx.globalAlpha *= clamp(pk * 3);
    ctx.translate(x + pc.dir[0] / len * d, y + pc.dir[1] / len * d); ctx.scale(s, s); ctx.translate(-MCX, -MCY);
    ctx.beginPath(); ctx.moveTo(pc.x0, .5 * pc.x0 + pc.c0); ctx.lineTo(pc.x1, .5 * pc.x1 + pc.c0); ctx.lineTo(pc.x1, .5 * pc.x1 + pc.c1); ctx.lineTo(pc.x0, .5 * pc.x0 + pc.c1); ctx.closePath();
    ctx.clip(); ctx.fillStyle = INK; ctx.fill(MARK); ctx.restore();
  });
}
function draw(ctx, t) {
  ctx.save();
  const cx = W / 2, cy = H / 2;
  const step = Math.floor(t * 24);           // film runs at 24 fps feel (weave/flicker/dust)
  const r = rng(step * 131 + 7);
  ctx.fillStyle = '#17120F'; ctx.fillRect(0, 0, W, H);
  // zoom into the gate after the stop
  const zk = eIO5(seg(t, 2.15, 2.95));
  const Z = lerp(1, W / FW * 1.002, zk);
  // gate weave (stronger while rolling / settling)
  const wv = t < STOP ? 0 : (t < STOP + .25 ? 6 * Math.exp(-(t - STOP) * 14) * Math.sin((t - STOP) * 70) : 0);
  const wx = (r() - .5) * 1.6, wy = (r() - .5) * 1.6 + wv;
  ctx.save(); ctx.translate(cx + wx, cy + wy); ctx.scale(Z, Z);
  const pos = stripPos(t);
  // strip
  ctx.fillStyle = '#0D0C0B'; ctx.fillRect(-SW / 2, -H, SW, H * 2);
  const off = (pos % 1) * PITCH;
  // sprocket holes
  ctx.fillStyle = '#2A231E';
  const hp = PITCH / 4;
  for (let y = -H - (pos * PITCH % hp); y < H; y += hp) {
    [-SW / 2 + 30, SW / 2 - 70].forEach(x => { ctx.beginPath(); ctx.roundRect(x, y, 40, 56, 8); ctx.fill(); });
  }
  // frames
  for (let n = Math.floor(pos) - 2; n <= Math.floor(pos) + 3; n++) {
    const y = (n - pos) * PITCH;
    if (Math.abs(y) > H) continue;
    ctx.save(); ctx.beginPath(); ctx.roundRect(-FW / 2, y - FH / 2, FW, FH, 6); ctx.clip();
    ctx.fillStyle = CREAM; ctx.fillRect(-FW / 2, y - FH / 2, FW, FH);
    const p = clamp((n - 3) / (NF - 3));
    frameMark(ctx, 0, y, 230, p);
    // per-frame exposure variation (old film)
    ctx.fillStyle = `rgba(80,50,20,${.04 + .04 * ((n * 7) % 5) / 5})`; ctx.fillRect(-FW / 2, y - FH / 2, FW, FH);
    ctx.restore();
  }
  ctx.restore();
  // vignette / gate darkening
  const v = ctx.createRadialGradient(cx, cy, H * .32, cx, cy, W * .62);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(30,15,5,${lerp(.6, .38, zk)})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // light leak (warm, additive) sweeping across during the zoom
  const lk = seg(t, 2.1, 3.3);
  if (lk > 0 && lk < 1) {
    const a = Math.sin(Math.PI * lk);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lx = lerp(-300, W + 300, lk);
    let lg = ctx.createRadialGradient(lx, H * .3, 0, lx, H * .3, 900);
    lg.addColorStop(0, `rgba(255,140,40,${.75 * a})`); lg.addColorStop(.4, `rgba(255,60,20,${.35 * a})`); lg.addColorStop(1, 'rgba(255,0,0,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    lg = ctx.createRadialGradient(W - lx, H * .85, 0, W - lx, H * .85, 600);
    lg.addColorStop(0, `rgba(255,200,120,${.45 * a})`); lg.addColorStop(1, 'rgba(255,100,0,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  // projector flicker + dust/hairs (every film frame different)
  ctx.fillStyle = `rgba(255,240,220,${(r() - .5) * .05 + .0})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.fillStyle = 'rgba(20,12,6,.7)'; ctx.strokeStyle = 'rgba(20,12,6,.55)'; ctx.lineWidth = 1.4;
  TEX.dust.forEach(d => {
    if ((d.f + step) % 9 !== 0) return;
    if (d.hair) { ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.quadraticCurveTo(d.x + 20 * Math.cos(d.a), d.y + 25, d.x + 40 * Math.sin(d.a), d.y + 50); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(d.x, d.y, d.s, 0, 7); ctx.fill(); }
  }); ctx.restore();
  // heavy film grain
  ctx.save(); ctx.globalAlpha = .12; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[step % 6], 0, 0, W, H); ctx.restore();
  if (t < .12) { ctx.fillStyle = `rgba(0,0,0,${1 - seg(t, 0, .12)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
