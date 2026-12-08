const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const jobs=JSON.parse(process.argv[2]);
for(const j of jobs){await p.goto('file://'+process.cwd()+'/cover3.html?'+new URLSearchParams(j.q));await p.waitForFunction(()=>document.title==='ready');await p.waitForTimeout(300);
 await p.screenshot({path:j.out,type:'jpeg',quality:95});}
await b.close()})();
