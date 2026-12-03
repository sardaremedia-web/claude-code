const MARK = new Path2D(MARK_D);
const MB = { x0: 218.04, y0: 184.62, x1: 376.51, y1: 411.12 };
const MCX = (MB.x0 + MB.x1) / 2, MCY = (MB.y0 + MB.y1) / 2, MH = MB.y1 - MB.y0;
// ---------- utils ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const eOut = k => 1 - Math.pow(1 - k, 3);
const eOut5 = k => 1 - Math.pow(1 - k, 5);
const eIn = k => k * k * k;
const eIO = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eBack = k => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function drawMark(ctx, cx, cy, h, fill, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(cx, cy); const s = h / MH; ctx.scale(s, s);
  ctx.translate(-MCX, -MCY); ctx.fillStyle = fill; ctx.fill(MARK); ctx.restore();
}
// assembled mark: 4 sloped bands slide in along the logo's 0.5 slope
function drawMarkBuild(ctx, cx, cy, h, fill, k) {
  const s = h / MH; const cmin = 30, cmax = 268, n = 4, bw = (cmax - cmin) / n;
  for (let i = 0; i < n; i++) {
    const p = eOut5(seg(k, i * 0.12, i * 0.12 + 0.55));
    if (p <= 0) continue;
    const dir = i % 2 ? 1 : -1, off = (1 - p) * 420 * dir;
    ctx.save(); ctx.globalAlpha *= clamp(p * 2);
    ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-MCX, -MCY);
    ctx.translate(off, off * 0.5);
    const c0 = cmin + i * bw, c1 = c0 + bw;
    ctx.beginPath(); // band between y=0.5x+c0 and y=0.5x+c1
    ctx.moveTo(100, 50 + c0); ctx.lineTo(500, 250 + c0); ctx.lineTo(500, 250 + c1 + .6); ctx.lineTo(100, 50 + c1 + .6); ctx.closePath();
    ctx.clip(); ctx.fillStyle = fill; ctx.fill(MARK); ctx.restore();
  }
}
function buildMarkPattern(color, alpha) {
  const t = mk(90, 90), x = t.getContext('2d');
  x.globalAlpha = alpha; drawMark(x, 22, 22, 26, color); drawMark(x, 67, 67, 26, color);
  return t;
}
function buildGrain() {
  const arr = [];
  for (let n = 0; n < 6; n++) {
    const c = mk(540, 960), x = c.getContext('2d'), d = x.createImageData(540, 960), r = rng(99 + n);
    for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); arr.push(c);
  }
  return arr;
}
