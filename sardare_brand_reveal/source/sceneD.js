// D — "Viewfinder / autofocus": camera UI, mark hunts focus, locks, shutter, clean. 5 s.
const W = 1920, H = 1080, DUR = 5.0;
let TEX = {};
// focus blur keyframes (AF hunting) — shared with soundD.py
const BLUR_K = [[0, 34], [.75, 34], [1.05, 7], [1.3, 20], [1.55, 3], [1.75, 10], [2.0, 0]];
const LOCK = 2.0, SHUT = 3.0;
const MARKH = 380;
function blurAt(t) {
  for (let i = 0; i < BLUR_K.length - 1; i++) {
    const [a, va] = BLUR_K[i], [b, vb] = BLUR_K[i + 1];
    if (t <= b) { const k = clamp((t - a) / (b - a)); const e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; return lerp(va, vb, e); }
  }
  return 0;
}
function initTextures() {
  TEX.grain = buildGrain();
  const r = rng(77); TEX.bokeh = Array.from({ length: 26 }, () => ({ x: r() * W, y: r() * H, r: 30 + r() * 90, a: .04 + r() * .08, hue: r() }));
  TEX.L = mk(W, H);
}
function corner(ctx, x, y, dx, dy, len) { ctx.beginPath(); ctx.moveTo(x, y + dy * len); ctx.lineTo(x, y); ctx.lineTo(x + dx * len, y); ctx.stroke(); }
function draw(ctx, t) {
  ctx.save();
  const cx = W / 2, cy = H / 2;
  // ---- scene behind the lens
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * .65);
  g.addColorStop(0, '#16264F'); g.addColorStop(1, '#05070E');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const b = blurAt(t);
  // bokeh balls: get bigger/softer when the mark is in focus (background falls out of focus)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  TEX.bokeh.forEach(k => {
    const rr = k.r * (.6 + .4 * (1 - b / 34)) ;
    const gg = ctx.createRadialGradient(k.x, k.y, 0, k.x, k.y, rr);
    const col = k.hue > .7 ? '255,170,90' : '90,140,255';
    gg.addColorStop(0, `rgba(${col},${k.a})`); gg.addColorStop(.8, `rgba(${col},${k.a * .7})`); gg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(k.x, k.y, rr, 0, 7); ctx.fill();
  }); ctx.restore();
  // ---- the mark with focus blur + focus breathing
  const breath = 1 + b / 34 * .035;
  const post = t > SHUT ? lerp(1, .97, (1 - Math.pow(1 - seg(t, SHUT, 5), 3))) : 1;
  const s = MARKH * breath * post / MH;
  ctx.save();
  if (b > .4) ctx.filter = `blur(${b.toFixed(1)}px)`;
  ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-MCX, -MCY);
  ctx.fillStyle = '#fff'; ctx.fill(MARK);
  ctx.restore();
  // focus peaking (red edge shimmer) when near focus, strongest at lock
  const near = clamp(1 - b / 6);
  const peakA = near * (t < SHUT ? 1 : 0) * (t > LOCK + .5 ? 1 - seg(t, LOCK + .5, SHUT) : 1);
  if (peakA > .02) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-MCX, -MCY);
    const fl = .55 + .45 * Math.sin(t * 60);
    ctx.strokeStyle = `rgba(255,40,60,${.85 * peakA * fl})`; ctx.lineWidth = 3 / s; ctx.setLineDash([2 / s, 3 / s]);
    ctx.stroke(MARK); ctx.restore();
  }

  // ---- viewfinder UI (gone after the shutter)
  const uiA = (t < SHUT ? 1 : 0) * seg(t, .05, .3);
  if (uiA > 0) {
    ctx.save(); ctx.globalAlpha = uiA;
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
    const m = 70, L = 60;
    corner(ctx, m, m, 1, 1, L); corner(ctx, W - m, m, -1, 1, L); corner(ctx, m, H - m, 1, -1, L); corner(ctx, W - m, H - m, -1, -1, L);
    // rule of thirds
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5;
    [W / 3, 2 * W / 3].forEach(x => { ctx.beginPath(); ctx.moveTo(x, m); ctx.lineTo(x, H - m); ctx.stroke(); });
    [H / 3, 2 * H / 3].forEach(y => { ctx.beginPath(); ctx.moveTo(m, y); ctx.lineTo(W - m, y); ctx.stroke(); });
    // centre cross
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 14, cy); ctx.lineTo(cx + 14, cy); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy + 14); ctx.stroke();
    // REC dot (blinks) + timecode
    const on = Math.floor(t * 2) % 2 === 0 || t < .5;
    if (t > .3) { ctx.fillStyle = on ? '#FF2D3A' : 'rgba(255,45,58,.25)'; ctx.beginPath(); ctx.arc(m + 40, m + 44, 13, 0, 7); ctx.fill(); }
    const fr = Math.max(0, Math.floor((t - .3) * 25));
    const tc = `00:00:${String(Math.floor(fr / 25)).padStart(2, '0')}:${String(fr % 25).padStart(2, '0')}`;
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = `500 30px "JetBrains Mono", monospace`; ctx.textBaseline = 'middle';
    ctx.textAlign = 'left'; ctx.fillText(tc, m + 70, m + 45);
    // battery icon
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5; ctx.strokeRect(W - m - 92, m + 30, 64, 30);
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(W - m - 28, m + 39, 6, 12);
    for (let i = 0; i < 3; i++) ctx.fillRect(W - m - 87 + i * 20, m + 35, 15, 20);
    // audio meters (bottom-left)
    for (let ch = 0; ch < 2; ch++) {
      const lvl = .25 + .35 * Math.abs(Math.sin(t * 7.3 + ch)) + (Math.abs(t - LOCK) < .15 ? .3 : 0);
      for (let i = 0; i < 16; i++) {
        const lit = i / 16 < lvl;
        ctx.fillStyle = lit ? (i > 12 ? '#FF4B4B' : i > 9 ? '#FFD34B' : '#6CF08A') : 'rgba(255,255,255,.15)';
        ctx.fillRect(m + 20 + i * 15, H - m - 54 + ch * 18, 11, 10);
      }
    }
    // exposure scale (bottom centre) with needle settling at 0
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
    for (let i = -6; i <= 6; i++) { const x = cx + i * 22, hh = i % 3 === 0 ? 18 : 9; ctx.beginPath(); ctx.moveTo(x, H - m - 30); ctx.lineTo(x, H - m - 30 - hh); ctx.stroke(); }
    const ev = Math.sin(t * 5) * 90 * (1 - seg(t, .8, LOCK));
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx + ev, H - m - 52); ctx.lineTo(cx + ev - 9, H - m - 66); ctx.lineTo(cx + ev + 9, H - m - 66); ctx.fill();
    // focus box: hunts (jitter/pulse), snaps tight + green at lock
    const locked = t >= LOCK;
    const hunt = (1 - seg(t, LOCK - .1, LOCK)) * (b / 34);
    const fbW = (locked ? lerp(470, 430, 1 - Math.exp(-(t - LOCK) * 14)) : 470 + 30 * Math.sin(t * 13) * hunt);
    const fbH = fbW * 1.18;
    const jx = Math.sin(t * 31) * 6 * hunt, jy = Math.cos(t * 27) * 6 * hunt;
    const col = locked ? `rgba(80,255,130,${t < LOCK + .35 ? (Math.floor((t - LOCK) * 16) % 2 ? .4 : 1) : 1})` : 'rgba(255,255,255,.95)';
    ctx.strokeStyle = col; ctx.lineWidth = 4;
    const x0 = cx - fbW / 2 + jx, y0 = cy - fbH / 2 + jy, x1 = cx + fbW / 2 + jx, y1 = cy + fbH / 2 + jy, cl = 46;
    corner(ctx, x0, y0, 1, 1, cl); corner(ctx, x1, y0, -1, 1, cl); corner(ctx, x0, y1, 1, -1, cl); corner(ctx, x1, y1, -1, -1, cl);
    ctx.restore();
  }
  // ---- shutter: quick black blink, then clean frame
  if (t >= SHUT && t < SHUT + .1) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  if (t >= SHUT + .1 && t < SHUT + .3) { ctx.fillStyle = `rgba(255,255,255,${.25 * (1 - seg(t, SHUT + .1, SHUT + .3))})`; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.globalAlpha = .07; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[Math.floor(t * 30) % 6], 0, 0, W, H); ctx.restore();
  if (t < .1) { ctx.fillStyle = `rgba(0,0,0,${1 - seg(t, 0, .1)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
