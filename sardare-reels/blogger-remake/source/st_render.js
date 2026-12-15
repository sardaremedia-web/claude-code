const { chromium } = require('playwright');
const fs=require('fs'), path=require('path');
const html=fs.readFileSync(process.env.SRC,'utf8').replace('__CAPS__',fs.readFileSync(process.env.CAPS,'utf8'));
fs.writeFileSync('st_page.html',html);
const FPS=+process.env.FPS||25, DUR=+process.env.DUR, W=+process.env.WORKERS||4, VW=+process.env.VW||1920, VH=+process.env.VH||1080;
const only = process.env.TIMES ? process.env.TIMES.split(',').map(Number) : null;
const OUT=process.env.OUT||'st_frames';
(async()=>{
  const browser=await chromium.launch({args:['--allow-file-access-from-files','--disable-web-security']});
  const N=Math.round(DUR*FPS);
  const frames = only || [...Array(N).keys()].map(i=>i/FPS);
  const outdir = only?'st_test':OUT; fs.mkdirSync(outdir,{recursive:true});
  let idx=+process.env.START||0;
  async function worker(){
    const pg=await browser.newPage({viewport:{width:VW,height:VH}});
    await pg.goto('file://'+path.resolve('st_page.html')); await pg.waitForFunction(()=>window.render,null,{timeout:60000}); await pg.evaluate(()=>document.fonts.ready);
    await pg.waitForTimeout(500);
    while(idx<frames.length){ const i=idx++; const t=frames[i];
      const name = only? `t_${t.toFixed(2)}.jpg` : `f_${String(i).padStart(5,'0')}.jpg`;
      if(!only && fs.existsSync(path.join(outdir,name))) continue;
      await pg.evaluate(t=>render(t),t);
      await pg.screenshot({path:path.join(outdir,name),type:'jpeg',quality:92});
      if(!only && i%500===0) console.log('frame',i,'/',N);
    }
  }
  await Promise.all([...Array(W)].map(worker));
  await browser.close();
})();
