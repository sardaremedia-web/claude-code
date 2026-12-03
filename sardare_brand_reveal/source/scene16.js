// SARDARE — logo-only animation, 1920x1080, 10 s, no text
const W = 1920, H = 1080, DUR = 10.0;
const NAVY = '#0E3473';
let TEX = {};
function initTextures() {
  TEX.pat = buildMarkPattern('#7FA2FF', 0.5);
  TEX.grain = buildGrain();
  TEX.tmp = mk(W, H);
  // streak field
  const r = rng(11); TEX.streaks = [];
  for (let i = 0; i < 70; i++) TEX.streaks.push({ z: .25 + r() * 1.2, y: r() * 2 - 1, ph: r(), len: .4 + r() * .8, band: Math.floor(r() * 4) });
}
// unit vector along the logo slope (dy/dx = 0.5)
const SX = 1 / Math.hypot(1, .5), SY = .5 / Math.hypot(1, .5);

function streak(ctx, x, y, len, th, a, col) {
  // parallelogram along slope with fading tail
  const x2 = x + len * SX, y2 = y + len * SY;
  const g = ctx.createLinearGradient(x, y, x2, y2);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.85, `rgba(${col},${a})`); g.addColorStop(1, `rgba(255,255,255,${a})`);
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 + th); ctx.lineTo(x, y + th); ctx.closePath(); ctx.fill();
}
function bg(ctx, t, navyK) {
  ctx.fillStyle = '#03050B'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .6);
  g.addColorStop(0, 'rgba(20,50,130,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// parallax pattern of tiny marks drifting along slope
function patternLayer(ctx, t, scale, speed, alpha, blur) {
  ctx.save(); ctx.globalAlpha = alpha; if (blur) ctx.filter = `blur(${blur}px)`;
  const p = ctx.createPattern(TEX.pat, 'repeat');
  const d = t * speed;
  ctx.translate(W / 2, H / 2); ctx.scale(scale, scale);
  ctx.translate((d * SX) % 90, (d * SY) % 90);
  ctx.fillStyle = p; ctx.fillRect(-W, -H, W * 2, H * 2); ctx.restore();
}
// faux-3D extruded mark. rot: yaw (-1..1), depth in px
function markExtruded(ctx, cx, cy, h, rot, depth, glow) {
  const n = Math.max(1, Math.round(depth / 2));
  ctx.save(); ctx.translate(cx, cy);
  ctx.transform(Math.cos(rot * .9), Math.sin(rot) * .22, 0, 1, 0, 0);
  const dx = -Math.sin(rot) * 1.0 + .35, dy = .9;
  for (let i = n; i >= 1; i--) {
    const k = i / n;
    drawMark(ctx, dx * i * 2, dy * i * 2, h, `rgb(${Math.round(lerp(40, 8, k))},${Math.round(lerp(80, 22, k))},${Math.round(lerp(190, 60, k))})`);
  }
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 60; }
  drawMark(ctx, 0, 0, h, '#fff');
  ctx.shadowColor = 'transparent';
  ctx.restore();
}
function sheen(ctx, cx, cy, h, rot, k) {
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.translate(cx, cy); ctx.transform(Math.cos(rot * .9), Math.sin(rot) * .22, 0, 1, 0, 0);
  const s = h / MH; ctx.scale(s, s); ctx.translate(-MCX, -MCY); ctx.clip(MARK);
  const x = lerp(MB.x0 - 150, MB.x1 + 150, eIO(k));
  const g = ctx.createLinearGradient(x - 60, MB.y0, x + 60, MB.y1);
  g.addColorStop(0, 'rgba(90,140,255,0)'); g.addColorStop(.5, 'rgba(90,140,255,.75)'); g.addColorStop(1, 'rgba(90,140,255,0)');
  ctx.fillStyle = g; ctx.fillRect(MB.x0 - 300, MB.y0 - 50, 800, 400); ctx.restore();
}
function vignette(ctx, a) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .65);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function grain(ctx, t) {
  ctx.save(); ctx.globalAlpha = .06; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[Math.floor(t * 30) % 6], 0, 0, W, H); ctx.restore();
}

// band centre offsets (perpendicular to slope) for the 4 bands of the mark, at hero size
const HERO_H = 400;
function bandOffset(i) { // signed perpendicular distance of band i centre from mark centre
  const s = HERO_H / MH, cmin = 30, cmax = 268, bw = (cmax - cmin) / 4;
  const c = cmin + bw * (i + .5);
  const cCenter = MCY - .5 * MCX; // c of the line through mark centre
  return (c - cCenter) * s * Math.cos(Math.atan(.5));
}

