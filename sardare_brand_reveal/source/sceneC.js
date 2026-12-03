// C — "Halftone": a dot wave crosses the screen, dots gather into the mark and merge solid. Navy bg. 5 s.
const W = 1920, H = 1080, DUR = 5.0;
let TEX = {};
const SPC = 20;           // dot grid spacing (px)
const MARKH = 460;
const eSine = k => -(Math.cos(Math.PI * k) - 1) / 2;
const eOut4 = k => 1 - Math.pow(1 - k, 4);
function initTextures() {
  TEX.grain = buildGrain();
  const c = mk(10, 10).getContext('2d');
  const cx = W / 2, cy = H / 2, s = MARKH / MH;
  c.setTransform(s, 0, 0, s, cx - MCX * s, cy - MCY * s);
  TEX.dots = [];
  for (let y = SPC / 2; y < H; y += SPC) for (let x = SPC / 2; x < W; x += SPC) {
    const inside = c.isPointInPath(MARK, x, y);
    // slope coordinate (for the wave) and distance from centre
    const u = ((x - cx) + .5 * (y - cy)) / Math.hypot(1, .5);
    TEX.dots.push({ x, y, inside, u, d: Math.hypot(x - cx, y - cy) });
  }
}
function draw(ctx, t) {
  ctx.save();
  const cx = W / 2, cy = H / 2;
  ctx.fillStyle = '#0E3473'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * .6);
  g.addColorStop(0, 'rgba(60,110,230,.25)'); g.addColorStop(1, 'rgba(0,5,30,.35)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  const R = SPC * .5;                     // radius that just touches neighbours
  const front = lerp(-1300, 1300, eSine(seg(t, 0.05, 1.35)));  // wave front along slope
  const solidK = eSine(seg(t, 2.45, 2.85));
  const settle = t > 2.85 ? 1 + .025 * Math.exp(-(t - 2.85) * 7) * Math.sin((t - 2.85) * 24) : 1;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  for (const p of TEX.dots) {
    // wave bump: dots swell as the front passes, leaving a faint field behind
    const w = Math.exp(-Math.pow((p.u - front) / 160, 2));
    let r = R * (.7 * w + .3 * clamp((front - p.u) / 300));
    // gather: outside dots shrink away (outer first), inside dots grow to merge (centre first)
    const gK = eSine(seg(t, 1.25 + (p.inside ? p.d / 1500 : (1100 - Math.min(p.d, 1100)) / 2200), 2.45 + (p.inside ? p.d / 1500 : 0)));
    if (p.inside) r = lerp(r, R * 1.45, gK);
    else r = r * (1 - gK);
    if (p.inside && solidK > .98) continue;
    if (r < .35) continue;
    ctx.moveTo(p.x + r, p.y); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  }
  ctx.fill();
  // solid mark fades in over the merged dots
  const s = MARKH / MH * settle * lerp(1, .97, eSine(seg(t, 3, 5)));
  if (solidK > 0) {
    // halftone drop shadow (appears after solid)
    const sh = eOut4(seg(t, 2.9, 3.6));
    if (sh > 0) {
      ctx.save(); ctx.beginPath();
      const c2 = ctx; c2.fillStyle = `rgba(120,165,255,${.75 * sh})`;
      const off = 30 * sh;
      for (const p of TEX.dots) if (p.inside) { const rr = SPC * .36; c2.moveTo(p.x + off + rr, p.y + off * .9); c2.arc(p.x + off, p.y + off * .9, rr, 0, 7); }
      c2.fill(); ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = solidK;
    ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-MCX, -MCY); ctx.fillStyle = '#fff'; ctx.fill(MARK); ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[Math.floor(t * 24) % 6], 0, 0, W, H); ctx.restore();
  if (t < .12) { ctx.fillStyle = `rgba(14,52,115,${1 - seg(t, 0, .12)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
