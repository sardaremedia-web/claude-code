// B — "Glitch": mark resolves through digital glitches and RGB split on white. 5 s.
const W = 1920, H = 1080, DUR = 5.0;
let TEX = {};
// glitch bursts [start, end, intensity] — shared with soundB.py
const BURSTS = [[.30, .42, 1], [.62, .70, .8], [.95, 1.15, 1], [1.38, 1.46, .7], [1.62, 1.90, .9], [2.15, 2.22, .6], [2.38, 2.52, 1.2], [3.55, 3.60, .35]];
const SNAP = 2.52;
function initTextures() {
  TEX.grain = buildGrain();
  TEX.L = mk(W, H);
}
function burstAt(t) { for (const b of BURSTS) if (t >= b[0] && t < b[1]) return b[2]; return 0; }
const MARKH = 440;
function markAt(c, dx, dy, s, col, cx, cy) {
  c.save(); c.translate(cx + dx, cy + dy); c.scale(s, s); c.translate(-MCX, -MCY); c.fillStyle = col; c.fill(MARK); c.restore();
}
function draw(ctx, t) {
  ctx.save();
  const cx = W / 2, cy = H / 2;
  ctx.fillStyle = '#FAFAFA'; ctx.fillRect(0, 0, W, H);
  const step = Math.floor(t * 30);           // glitch randomness steps at 30 Hz (intentional stutter)
  const r = rng(step * 7919 + 13);
  const gI = burstAt(t);
  // visibility: before snap the mark only exists inside bursts (and as faint ghost between)
  const vis = t >= SNAP ? 1 : gI > 0 ? 1 : .0;
  const ghost = t < SNAP ? .06 + .1 * seg(t, 0, SNAP) : 0;
  const s = MARKH / MH * (t >= SNAP ? (1 + .025 * Math.exp(-(t - SNAP) * 8) * Math.sin((t - SNAP) * 26)) * lerp(1, .97, seg(t, SNAP, 5)) : 1);
  // ghost (between bursts)
  if (ghost > 0) { ctx.save(); ctx.globalAlpha = ghost; markAt(ctx, 0, 0, s, '#0E3473', cx, cy); ctx.restore(); }
  if (vis > 0) {
    // draw the mark (with RGB split) into an offscreen layer, then slice it
    const L = TEX.L, lx = L.getContext('2d');
    lx.clearRect(0, 0, W, H);
    const sp = gI * 26;
    if (gI > 0) {
      lx.globalCompositeOperation = 'multiply';
      markAt(lx, -sp * (r() + .3), (r() - .5) * sp * .3, s, '#00C8FF', cx, cy);
      markAt(lx, sp * (r() + .3), (r() - .5) * sp * .3, s, '#FF2E88', cx, cy);
      markAt(lx, 0, 0, s, '#0E3473', cx, cy);
      lx.globalCompositeOperation = 'source-over';
    } else markAt(lx, 0, 0, s, '#0E3473', cx, cy);
    if (gI > 0) {
      // horizontal slices displaced
      let y = 0;
      while (y < H) {
        const h = 6 + Math.floor(r() * 70);
        const off = r() < .55 ? (r() - .5) * 220 * gI : 0;
        ctx.drawImage(L, 0, y, W, h, off, y, W, h);
        y += h;
      }
      // pixel blocks
      const nb = Math.floor(6 + 14 * gI);
      for (let i = 0; i < nb; i++) {
        const bw = 20 + r() * 160, bh = 6 + r() * 36;
        const bx = cx - 400 + r() * 800, by = cy - 300 + r() * 600;
        ctx.fillStyle = r() < .5 ? 'rgba(14,52,115,.9)' : (r() < .5 ? 'rgba(0,200,255,.55)' : 'rgba(255,46,136,.45)');
        ctx.fillRect(bx, by, bw, bh);
      }
      // scanline band
      const sy = r() * H; ctx.fillStyle = 'rgba(14,52,115,.08)'; ctx.fillRect(0, sy, W, 40 + r() * 120);
    } else ctx.drawImage(L, 0, 0);
  }
  // CRT-ish fine scanlines, very subtle, fade after snap
  const scA = .05 * (1 - seg(t, SNAP, SNAP + .8)) + .015;
  ctx.fillStyle = `rgba(0,0,30,${scA})`;
  for (let y = (step % 2) * 2; y < H; y += 4) ctx.fillRect(0, y, W, 1);
  // snap flash
  if (t >= SNAP && t < SNAP + .12) { ctx.fillStyle = `rgba(14,52,115,${.12 * (1 - (t - SNAP) / .12)})`; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(TEX.grain[step % 6], 0, 0, W, H); ctx.restore();
  ctx.restore();
}
