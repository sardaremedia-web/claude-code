const {chromium}=require('playwright');
(async()=>{
 const [,,html,layer,outdir,fps,t0,t1,list]=process.argv;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+html+'#'+layer);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 let idx = list ? list.split(',').map(Number).map(t=>Math.round(t*fps)) : [];
 if(!list){for(let i=Math.round(t0*fps);i<Math.round(t1*fps);i++) idx.push(i)}
 for(const i of idx){await p.evaluate(t=>render(t),i/fps);
   await p.screenshot({path:`${outdir}/${String(i).padStart(5,'0')}.png`,omitBackground:true});}
 await b.close();})();
