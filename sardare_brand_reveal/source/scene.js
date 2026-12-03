// SARDARE — brand reveal, 1080x1920, deterministic draw(t)
const W = 1080, H = 1920, DUR = 11.0;
const C = {
  navy: '#0E3473', deep: '#071A3A', ink: '#04060C', bright: '#2F6BFF',
  sky: '#6F9BFF', ice: '#DCE7FF', white: '#FFFFFF'
};
const BRAND = 'SARDARE', SUB = 'MEDIA';
const FONT = '"Inter Display", Inter, sans-serif';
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
function spaced(ctx, txt, x, y, sp, align = 'center') {
  const chars = [...txt]; let w = 0; const ws = chars.map(c => ctx.measureText(c).width);
  w = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save(); ctx.textAlign = 'left';
  chars.forEach((c, i) => { ctx.fillText(c, px, y); px += ws[i] + sp; }); ctx.restore(); return w;
}
// lockup: mark above wordmark. k = fill progress (ghost -> solid with shine)
function drawLockup(ctx, cx, cy, sc, k, opts = {}) {
  const markH = 210 * sc, gap = 70 * sc;
  ctx.save();
  const ghostA = opts.ghost ?? 0.28;
  // ghost
  ctx.globalAlpha = (1 - k) * ghostA + 0.0001;
  drawMark(ctx, cx, cy - gap, markH, 'rgba(255,255,255,0.9)');
  ctx.font = `800 ${118 * sc}px ${FONT}`; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff';
  spaced(ctx, BRAND, cx, cy + markH * 0.5 + 40 * sc, 14 * sc);
  ctx.restore();
  // solid with left->right wipe
  if (k > 0) {
    ctx.save();
    const x0 = cx - 480 * sc, x1 = cx + 480 * sc, wx = lerp(x0, x1, eIO(k));
    ctx.beginPath(); ctx.rect(0, 0, wx, H); ctx.clip();
    if (opts.glow) { ctx.shadowColor = opts.glow; ctx.shadowBlur = 40 * sc; }
    drawMark(ctx, cx, cy - gap, markH, '#fff');
    ctx.font = `800 ${118 * sc}px ${FONT}`; ctx.fillStyle = '#fff';
    spaced(ctx, BRAND, cx, cy + markH * 0.5 + 40 * sc, 14 * sc);
    ctx.font = `500 ${30 * sc}px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,0.85)';
    spaced(ctx, SUB, cx, cy + markH * 0.5 + 100 * sc, 26 * sc);
    ctx.restore();
    // shine sweep
    if (k < 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(wx - 90 * sc, 0, wx + 10 * sc, 0);
      g.addColorStop(0, 'rgba(120,170,255,0)'); g.addColorStop(.85, 'rgba(160,200,255,0.55)'); g.addColorStop(1, 'rgba(160,200,255,0)');
      ctx.fillStyle = g; ctx.fillRect(wx - 90 * sc, cy - 260 * sc, 100 * sc, 480 * sc); ctx.restore();
    }
  }
}

// ---------- textures ----------
let TEX = {};
function patternTile(bg, fg, fg2, size) {
  const c = mk(size, size), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, size, size);
  // weave threads
  const r = rng(7);
  for (let i = 0; i < size; i += 3) {
    x.fillStyle = `rgba(255,255,255,${0.025 + r() * 0.03})`; x.fillRect(0, i, size, 1);
    x.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.05})`; x.fillRect(i, 0, 1, size);
  }
  const m = size * 0.36;
  drawMark(x, size * 0.25, size * 0.25, m, fg);
  drawMark(x, size * 0.75, size * 0.75, m, fg2);
  return c;
}
function buildFabric(bg, fg, fg2) {
  const tile = patternTile(bg, fg, fg2, 150);
  const c = mk(1800, 2700), x = c.getContext('2d');
  x.fillStyle = x.createPattern(tile, 'repeat'); x.fillRect(0, 0, c.width, c.height);
  return c;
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
function initTextures() {
  TEX.fabricDark = buildFabric('#0A1F48', '#C9D6F0', '#3B63B8');
  TEX.fabricBright = buildFabric('#0E3473', '#F2F6FF', '#5E8CFF');
  TEX.markPat = buildMarkPattern('#9DB8FF', 0.22);
  TEX.grain = buildGrain();
  TEX.fold = mk(1400, 2200); TEX.blur = mk(1080, 1920);
}

// folded cloth: strips with sinusoidal displacement + matching shading
function drawFabric(ctx, tex, t, opt) {
  const f = TEX.fold, fx = f.getContext('2d');
  fx.clearRect(0, 0, f.width, f.height);
  const ph = t * opt.speed;
  const disp = y => 46 * Math.sin(y * 0.0042 + ph) + 22 * Math.sin(y * 0.011 - ph * 1.3 + 1.7);
  const slope = y => 46 * 0.0042 * Math.cos(y * 0.0042 + ph) + 22 * 0.011 * Math.cos(y * 0.011 - ph * 1.3 + 1.7);
  const st = 4;
  for (let y = 0; y < f.height; y += st) {
    const d = disp(y);
    fx.drawImage(tex, 150 + d + opt.pan, y + 150 + opt.panY, f.width, st, 0, y, f.width, st);
    const s = slope(y); // -0.43..0.43
    fx.fillStyle = s > 0 ? `rgba(0,0,0,${clamp(s * 2.6, 0, .8)})` : `rgba(170,200,255,${clamp(-s * 1.0, 0, .3)})`;
    fx.fillRect(0, y, f.width, st);
  }
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.rotate(opt.rot); ctx.scale(opt.zoom, opt.zoom);
  ctx.drawImage(f, -f.width / 2, -f.height / 2); ctx.restore();
  // depth of field: blurred copy masked to top & bottom
  const b = TEX.blur, bx = b.getContext('2d');
  bx.globalCompositeOperation = 'source-over'; bx.clearRect(0, 0, W, H);
  bx.filter = 'blur(16px)'; bx.drawImage(ctx.canvas, 0, 0); bx.filter = 'none';
  bx.globalCompositeOperation = 'destination-in';
  const g = bx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(opt.focus - .2, 'rgba(0,0,0,0)');
  g.addColorStop(opt.focus + .2, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  bx.fillStyle = g; bx.fillRect(0, 0, W, H);
  ctx.drawImage(b, 0, 0);
}

function vignette(ctx, a = .75) {
  const g = ctx.createRadialGradient(W / 2, H * .48, H * .18, W / 2, H * .5, H * .72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function grain(ctx, t) {
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[Math.floor(t * 30) % 6], 0, 0, W, H); ctx.restore();
}
function header(ctx, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.textBaseline = 'top';
  ctx.font = `700 19px ${FONT}`;
  ctx.textAlign = 'left'; ctx.fillText('SARDARE MEDIA', 56, 64);
  ctx.textAlign = 'center'; ctx.fillText('BRAND IDENTITY', W / 2, 64);
  ctx.textAlign = 'right'; ctx.fillText('©2026', W - 56, 64);
  ctx.font = `400 17px ${FONT}`; ctx.globalAlpha = a * .6;
  ctx.textAlign = 'left'; ctx.fillText('Видео · Мобилография', 56, 90);
  ctx.textAlign = 'center'; ctx.fillText('Бренд-айдентика', W / 2, 90);
  ctx.textAlign = 'right'; ctx.fillText('KZ', W - 56, 90);
  ctx.restore();
}

// ---------- scenes ----------
function sceneFabricIntro(ctx, t) { // 0 - 2.05
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  const z = lerp(1.18, 1.3, eIO(seg(t, 0, 2.1)));
  drawFabric(ctx, TEX.fabricDark, t, { speed: .55, pan: t * 40, panY: t * 18, rot: -0.42, zoom: z, focus: .5 });
  // key light from top-left
  const g = ctx.createRadialGradient(W * .2, H * .15, 50, W * .3, H * .3, H * .9);
  g.addColorStop(0, 'rgba(90,130,255,0.18)'); g.addColorStop(1, 'rgba(0,0,10,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  vignette(ctx, .85);
  const sg = ctx.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, 520);
  sg.addColorStop(0, 'rgba(2,6,20,.5)'); sg.addColorStop(1, 'rgba(2,6,20,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  const k = eIO(seg(t, 0.55, 1.25));
  const sc = lerp(.96, 1.0, eOut(seg(t, 0, 2)));
  drawLockup(ctx, W / 2, H * .47, sc, k, { ghost: .33 });
}

function sceneMark(ctx, t) { // 2.0 - 3.9 (base) + continues behind board
  ctx.fillStyle = '#05070D'; ctx.fillRect(0, 0, W, H);
  // perspective floor of tiny marks
  ctx.save();
  const pat = ctx.createPattern(TEX.markPat, 'repeat');
  for (let r = 0; r < 26; r++) {
    const y = H * .58 + Math.pow(r / 26, 1.6) * H * .5, h = 6 + r * 2.2;
    const s = 0.35 + r * .08;
    ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, h + 1); ctx.clip();
    ctx.globalAlpha = clamp(r / 10) * 0.9;
    ctx.translate(W / 2, y); ctx.scale(s, s * .55); ctx.translate((t * 30) % 90, 0);
    ctx.fillStyle = pat; ctx.fillRect(-W * 3, -40, W * 6, 400); ctx.restore();
  }
  const fg = ctx.createLinearGradient(0, H * .55, 0, H);
  fg.addColorStop(0, 'rgba(5,7,13,1)'); fg.addColorStop(.4, 'rgba(5,7,13,.2)'); fg.addColorStop(1, 'rgba(5,7,13,.6)');
  ctx.fillStyle = fg; ctx.fillRect(0, H * .55, W, H * .45);
  ctx.restore();
  // mark
  const lt = t - 2.0;
  const build = seg(lt, 0, 0.62);
  const move = eIO(seg(t, 3.1, 3.9));
  const cy = lerp(H * .5, H * .86, move), h = lerp(150, 90, move);
  const pulse = 1 + 0.04 * Math.exp(-Math.max(0, lt - .5) * 7) * Math.sin(Math.max(0, lt - .5) * 30);
  ctx.save();
  ctx.shadowColor = 'rgba(80,130,255,0.6)'; ctx.shadowBlur = 40;
  if (build < 1) drawMarkBuild(ctx, W / 2, cy, h, '#fff', build);
  else drawMark(ctx, W / 2, cy, h * pulse, '#fff');
  ctx.restore();
  // landing flash
  const fl = Math.exp(-Math.max(0, lt - .5) * 9) * (lt > .5 ? 1 : 0);
  if (fl > .01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, 420);
    g.addColorStop(0, `rgba(90,140,255,${.55 * fl})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  vignette(ctx, .6);
}

const SWATCHES = [['#071A3A', 'Deep'], ['#0E3473', 'Primary'], ['#2F6BFF', 'Signal'], ['#8FB0FF', 'Sky'], ['#DCE7FF', 'Ice']];
function drawTypeCard(ctx, x, y, w, h) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#0B0F1A'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.strokeRect(.5, .5, w - 1, h - 1);
  ctx.fillStyle = C.sky; ctx.font = `600 22px ${FONT}`; ctx.textBaseline = 'top';
  ctx.fillText('Typeface — Inter Display', 40, 36);
  ctx.textAlign = 'right'; ctx.fillText('Қаріп', w - 40, 36); ctx.textAlign = 'left';
  ctx.fillStyle = '#fff'; ctx.font = `500 30px ${FONT}`;
  const lines = ['Aa Bb Cc Dd Ee Ff Gg Hh', 'Ii Jj Kk Ll Mm Nn Oo Pp', 'Аа Әә Бб Ғғ Дд Ққ Ңң', 'Өө Ұұ Үү Һһ Іі Шш Ыы', '0123456789  &  ?!'];
  lines.forEach((l, i) => ctx.fillText(l, 40, 96 + i * 46));
  ctx.font = `800 210px ${FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = '#fff';
  ctx.fillText('Аа', w - 30, 90);
  ctx.restore();
}
function drawColorCard(ctx, x, y, w, h) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = C.sky; ctx.font = `600 22px ${FONT}`; ctx.textBaseline = 'top';
  ctx.fillText('Colours', 0, 0); ctx.textAlign = 'right'; ctx.fillText('Түстер', w, 0); ctx.textAlign = 'left';
  const sw = w / 5;
  SWATCHES.forEach(([c, n], i) => {
    ctx.fillStyle = c; ctx.fillRect(i * sw, 46, sw + 1, h - 46);
    ctx.fillStyle = i > 2 ? '#0E3473' : 'rgba(255,255,255,.9)'; ctx.font = `600 18px ${FONT}`;
    ctx.fillText(n, i * sw + 16, h - 62); ctx.font = `400 16px "JetBrains Mono", monospace`; ctx.fillText(c.toUpperCase(), i * sw + 16, h - 36);
  });
  ctx.restore();
}
function sceneBoard(ctx, t) { // 3.1 - 5.7 overlays on sceneMark
  const W2 = 940, x = (W - W2) / 2;
  // type card slides down from top
  const a1 = eOut5(seg(t, 3.15, 3.85));
  const a2 = eOut5(seg(t, 3.35, 4.05));
  const drift = (t - 3.8) * 14;
  const collapse = eIO(seg(t, 5.05, 5.6));
  ctx.save();
  // collapse toward lightbox screen area
  const sc = lerp(1, 0.42, collapse);
  ctx.translate(W / 2, H * .42); ctx.scale(sc, sc); ctx.translate(-W / 2, -H * .42);
  ctx.globalAlpha = 1 - seg(t, 5.35, 5.6);
  // type card
  ctx.save(); ctx.globalAlpha *= clamp(a1 * 1.5);
  const y1 = lerp(-420, 380, a1) - drift * .5;
  ctx.translate(W / 2, y1 + 170); ctx.transform(1, 0, lerp(-.25, 0, a1), 1, 0, 0); ctx.translate(-W / 2, -(y1 + 170));
  drawTypeCard(ctx, x, y1, W2, 340); ctx.restore();
  // colour card
  ctx.save(); ctx.globalAlpha *= clamp(a2 * 1.5);
  const y2 = lerp(H + 100, 800, a2) + drift * .4;
  ctx.translate(W / 2, y2 + 160); ctx.transform(1, 0, lerp(.25, 0, a2), 1, 0, 0); ctx.translate(-W / 2, -(y2 + 160));
  drawColorCard(ctx, x, y2, W2, 330);
  // gradient sheen sweeping the swatches
  const sx = lerp(-300, W2 + 300, seg(t, 4.1, 4.9));
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x + sx - 120, 0, x + sx + 120, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y2 + 46, W2, 284);
  ctx.restore();
  ctx.restore();
}

function drawLightbox(ctx, cx, baseY, w, h, on, t) {
  const top = baseY - h;
  // floor light pool
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.translate(cx, baseY + 10); ctx.scale(1, .22);
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 1.5);
  g.addColorStop(0, `rgba(47,107,255,${.75 * on})`); g.addColorStop(.5, `rgba(30,70,200,${.25 * on})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w * 1.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  // ambient bloom
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  g = ctx.createRadialGradient(cx, top + h / 2, 0, cx, top + h / 2, h * 1.1);
  g.addColorStop(0, `rgba(47,107,255,${.35 * on})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  const body = (refl) => {
    // side depth
    ctx.fillStyle = '#0a0c12'; ctx.beginPath();
    ctx.moveTo(cx + w / 2, top); ctx.lineTo(cx + w / 2 + 26, top + 14); ctx.lineTo(cx + w / 2 + 26, baseY - 10); ctx.lineTo(cx + w / 2, baseY); ctx.fill();
    // frame
    ctx.fillStyle = '#151922'; ctx.fillRect(cx - w / 2 - 14, top - 14, w + 28, h + 28);
    // stand
    ctx.fillStyle = '#0c0f16'; ctx.fillRect(cx - w / 2 + 10, baseY + 14, w - 20, 34);
    // screen
    const sg = ctx.createLinearGradient(0, top, 0, baseY);
    sg.addColorStop(0, lerpColor('#05080f', '#1e4fd6', on)); sg.addColorStop(1, lerpColor('#05080f', '#0E3473', on));
    ctx.fillStyle = sg; ctx.fillRect(cx - w / 2, top, w, h);
    if (on > 0) {
      ctx.save(); ctx.globalAlpha = on; ctx.beginPath(); ctx.rect(cx - w / 2, top, w, h); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `700 ${w * .028}px ${FONT}`; ctx.textBaseline = 'top';
      ctx.textAlign = 'left'; ctx.fillText('SARDARE', cx - w / 2 + w * .07, top + w * .07);
      ctx.textAlign = 'center'; ctx.fillText('MEDIA', cx, top + w * .07);
      ctx.textAlign = 'right'; ctx.fillText('2026', cx + w / 2 - w * .07, top + w * .07);
      if (!refl) { ctx.shadowColor = 'rgba(160,200,255,.9)'; ctx.shadowBlur = 30; }
      drawLockup(ctx, cx, top + h * .56, w / 1000, 1, { ghost: 0 });
      ctx.restore();
    }
  };
  ctx.save(); body(false); ctx.restore();
  // reflection
  ctx.save(); ctx.translate(0, baseY * 2 + 96); ctx.scale(1, -1); ctx.globalAlpha = .22; body(true); ctx.restore();
  ctx.save();
  g = ctx.createLinearGradient(0, baseY + 48, 0, baseY + 48 + h * .7);
  g.addColorStop(0, 'rgba(5,6,12,0.2)'); g.addColorStop(1, 'rgba(5,6,12,1)');
  ctx.fillStyle = g; ctx.fillRect(0, baseY + 48, W, H); ctx.restore();
}
function lerpColor(a, b, k) {
  const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`;
}
function sceneLightbox(ctx, t) { // 5.3 - 7.8
  ctx.fillStyle = '#05060C'; ctx.fillRect(0, 0, W, H);
  const p = seg(t, 5.3, 7.8), z = lerp(1.0, 1.1, eIO(p));
  ctx.save(); ctx.translate(W / 2, H * .55); ctx.scale(z, z); ctx.translate(-W / 2, -H * .55);
  // back wall with mark band
  ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = ctx.createPattern(TEX.markPat, 'repeat');
  ctx.translate(-t * 20, 0); ctx.fillRect(-200, H * .5, W + 400, 80); ctx.restore();
  // floor
  const fg = ctx.createLinearGradient(0, H * .62, 0, H);
  fg.addColorStop(0, '#0a0d18'); fg.addColorStop(1, '#030409');
  ctx.fillStyle = fg; ctx.fillRect(-100, H * .66, W + 200, H);
  // flicker on
  const lt = t - 5.45;
  let on = 0;
  if (lt > 0) on = lt < .25 ? (Math.sin(lt * 90) > 0 ? .7 : .15) : 1;
  drawLightbox(ctx, W / 2, H * .66, 520, 760, on, t);
  ctx.restore();
  vignette(ctx, .7);
}

function scenePhone(ctx, t) { // 7.5 - 9.2
  ctx.fillStyle = '#04050A'; ctx.fillRect(0, 0, W, H);
  const p = seg(t, 7.5, 9.2);
  // bars behind
  const bars = [[W * .2, .38, 0], [W * .78, .62, .08], [W * .93, .46, .16]];
  bars.forEach(([bx, hh, d]) => {
    const k = eBack(seg(t, 7.55 + d, 8.2 + d)); const bh = H * hh * k;
    const g = ctx.createLinearGradient(0, H * .78 - bh, 0, H * .78);
    g.addColorStop(0, '#3D78FF'); g.addColorStop(1, '#0E3473');
    ctx.fillStyle = g; ctx.fillRect(bx - 75, H * .78 - bh, 150, bh);
  });
  ctx.fillStyle = 'rgba(4,5,10,.35)'; ctx.fillRect(0, 0, W, H);
  // floor glow + shadow
  ctx.save(); ctx.translate(W / 2, H * .79); ctx.scale(1, .12);
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 600);
  g.addColorStop(0, 'rgba(47,107,255,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 600, 0, 7); ctx.fill(); ctx.restore();
  // phone (fake 3D turn)
  const turn = lerp(-0.12, 0.05, eIO(p));
  const floatY = Math.sin(t * 2.2) * 8;
  const pw = 430, ph = 900, cx = W / 2, cy = H * .47 + floatY + lerp(60, 0, eOut(seg(t, 7.5, 8.0)));
  ctx.save(); ctx.translate(cx, cy); ctx.transform(1 - Math.abs(turn) * .5, turn * .35, 0, 1, 0, 0);
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 40;
  rr(ctx, -pw / 2 - 12, -ph / 2 - 12, pw + 24, ph + 24, 76);
  const eg = ctx.createLinearGradient(-pw / 2, 0, pw / 2, 0);
  eg.addColorStop(0, '#3a3f4b'); eg.addColorStop(.5, '#14171e'); eg.addColorStop(1, '#4a505e');
  ctx.fillStyle = eg; ctx.fill(); ctx.shadowColor = 'transparent';
  rr(ctx, -pw / 2, -ph / 2, pw, ph, 64); ctx.fillStyle = '#000'; ctx.fill();
  rr(ctx, -pw / 2 + 10, -ph / 2 + 10, pw - 20, ph - 20, 56); ctx.save(); ctx.clip();
  const sg = ctx.createLinearGradient(0, -ph / 2, 0, ph / 2);
  sg.addColorStop(0, '#1b4bd0'); sg.addColorStop(1, '#0B2A63'); ctx.fillStyle = sg; ctx.fillRect(-pw, -ph, pw * 2, ph * 2);
  // app splash: mark + name, zoom-through at end
  const zoom = eIn(seg(t, 8.85, 9.2));
  const mh = lerp(150, 2600, zoom);
  drawMark(ctx, 0, -40 + zoom * 40, mh, '#fff');
  ctx.globalAlpha = 1 - zoom;
  ctx.font = `800 46px ${FONT}`; ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic'; spaced(ctx, BRAND, 0, 130, 6);
  ctx.font = `500 18px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,.75)'; spaced(ctx, 'VIDEO · MOBILE', 0, 170, 8);
  // status bar
  ctx.font = `600 20px ${FONT}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('9:41', -pw / 2 + 50, -ph / 2 + 58);
  ctx.globalAlpha = 1;
  ctx.restore();
  rr(ctx, -62, -ph / 2 + 30, 124, 36, 18); ctx.fillStyle = '#000'; ctx.fill(); // island
  // glass highlight sweep
  ctx.save(); rr(ctx, -pw / 2, -ph / 2, pw, ph, 64); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
  const hx = lerp(-pw * 1.4, pw * 1.4, seg(t, 7.7, 8.7));
  g = ctx.createLinearGradient(hx - 140, -ph / 2, hx + 140, ph / 2);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-pw, -ph, pw * 2, ph * 2); ctx.restore();
  ctx.restore();
  // zoom-through white-blue fill
  if (zoom > 0.6) { ctx.fillStyle = `rgba(255,255,255,${(zoom - .6) / .4})`; ctx.fillRect(0, 0, W, H); }
  vignette(ctx, .6);
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function sceneFinal(ctx, t) { // 9.2 - 11
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  const lt = t - 9.2;
  drawFabric(ctx, TEX.fabricBright, t, { speed: .4, pan: t * 30, panY: -t * 12, rot: -0.5, zoom: lerp(1.35, 1.25, eOut(seg(lt, 0, 1.8))), focus: .48 });
  const g = ctx.createRadialGradient(W * .7, H * .1, 50, W * .5, H * .35, H * .9);
  g.addColorStop(0, 'rgba(120,160,255,0.12)'); g.addColorStop(1, 'rgba(0,0,12,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  vignette(ctx, .7);
  // dark scrim behind lockup for legibility
  const sg = ctx.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, 520);
  sg.addColorStop(0, 'rgba(3,10,30,.55)'); sg.addColorStop(1, 'rgba(3,10,30,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  const sc = lerp(1.12, 1.0, eOut5(seg(lt, 0, .9)));
  ctx.save(); ctx.shadowColor = 'rgba(0,10,40,.8)'; ctx.shadowBlur = 30;
  drawLockup(ctx, W / 2, H * .49, sc, 1, { ghost: 0 }); ctx.restore();
  // taglines type-on
  const ty = (str, k) => str.slice(0, Math.floor(str.length * k));
  ctx.save(); ctx.fillStyle = '#fff'; ctx.textBaseline = 'top';
  ctx.font = `600 30px ${FONT}`; ctx.textAlign = 'right';
  const k1 = seg(lt, .35, 1.0);
  ctx.fillText(ty('Видеография', k1), W - 64, 210); ctx.fillText(ty('және мобилография', seg(lt, .5, 1.15)), W - 64, 250);
  ctx.textAlign = 'left'; ctx.font = `600 28px ${FONT}`;
  ctx.fillText(ty('Video production &', seg(lt, .7, 1.3)), 64, H - 300); ctx.fillText(ty('mobile content', seg(lt, .85, 1.4)), 64, H - 262);
  // decorative code strips
  const r = rng(3); ctx.globalAlpha = .55;
  for (let row = 0; row < 3; row++) for (let i = 0; i < 40; i++) {
    const w0 = 6 + r() * 26; const xx = 64 + i * 24 + r() * 6;
    if (xx > lerp(64, W - 64, eOut(seg(lt, .6 + row * .1, 1.5)))) continue;
    ctx.fillRect(xx, H - 200 + row * 16, w0 * .6, 5);
  }
  ctx.restore();
}

// ---------- master ----------
function draw(ctx, t) {
  ctx.save(); ctx.clearRect(0, 0, W, H);
  if (t < 2.0) sceneFabricIntro(ctx, t);
  else if (t < 5.45) { sceneMark(ctx, t); if (t > 3.1) sceneBoard(ctx, t); }
  else if (t < 7.5) sceneLightbox(ctx, t);
  else if (t < 9.2) {
    scenePhone(ctx, t);
    if (t < 7.85) { // double-exposure dissolve from lightbox
      const tmp = TEX.tmp || (TEX.tmp = mk(W, H)); const tx = tmp.getContext('2d');
      tx.clearRect(0, 0, W, H); sceneLightbox(tx, t);
      ctx.save(); ctx.globalAlpha = 1 - eIO(seg(t, 7.5, 7.85)); ctx.drawImage(tmp, 0, 0); ctx.restore();
    }
  } else sceneFinal(ctx, t);
  // transitions
  if (t > 1.82 && t < 2.12) { // whip: flash
    const k = 1 - Math.abs((t - 1.97) / .15);
    ctx.fillStyle = `rgba(160,190,255,${clamp(k) * .55})`; ctx.fillRect(0, 0, W, H);
  }
  if (t >= 5.3 && t < 5.45) { // board -> lightbox cross
    const tmp = TEX.tmp || (TEX.tmp = mk(W, H)); const tx = tmp.getContext('2d');
    tx.clearRect(0, 0, W, H); sceneLightbox(tx, t);
    ctx.save(); ctx.globalAlpha = seg(t, 5.3, 5.45); ctx.drawImage(tmp, 0, 0); ctx.restore();
  }
  if (t >= 9.2 && t < 9.5) { ctx.fillStyle = `rgba(255,255,255,${1 - eOut(seg(t, 9.2, 9.5))})`; ctx.fillRect(0, 0, W, H); }
  header(ctx, seg(t, 0.15, 0.6));
  grain(ctx, t);
  // fade in / out
  if (t < .25) { ctx.fillStyle = `rgba(0,0,0,${1 - seg(t, 0, .25)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
