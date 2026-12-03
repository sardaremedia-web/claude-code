// A — "Draw & Pour": outline draws on, liquid fills the mark. Black bg. 5 s.
const W = 1920, H = 1080, DUR = 5.0;
let TEX = {};
const eSine = k => -(Math.cos(Math.PI * k) - 1) / 2;
const eOut4 = k => 1 - Math.pow(1 - k, 4);
function initTextures() {
  TEX.grain = buildGrain();
  // approximate path length by sampling the flattened outline: use a generous constant
  const pe = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pe.setAttribute('d', MARK_D);
  TEX.L = pe.getTotalLength() + 2;
  const r = rng(5); TEX.bub = Array.from({ length: 40 }, () => ({ x: 222 + r() * 150, t0: 1.5 + r() * 1.4, sp: 60 + r() * 90, rad: 1.2 + r() * 2.8, wob: r() * 6 }));
}
const MARKH = 460;
function draw(ctx, t) {
  ctx.save();
  const cx = W / 2, cy = H / 2;
  ctx.fillStyle = '#0A0A0C'; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * .55);
  g.addColorStop(0, `rgba(40,70,160,${.18 * seg(t, 1.2, 3)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  const settle = t > 3.0 ? 1 + .03 * Math.exp(-(t - 3.0) * 6) * Math.sin((t - 3.0) * 20) : 1;
  const z = lerp(1.04, 1.0, eSine(seg(t, 0, 3))) * settle * lerp(1, .97, eSine(seg(t, 3.2, 5)));
  const s = MARKH * z / MH;
  ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-MCX, -MCY);

  // ---- liquid fill (clipped to mark)
  const fillK = eSine(seg(t, 1.35, 3.0));
  if (fillK > 0) {
    ctx.save(); ctx.clip(MARK);
    const level = lerp(MB.y1 + 8, MB.y0 - 12, fillK);
    const amp = 7 * (1 - seg(t, 2.6, 3.3)) + 1.2 * (1 - seg(t, 3.3, 4.2));
    ctx.beginPath(); ctx.moveTo(MB.x0 - 10, MB.y1 + 20);
    for (let x = MB.x0 - 10; x <= MB.x1 + 10; x += 2) {
      const y = level + amp * Math.sin(x * .07 + t * 9) + amp * .5 * Math.sin(x * .13 - t * 6.3);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(MB.x1 + 10, MB.y1 + 20); ctx.closePath();
    const white = eSine(seg(t, 2.95, 3.45));
    const lg = ctx.createLinearGradient(0, MB.y0, 0, MB.y1);
    lg.addColorStop(0, mixRGB([90, 150, 255], [255, 255, 255], white)); lg.addColorStop(1, mixRGB([14, 52, 115], [255, 255, 255], white));
    ctx.fillStyle = lg; ctx.fill();
    // surface highlight line
    if (white < 1) {
      ctx.beginPath();
      for (let x = MB.x0 - 10; x <= MB.x1 + 10; x += 2) {
        const y = level + amp * Math.sin(x * .07 + t * 9) + amp * .5 * Math.sin(x * .13 - t * 6.3);
        x === MB.x0 - 10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(190,215,255,${.9 * (1 - white)})`; ctx.lineWidth = 1.6; ctx.stroke();
    }
    // bubbles
    TEX.bub.forEach(b => {
      const a = t - b.t0; if (a < 0) return;
      const y = MB.y1 - a * b.sp; if (y < level + 3) return;
      ctx.beginPath(); ctx.arc(b.x + Math.sin(a * 8 + b.wob) * 2, y, b.rad, 0, 7);
      ctx.strokeStyle = `rgba(200,220,255,${.6 * (1 - white)})`; ctx.lineWidth = .7; ctx.stroke();
    });
    ctx.restore();
  }
  // ---- outline draw-on
  const dk = eSine(seg(t, .15, 1.55));
  const outA = 1 - seg(t, 3.0, 3.6);
  if (dk > 0 && outA > 0) {
    ctx.save();
    ctx.setLineDash([TEX.L * dk, TEX.L]); ctx.lineDashOffset = 0;
    ctx.strokeStyle = `rgba(255,255,255,${outA})`; ctx.lineWidth = 2.2 / s * 1.2; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(120,170,255,.8)'; ctx.shadowBlur = 14;
    ctx.stroke(MARK); ctx.restore();
  }
  // white bloom when the fill turns white
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const bl = t > 3.0 ? Math.exp(-(t - 3.0) * 3) * (1 - Math.exp(-(t - 3.0) * 25)) : 0;
  if (bl > .01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 650);
    g.addColorStop(0, `rgba(120,160,255,${.35 * bl})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = .06; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(TEX.grain[Math.floor(t * 24) % 6], 0, 0, W, H); ctx.restore();
  if (t < .15) { ctx.fillStyle = `rgba(0,0,0,${1 - seg(t, 0, .15)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
function mixRGB(a, b, k) { return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; }
