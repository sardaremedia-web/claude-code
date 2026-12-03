// SARDARE — v4 "tile wall / zoom-through", vivid blue, 1920x1080, 10 s, logo only.
const W = 1920, H = 1080, DUR = 10.0;
const BG0 = '#2A62F5', BG1 = '#1E4FE0';
let TEX = {};
const eIO5 = k => k < .5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2;
const eOut4 = k => 1 - Math.pow(1 - k, 4);
const eSine = k => -(Math.cos(Math.PI * k) - 1) / 2;

const G = 120, TILE = 54;           // world grid spacing & tile mark height
const HERO = 420, ZH = HERO / TILE;  // zoom at which the centre tile is hero size
const PIECES = [
  { x0: 200, x1: 297.27, c0: 84, c1: 163, dir: [-1, -.35] },   // UL
  { x0: 297.27, x1: 400, c0: 30, c1: 109, dir: [1, -.75] },    // UR
  { x0: 297.27, x1: 400, c0: 136, c1: 215, dir: [1, .35] },    // LR
  { x0: 200, x1: 297.27, c0: 189, c1: 269, dir: [-1, .75] },   // LL
];
// flip-wave timing (shared with sound): tile (i,j) flips at 0.35 + r * WAVE
const WAVE = 0.2;
function flipT(i, j) { return .35 + Math.hypot(i, j) * WAVE; }
function wave2T(i, j) { return 4.95 + Math.hypot(i, j) * .11; }   // outward, hero stage (screen grid)
function wave3T(i, j) { return 7.75 - Math.hypot(i, j) * .09; }   // inward, back to the mark

function initTextures() {
  TEX.grain = buildGrain();
  // pre-rendered white tile (crisp mark), drawn scaled
  const c = mk(256, 256), x = c.getContext('2d'); drawMark(x, 128, 128, 230, '#fff'); TEX.tile = c;
}
function zoom(t) {
  if (t < 2.4) return lerp(1, 1.45, eSine(seg(t, 0, 2.4)));
  if (t < 3.7) return Math.exp(lerp(Math.log(1.45), Math.log(ZH), eIO5(seg(t, 2.4, 3.7))));
  return ZH * lerp(1, .93, eOut4(seg(t, 7.6, 10)));
}
function tileDraw(ctx, x, y, h, flip, a) {
  if (a <= .003 || Math.abs(flip) < .02) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(flip, 1);
  const s = h / 230; ctx.drawImage(TEX.tile, -128 * s, -128 * s, 256 * s, 256 * s); ctx.restore();
}
function flipAmt(t, t0, dur = .45) { // 1 -> -1 -> 1 style card flip (abs used for width)
  const k = seg(t, t0, t0 + dur); return Math.cos(Math.PI * 2 * eIO(k));
}
function piecePath(ctx, p) {
  ctx.beginPath();
  ctx.moveTo(p.x0, .5 * p.x0 + p.c0); ctx.lineTo(p.x1, .5 * p.x1 + p.c0);
  ctx.lineTo(p.x1, .5 * p.x1 + p.c1); ctx.lineTo(p.x0, .5 * p.x0 + p.c1); ctx.closePath();
}

function draw(ctx, t) {
  ctx.save();
  const cx = W / 2, cy = H / 2;
  // background
  const bg = ctx.createRadialGradient(cx, cy * .9, 0, cx, cy, W * .7);
  bg.addColorStop(0, BG0); bg.addColorStop(1, BG1);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const Z = zoom(t);
  // ---- world tile wall (opening + zoom-through)
  const wallA = 1 - seg(t, 3.0, 3.6);
  if (wallA > 0) {
    const n = Math.ceil((W / 2) / (G * Z)) + 1, m = Math.ceil((H / 2) / (G * Z)) + 1;
    for (let i = -n; i <= n; i++) for (let j = -m; j <= m; j++) {
      if (i === 0 && j === 0) continue;
      const ft = flipT(i, j), k = seg(t, ft, ft + .45);
      const bright = lerp(.16, .5, eIO(k));
      const fl = flipAmt(t, ft);
      const x = cx + i * G * Z, y = cy + j * G * Z;
      const pop = 1 + .25 * Math.sin(Math.PI * k);
      tileDraw(ctx, x, y, TILE * Z * pop, fl, bright * wallA * seg(t, 0, .35 + Math.hypot(i, j) * .02 + .2));
    }
  }
  // ---- secondary screen-space grid around hero (outward wave, then inward collapse)
  if (t > 4.8 && t < 8.3) {
    const g2 = 128, h2 = 46;
    for (let i = -8; i <= 8; i++) for (let j = -5; j <= 5; j++) {
      const r = Math.hypot(i * g2, j * g2);
      if (r < 300) continue;
      const t2 = wave2T(i, j), t3 = wave3T(i, j);
      const inA = eIO(seg(t, t2, t2 + .4)), outA = 1 - eIO(seg(t, t3 - .35, t3));
      const a = .32 * inA * outA;
      const fl = t < t3 - .35 ? flipAmt(t, t2) : Math.cos(Math.PI * eIO(seg(t, t3 - .35, t3)));
      const pull = eIO5(seg(t, t3 - .35, t3)) * .35; // collapse toward centre
      const x = cx + i * g2 * (1 - pull), y = cy + j * g2 * (1 - pull);
      tileDraw(ctx, x, y, h2 * (1 + .3 * Math.sin(Math.PI * seg(t, t2, t2 + .4))), fl, a);
    }
  }

  // ---- hero (centre tile) with explode / re-close
  const heroH = TILE * Z;
  const cflip = flipAmt(t, flipT(0, 0) + .1, .5);   // centre tile flips first, as the wave origin
  const ex = eOut4(seg(t, 3.55, 4.15)) * (1 - eIO5(seg(t, 4.55, 5.0)));
  const pulse = t > 5.0 ? 1 + .045 * Math.exp(-(t - 5.0) * 7) * Math.sin((t - 5.0) * 24) : 1;
  const pulse2 = t > 7.75 ? 1 + .035 * Math.exp(-(t - 7.75) * 7) * Math.sin((t - 7.75) * 24) : 1;
  const s = heroH * pulse * pulse2 / MH;
  // soft shadow to lift the white mark off the blue
  ctx.save();
  ctx.shadowColor = `rgba(5,20,90,${.28 * seg(t, 2.6, 3.7)})`; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  if (ex < .002) {
    ctx.translate(cx, cy); ctx.scale(cflip, 1); ctx.scale(s, s); ctx.translate(-MCX, -MCY);
    ctx.fillStyle = '#fff'; ctx.fill(MARK);
  } else {
    PIECES.forEach((p, k) => {
      const d = ex * 70, len = Math.hypot(p.dir[0], p.dir[1]);
      const rot = ex * (k % 2 ? .07 : -.07);
      const pcx = (p.x0 + p.x1) / 2, pcy = .5 * pcx + (p.c0 + p.c1) / 2;
      ctx.save();
      ctx.translate(cx + p.dir[0] / len * d + (pcx - MCX) * s, cy + p.dir[1] / len * d + (pcy - MCY) * s);
      ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-pcx, -pcy);
      piecePath(ctx, p); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fill(MARK); ctx.restore();
    });
  }
  ctx.restore();

  // finish: vignette + grain
  const v = ctx.createRadialGradient(cx, cy, H * .3, cx, cy, W * .66);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,15,60,.32)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[Math.floor(t * 24) % 6], 0, 0, W, H); ctx.restore();
  if (t < .3) { ctx.fillStyle = `rgba(30,79,224,${1 - seg(t, 0, .3)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
