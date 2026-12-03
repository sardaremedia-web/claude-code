// SARDARE — logo assembly v2, 1920x1080, 10 s, logo only. Smooth easing + motion blur (subframes).
const W = 1920, H = 1080, DUR = 10.0;
const NAVY = [14, 52, 115];
let TEX = {};
const eExpo = k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * k);
const eSine = k => -(Math.cos(Math.PI * k) - 1) / 2;
const eQuint = k => k < .5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2;
const SLX = 1 / Math.hypot(1, .5), SLY = .5 / Math.hypot(1, .5);

// the 4 parallelogram pieces (mark coords): column x-range + band of c = y - 0.5x
const PIECES = [
  { name: 'UL', x0: 200, x1: 297.27, c0: 84, c1: 163, cx: 257.6, cy: 251.8 },
  { name: 'LR', x0: 297.27, x1: 400, c0: 136, c1: 215, cx: 337, cy: 344.5 },
  { name: 'UR', x0: 297.27, x1: 400, c0: 30, c1: 109, cx: 337, cy: 238.5 },
  { name: 'LL', x0: 200, x1: 297.27, c0: 189, c1: 269, cx: 257.6, cy: 357.8 },
];
// arrival: start time, travel direction (along slope ±, plus a lift), start rotation
const ARRIVE = [
  { t0: 0.9, dur: 1.3, dir: [-1, -.5], dist: 1100, rot: -.35 },
  { t0: 1.45, dur: 1.3, dir: [1, .5], dist: 1100, rot: .3 },
  { t0: 2.0, dur: 1.3, dir: [1, -1.2], dist: 900, rot: .45 },
  { t0: 2.55, dur: 1.3, dir: [-1, 1.2], dist: 900, rot: -.4 },
];
const FULL = { x0: 0, x1: 700, c0: -600, c1: 900, cx: MCX, cy: MCY };
const LAND = ARRIVE.map(a => a.t0 + a.dur * .72); // perceived landing (for sound sync)

function initTextures() {
  TEX.grain = buildGrain();
  // bokeh sprite
  const b = mk(128, 128), bx = b.getContext('2d');
  const g = bx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(150,185,255,1)'); g.addColorStop(.45, 'rgba(110,150,255,.55)'); g.addColorStop(1, 'rgba(80,120,255,0)');
  bx.fillStyle = g; bx.fillRect(0, 0, 128, 128); TEX.bokeh = b;
  const r = rng(21); TEX.parts = [];
  for (let i = 0; i < 90; i++) TEX.parts.push({ x: r() * W * 1.4 - W * .2, y: r() * H * 1.4 - H * .2, z: .2 + r() * 1.0, s: r(), tw: r() * 6 });
  TEX.L = mk(W, H); TEX.G = mk(W / 2, H / 2);
}

function piecePath(ctx, p) {
  ctx.beginPath();
  ctx.moveTo(p.x0, .5 * p.x0 + p.c0); ctx.lineTo(p.x1, .5 * p.x1 + p.c0);
  ctx.lineTo(p.x1, .5 * p.x1 + p.c1); ctx.lineTo(p.x0, .5 * p.x0 + p.c1); ctx.closePath();
}
// camera yaw as an affine (cheap faux-3D)
function yaw(ctx, r) { ctx.transform(Math.cos(r * .8), Math.sin(r) * .18, 0, 1, 0, 0); }

function drawPiece(ctx, p, s, ox, oy, rot, scale, alpha, blur, fill) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (blur > .5) ctx.filter = `blur(${blur.toFixed(1)}px)`;
  ctx.translate(ox, oy); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.scale(s, s); ctx.translate(-p.cx, -p.cy);
  piecePath(ctx, p); ctx.clip();
  ctx.fillStyle = fill; ctx.fill(MARK);
  ctx.restore();
}

