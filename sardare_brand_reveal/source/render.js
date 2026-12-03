// usage: node render.js out_dir [t1,t2,...]   (no times => all frames at 30fps)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = process.argv[2]; const times = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
fs.mkdirSync(out, { recursive: true });
const d = fs.readFileSync(path.join(__dirname, 'mark.d'), 'utf8').trim();
const SC = process.env.SCENE || 'scene.js', VW = +(process.env.VW || 1080), VH = +(process.env.VH || 1920), DURS = +(process.env.DUR || 11);
const js = (process.env.LIB ? fs.readFileSync(path.join(__dirname, process.env.LIB), 'utf8') + '\n' : '') + fs.readFileSync(path.join(__dirname, SC), 'utf8');
const html = `<!doctype html><html><body style="margin:0;background:#000">
<canvas id=c width=${VW} height=${VH}></canvas>
<div style="font-family:'Inter Display';font-weight:800;position:absolute;opacity:0">Aa Әә<b style="font-weight:500">x</b><i style="font-family:Inter;font-weight:600">x</i></div>
<script>const MARK_D=${JSON.stringify(d)};\n${js}\n</script></body></html>`;
fs.writeFileSync(path.join(__dirname, SC + '.html'), html);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: VW, height: VH } });
  p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => console.log('console', m.text()));
  await p.goto('file://' + path.join(__dirname, SC + '.html'));
  await p.evaluate(async () => {
    for (const f of ['800 40px "Inter Display"', '500 40px "Inter Display"', '600 40px "Inter Display"', '700 40px "Inter Display"', '400 40px "Inter Display"', '400 16px "JetBrains Mono"']) await document.fonts.load(f);
    initTextures(); window.ctx = document.getElementById('c').getContext('2d');
  });
  const list = times || Array.from({ length: Math.round(DURS * 30) }, (_, i) => i / 30);
  for (let i = 0; i < list.length; i++) {
    const data = await p.evaluate(t => { draw(ctx, t); return ctx.canvas.toDataURL('image/jpeg', 0.95); }, list[i]);
    fs.writeFileSync(path.join(out, (times ? 't' + list[i].toFixed(2) : String(i).padStart(4, '0')) + '.jpg'), Buffer.from(data.split(',')[1], 'base64'));
  }
  await b.close();
})();
