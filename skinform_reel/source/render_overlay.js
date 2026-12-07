const {chromium}=require('playwright');
(async()=>{
 const [,,html,outdir,fps,dur,list]=process.argv;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 const times = list ? list.split(',').map(Number) : [...Array(Math.round(dur*fps)).keys()].map(i=>i/fps);
 for(let i=0;i<times.length;i++){await p.evaluate(t=>render(t),times[i]);
   await p.screenshot({path:`${outdir}/${list?'t_'+times[i]:String(i).padStart(5,'0')}.png`,omitBackground:true});}
 await b.close();})();