function draw(ctx, t) {
  ctx.save(); ctx.clearRect(0, 0, W, H);
  bg(ctx, t);
  const cx = W / 2, cy = H / 2;
  // camera push over whole piece
  const cam = lerp(1.0, 1.06, eIO(seg(t, 0, 7)));
  ctx.save(); ctx.translate(cx, cy); ctx.scale(cam, cam); ctx.translate(-cx, -cy);

  // background pattern (fades in for hero)
  const patA = seg(t, 2.8, 4.0) * (1 - seg(t, 6.6, 7.4));
  if (patA > 0) {
    patternLayer(ctx, t, 1.7, 40, .10 * patA, 3);
    patternLayer(ctx, t, 1.0, 70, .16 * patA, 0);
  }

  // ---- streaks: free flow -> converge into 4 bands
  const conv = eIO(seg(t, 1.6, 3.0));
  const streakA = seg(t, 0.05, .6) * (1 - seg(t, 3.0, 3.35));
  if (streakA > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const nx = -SY, ny = SX; // perpendicular
    TEX.streaks.forEach((s, i) => {
      const sp = 900 * s.z * lerp(1, 1.8, conv);
      const travel = ((s.ph * 3200 + t * sp) % 3200) - 1600; // along slope
      const freeOff = s.y * 900;
      const off = lerp(freeOff, bandOffset(s.band), conv);
      const th = lerp(3 + s.z * 6, 12, conv);
      const len = lerp(260 + 520 * s.len * s.z, 700, conv);
      const x = cx + travel * SX + off * nx - len * SX, y = cy + travel * SY + off * ny - len * SY;
      const a = streakA * clamp(.25 + s.z * .55) * lerp(1, .9, conv);
      streak(ctx, x, y - th / 2, len, th, a, s.z > 1 ? '170,200,255' : '60,110,255');
    });
    ctx.restore();
  }

  // ---- mark build (bands slide in along slope) 2.75 -> 3.35
  const rot = t < 3.35 ? -.35 : lerp(-.35, .28, eIO(seg(t, 3.35, 6.6))) * (1 - eIO(seg(t, 6.6, 7.6)));
  const depth = t < 3.35 ? 0 : lerp(0, 34, eOut(seg(t, 3.35, 4.2))) * (1 - eIO(seg(t, 6.7, 7.6)));
  const hh = HERO_H * (t < 7 ? lerp(1, 1.05, eIO(seg(t, 3.35, 6.6))) : lerp(1.05, .9, eOut5(seg(t, 7.0, 8.0))));
  const floatY = Math.sin(t * 1.6) * 6 * seg(t, 3.5, 4.5) * (1 - seg(t, 6.8, 7.6));
  if (t >= 2.75 && t < 3.35) {
    ctx.save(); ctx.translate(cx, cy); ctx.transform(Math.cos(rot * .9), Math.sin(rot) * .22, 0, 1, 0, 0); ctx.translate(-cx, -cy);
    ctx.shadowColor = 'rgba(80,130,255,.8)'; ctx.shadowBlur = 50;
    drawMarkBuild(ctx, cx, cy, hh, '#fff', seg(t, 2.75, 3.35) * 1.05);
    ctx.restore();
  }
  // ---- hero
  if (t >= 3.35) {
    // the navy wipe happens under the mark (drawn later)
    const wipe = seg(t, 6.6, 7.6);
    if (wipe > 0) {
      // 4 giant sloped bands sweep the frame, alternating direction
      for (let i = 0; i < 4; i++) {
        const k = eIO(seg(t, 6.6 + i * .1, 7.3 + i * .1));
        if (k <= 0) continue;
        const dir = i % 2 ? 1 : -1, bandW = 900;
        const off = (i - 1.5) * 520; // perpendicular
        const along = dir * (1 - k) * 3200;
        ctx.save(); ctx.translate(cx + along * SX - SY * off, cy + along * SY + SX * off); ctx.rotate(Math.atan(.5));
        ctx.fillStyle = NAVY; ctx.fillRect(-2400, -bandW / 2, 4800, bandW); ctx.restore();
      }
    }
    if (t >= 7.4) { // settled navy field
      ctx.fillStyle = NAVY; ctx.globalAlpha = seg(t, 7.4, 7.7); ctx.fillRect(-100, -100, W + 200, H + 200); ctx.globalAlpha = 1;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * .6);
      g.addColorStop(0, 'rgba(60,110,230,.35)'); g.addColorStop(1, 'rgba(2,10,35,.55)');
      ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, H + 200);
      // faint embossed pattern on navy
      patternLayer(ctx, t, .8, 25, .05 * seg(t, 7.6, 8.4), 0);
    }
    // impact rings (mark outlines expanding)
    for (let r = 0; r < 3; r++) {
      const k = seg(t, 3.35 + r * .09, 4.3 + r * .09);
      if (k <= 0 || k >= 1) continue;
      ctx.save(); ctx.translate(cx, cy); const s = (hh / MH) * lerp(1, 2.6 + r * .5, eOut(k)); ctx.scale(s, s); ctx.translate(-MCX, -MCY);
      ctx.strokeStyle = `rgba(120,165,255,${(1 - k) * .7})`; ctx.lineWidth = 2.2 / s * (3 - r); ctx.stroke(MARK); ctx.restore();
    }
    const glow = t < 7.4 ? 'rgba(70,120,255,.55)' : 'rgba(0,10,40,.6)';
    markExtruded(ctx, cx, cy + floatY, hh, rot, depth, glow);
    sheen(ctx, cx, cy + floatY, hh, rot, seg(t, 4.4, 5.6));
    sheen(ctx, cx, cy + floatY, hh, rot, seg(t, 8.1, 9.0));
  }
  ctx.restore(); // camera

  // impact flash
  const fl = t > 3.35 ? Math.exp(-(t - 3.35) * 7) : 0;
  if (fl > .01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 900);
    g.addColorStop(0, `rgba(110,160,255,${.75 * fl})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  vignette(ctx, t < 7.4 ? .75 : .45);
  grain(ctx, t);
  if (t < .4) { ctx.fillStyle = `rgba(0,0,0,${1 - seg(t, 0, .4)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