function particles(ctx, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  TEX.parts.forEach(p => {
    const d = t * 22 * p.z;
    let x = (p.x + d * SLX) % (W * 1.4), y = (p.y + d * SLY) % (H * 1.4);
    x -= W * .2; y -= H * .2;
    const sz = 6 + p.z * p.z * 34;
    const tw = .55 + .45 * Math.sin(t * 1.3 + p.tw);
    ctx.globalAlpha = a * (.05 + .22 * p.s) * tw * (p.z > .9 ? .6 : 1);
    ctx.drawImage(TEX.bokeh, x - sz / 2, y - sz / 2, sz, sz);
  });
  ctx.restore();
}
function vignette(ctx, a) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, W * .62);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function draw(ctx, t) {
  ctx.save();
  const cx = W / 2, cy = H / 2;
  // ---- background: deep space -> navy reveal
  ctx.fillStyle = '#02040A'; ctx.fillRect(0, 0, W, H);
  const breathe = .75 + .25 * Math.sin(t * .9);
  let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * .55);
  g.addColorStop(0, `rgba(25,60,150,${.32 * breathe * seg(t, 0, 1.5)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // navy bloom from behind the mark (soft-edged expanding disc)
  const rv = eQuint(seg(t, 6.3, 7.9));
  if (rv > 0) {
    const R = lerp(0, W * 1.05, rv), soft = 420;
    g = ctx.createRadialGradient(cx, cy, Math.max(0, R - soft), cx, cy, R + 1);
    const n = `${NAVY[0]},${NAVY[1]},${NAVY[2]}`;
    g.addColorStop(0, `rgba(${n},1)`); g.addColorStop(1, `rgba(${n},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R + 1, 0, 7); ctx.fill();
    if (R - soft > 0) { ctx.fillStyle = `rgb(${n})`; ctx.beginPath(); ctx.arc(cx, cy, R - soft, 0, 7); ctx.fill(); }
    // light falloff on navy
    g = ctx.createRadialGradient(cx, cy * .92, 0, cx, cy, W * .6);
    g.addColorStop(0, `rgba(70,120,240,${.30 * rv})`); g.addColorStop(1, `rgba(0,8,30,${.5 * rv})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  particles(ctx, t, seg(t, .2, 1.6) * (1 - .7 * seg(t, 6.5, 7.8)));

  // ---- camera
  const camYaw = lerp(-.32, 0, eQuint(seg(t, .6, 4.6))) + .1 * Math.sin(Math.PI * seg(t, 4.2, 7.6));
  const camZ = lerp(.92, 1.0, eSine(seg(t, 0, 4.4))) * lerp(1, 1.04, eSine(seg(t, 4.4, 7.4))) * lerp(1, .97, eSine(seg(t, 7.4, 10)));
  const markH = 420;
  const s = markH / MH;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(camZ, camZ); yaw(ctx, camYaw);

  const C0 = ctx; const lx = TEX.L.getContext('2d');
  lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); lx.setTransform(C0.getTransform()); ctx = lx;
  // ---- extrusion (grows after assembly, flattens for the final)
  const depth = 30 * eSine(seg(t, 3.9, 4.9)) * (1 - eSine(seg(t, 6.4, 7.6)));
  const glowA = seg(t, .9, 3.5) * (1 - seg(t, 6.6, 7.8));
  // ---- pieces
  const assembled = t >= ARRIVE[3].t0 + ARRIVE[3].dur;
  (assembled ? [FULL] : PIECES).forEach((p, i) => {
    const a = assembled ? { t0: -1, dur: .001, dir: [1, 0], dist: 0, rot: 0 } : ARRIVE[i];
    const k = seg(t, a.t0, a.t0 + a.dur);
    if (k <= 0) return;
    const e = 1 - Math.pow(1 - k, 4);
    const rem = 1 - e;
    const len = Math.hypot(a.dir[0], a.dir[1]);
    const homeX = (p.cx - MCX) * s, homeY = (p.cy - MCY) * s;
    const ox = homeX + a.dir[0] / len * a.dist * rem, oy = homeY + a.dir[1] / len * a.dist * rem;
    const sc = 1 + 1.4 * rem;         // starts closer to camera
    const rot = a.rot * rem;
    const blur = 26 * Math.pow(rem, 1.4); // defocus while far from focal plane
    const alpha = clamp(k * 3.5);
    // extrusion layers
    if (depth > 1) {
      const n = Math.round(depth / 2.5);
      for (let j = n; j >= 1; j--) {
        const kk = j / n;
        drawPiece(ctx, p, s, ox + j * 2.5 * (.5 - camYaw), oy + j * 2.5 * .85, rot, sc, alpha, 0,
          `rgb(${Math.round(lerp(55, 10, kk))},${Math.round(lerp(95, 28, kk))},${Math.round(lerp(210, 80, kk))})`);
      }
    }
    drawPiece(ctx, p, s, ox, oy, rot, sc, alpha, blur, '#fff');
    // landing glint: a thin bright edge pulse when the piece seats
    const land = assembled ? -1 : t - LAND[i];
    if (land > 0 && land < .6) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      drawPiece(ctx, p, s, ox, oy, rot, sc, (1 - land / .6) * .65, 0, 'rgb(120,170,255)'); ctx.restore();
    }
  });
  if (assembled) { // finish the last piece's landing glint on the merged mark
    const p = PIECES[3], land = t - LAND[3];
    if (land < .6) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
      drawPiece(ctx, p, s, (p.cx - MCX) * s, (p.cy - MCY) * s, 0, 1, (1 - land / .6) * .65, 0, 'rgb(120,170,255)'); ctx.restore(); }
  }
  // ---- completion: light sweep over whole mark
  const sweep = (k0, k1) => {
    const k = seg(t, k0, k1); if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.scale(s, s); ctx.translate(-MCX, -MCY); ctx.clip(MARK);
    const x = lerp(MB.x0 - 160, MB.x1 + 160, eSine(k));
    const gg = ctx.createLinearGradient(x - 70, MB.y0, x + 70, MB.y1);
    gg.addColorStop(0, 'rgba(70,120,255,0)'); gg.addColorStop(.5, 'rgba(70,120,255,.7)'); gg.addColorStop(1, 'rgba(70,120,255,0)');
    ctx.fillStyle = gg; ctx.fillRect(MB.x0 - 300, MB.y0 - 60, 800, 400); ctx.restore();
  };
  sweep(4.05, 5.0); sweep(8.3, 9.2);
  ctx = C0;
  ctx.restore(); // camera
  // bloom from the logo layer (half-res blur, tinted), then the layer itself
  if (glowA > 0) {
    const gx = TEX.G.getContext('2d');
    gx.globalCompositeOperation = 'source-over'; gx.clearRect(0, 0, W / 2, H / 2);
    gx.filter = 'blur(16px)'; gx.drawImage(TEX.L, 0, 0, W / 2, H / 2); gx.filter = 'none';
    gx.globalCompositeOperation = 'source-in'; gx.fillStyle = 'rgb(80,130,255)'; gx.fillRect(0, 0, W / 2, H / 2);
    ctx.save(); ctx.globalAlpha = .85 * glowA; ctx.drawImage(TEX.G, 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .35 * glowA; ctx.drawImage(TEX.G, 0, 0, W, H); ctx.restore();
  }
  ctx.drawImage(TEX.L, 0, 0);

  // completion bloom (soft, no hard flash)
  const done = LAND[3] + .02;
  const bl = t > done ? Math.exp(-(t - done) * 3.2) * (1 - Math.exp(-(t - done) * 30)) : 0;
  if (bl > .01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 700);
    g.addColorStop(0, `rgba(90,140,255,${.45 * bl})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  vignette(ctx, lerp(.8, .45, seg(t, 6.6, 7.8)));
  ctx.save(); ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[Math.floor(t * 30) % 6], 0, 0, W, H); ctx.restore();
  if (t < .6) { ctx.fillStyle = `rgba(0,0,0,${1 - eSine(seg(t, 0, .6))})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
