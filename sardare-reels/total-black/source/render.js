const { chromium } = require('playwright');
const fs=require('fs'), path=require('path');
const html=fs.readFileSync(process.env.SRC||'index.html','utf8').replace('__CAPS__',fs.readFileSync(process.env.CAPS||'caps.json','utf8'));
fs.writeFileSync('page.html',html);
const FPS=30, DUR=+process.env.DUR||47.5, W=+process.env.WORKERS||4;
const only = process.env.TIMES ? process.env.TIMES.split(',').map(Number) : null;
(async()=>{
  const browser=await chromium.launch({args:['--allow-file-access-from-files','--disable-web-security']});
  const frames = only || [...Array(Math.round(DUR*FPS)).keys()].map(i=>i/FPS);
  const outdir = only?'test':'frames'; fs.mkdirSync(outdir,{recursive:true});
  let idx=0;
  async function worker(){
    const pg=await browser.newPage({viewport:{width:1080,height:1920}});
    await pg.goto('file://'+path.resolve('page.html')); await pg.waitForFunction(()=>window.render,null,{timeout:60000}); await pg.evaluate(()=>document.fonts.ready);
    await pg.waitForTimeout(500);
    while(idx<frames.length){ const i=idx++; const t=frames[i];
      await pg.evaluate(t=>render(t),t);
      const name = only? `t_${t.toFixed(2)}.jpg` : `f_${String(i).padStart(5,'0')}.jpg`;
      await pg.screenshot({path:path.join(outdir,name),type:'jpeg',quality:93});
      if(!only && i%150===0) console.log('frame',i);
    }
  }
  await Promise.all([...Array(W)].map(worker));
  await browser.close();
})();
