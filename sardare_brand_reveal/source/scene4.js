// SARDARE — v3 "flat kinetic" on light paper, 1920x1080, 10 s, logo only.
const W = 1920, H = 1080, DUR = 10.0;
const PAPER = '#F2F0EB', NAVY = '#0E3473';
let TEX = {};
const SLX = 1 / Math.hypot(1, .5), SLY = .5 / Math.hypot(1, .5), COSA = SLX;
const eIO5 = k => k < .5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2;
const eOut4 = k => 1 - Math.pow(1 - k, 4);

// final piece geometry (mark units): column x-range, band of c = y - 0.5x
const P = [ // order = stripe order top -> bottom
  { n: 'UR', x0: 297.27, x1: 376.51, c0: 33.5, c1: 106, col: '#2F6BFF' },
  { n: 'UL', x0: 218.04, x1: 297.27, c0: 87, c1: 159.5, col: '#0E3473' },
  { n: 'LR', x0: 297.27, x1: 376.51, c0: 139.5, c1: 212, col: '#7FA6FF' },
  { n: 'LL', x0: 218.04, x1: 297.27, c0: 192.5, c1: 265.5, col: '#071A3A' },
];
const CMID = MCY - .5 * MCX, TH = 72.5;
const STRIPE_C = [-1.5, -.5, .5, 1.5].map(k => CMID + k * 112);
const XA = -520, XB = 1120;
const CONTRACT = P.map((_, k) => [2.4 + k * .13, 3.3 + k * .13]);
const PIECE_DONE = CONTRACT.map(c => c[1]);

function initTextures() { TEX.grain = buildGrain(); }
function hex(c) { return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); }
function mixc(a, b, k) { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; }

function bandPoly(ctx, xa, xb, ca, cb) {
  ctx.beginPath();
  ctx.moveTo(xa, .5 * xa + ca); ctx.lineTo(xb, .5 * xb + ca);
  ctx.lineTo(xb, .5 * xb + cb); ctx.lineTo(xa, .5 * xa + cb); ctx.closePath();
}

// draws the whole logo state at time t in mark coordinates (ctx already transformed)
function drawLogo(ctx, t, forceColor) {
  P.forEach((p, k) => {
    const fc = (p.c0 + p.c1) / 2;
    const [k0, k1] = CONTRACT[k];
    const unify = eIO(seg(t, 3.75 + k * .05, 4.05 + k * .05));
    let col = forceColor || mixc(NAVY, p.col, eIO(seg(t, 1.5, 2.2)) * (1 - unify));
    ctx.fillStyle = col;
    if (t >= k1) { // final rounded piece
      ctx.save(); bandPoly(ctx, p.x0 - (k % 2 ? 2 : 0), p.x1 + (k % 2 ? 0 : 2), p.c0 - 3, p.c1 + 3);
      ctx.clip(); ctx.fill(MARK); ctx.restore(); return;
    }
    // line -> split -> thicken -> contract
    const draw = eIO5(seg(t, .3, 1.0));
    const split = eIO5(seg(t, .95, 1.55));
    const thick = eIO5(seg(t, 1.5 + k * .06, 2.2 + k * .06));
    const con = eIO5(seg(t, k0, k1));
    let cc = lerp(CMID, STRIPE_C[k], split);
    cc = lerp(cc, fc, con);
    const th = lerp(1.6, TH, thick);
    // stripes drift a little in alternating directions while wide
    const drift = (k % 2 ? 1 : -1) * 40 * Math.sin(Math.PI * seg(t, 1.5, 2.6));
    let xa = XA, xb = lerp(XA, XB, draw);
    xa = lerp(xa + drift, p.x0, con); xb = lerp(xb + drift, p.x1, con);
    if (xb <= xa) return;
    bandPoly(ctx, xa, xb, cc - th / 2, cc + th / 2); ctx.fill();
  });
}

function draw(ctx, t) {
  ctx.save();
  const cx = W / 2, cy = H / 2, markH = 440, s = markH / MH;
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);

  // snap pulse at 4.05 and final settle
  const sp = t > 4.05 ? Math.exp(-(t - 4.05) * 6) * Math.sin((t - 4.05) * 22) * .03 : 0;
  const settle = lerp(1, .94, eOut4(seg(t, 7.6, 10)));
  const scl = (1 + sp) * settle;
  // echo (flat long-shadow trail along the slope)
  const echo = eIO5(seg(t, 4.3, 5.3)) * (1 - eIO5(seg(t, 5.75, 6.7)));
  const push = -echo * 110;

  const toMark = (c) => { c.translate(cx + push * SLX, cy + push * SLY); c.scale(scl, scl); c.scale(s, s); c.translate(-MCX, -MCY); };

  if (echo > 0.001) {
    const cols = ['#2F6BFF', '#7FA6FF', '#B5C9FF', '#DAE3FA'];
    for (let j = 4; j >= 1; j--) {
      const ej = eIO5(seg(t, 4.3 + j * .08, 5.2 + j * .08)) * (1 - eIO5(seg(t, 5.75 + (4 - j) * .06, 6.4 + (4 - j) * .06)));
      if (ej <= 0) continue;
      const d = j * 95 * ej;
      ctx.save(); ctx.translate(d * SLX, d * SLY); toMark(ctx);
      ctx.fillStyle = cols[j - 1]; ctx.fill(MARK); ctx.restore();
    }
  }
  ctx.save(); toMark(ctx); drawLogo(ctx, t); ctx.restore();

  // slanted wipe: navy band crosses the frame; logo turns white inside it
  const wk = seg(t, 6.3, 7.9);
  if (wk > 0 && wk < 1) {
    const nx = -SLY, ny = SLX; // perpendicular (down-left)
    const Wd = 2200;
    const lead = t < 6.9 ? lerp(-950, 1100, eIO(seg(t, 6.3, 6.9))) : t < 7.3 ? lerp(1100, 1200, seg(t, 6.9, 7.3)) : lerp(1200, 3250, eIO(seg(t, 7.3, 7.9)));
    const band = (u0, u1) => {
      const L = 3000;
      ctx.beginPath();
      [[-L, u0], [L, u0], [L, u1], [-L, u1]].forEach(([a, u], i) => {
        const x = cx + a * SLX + u * nx, y = cy + a * SLY + u * ny;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }); ctx.closePath();
    };
    ctx.save(); band(lead - Wd, lead); ctx.clip();
    ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, H);
    ctx.save(); toMark(ctx); ctx.fillStyle = '#fff'; ctx.fill(MARK); ctx.restore();
    ctx.restore();
    // bright leading edge
    ctx.save(); band(lead, lead + 26); ctx.fillStyle = '#2F6BFF'; ctx.fill(); ctx.restore();
    ctx.save(); band(lead - Wd - 14, lead - Wd); ctx.fillStyle = '#7FA6FF'; ctx.fill(); ctx.restore();
  }

  // paper: soft edge falloff + grain
  const g = ctx.createRadialGradient(cx, cy, H * .35, cx, cy, W * .7);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,30,10,.10)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = .07; ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(TEX.grain[Math.floor(t * 24) % 6], 0, 0, W, H); ctx.restore();
  if (t < .25) { ctx.fillStyle = `rgba(242,240,235,${1 - seg(t, 0, .25)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
