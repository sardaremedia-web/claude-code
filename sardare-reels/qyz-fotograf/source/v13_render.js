
const SC=[...document.querySelectorAll('.scene')];
const txt=(x,y,s,w,fill,t,anchor='middle',fam='Golos Text')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${fam}" font-weight="${w}" font-size="${s}" fill="${fill}">${t}</text>`;
const pk=(T,a,d=.32)=>eo(p(T,a,a+d));
function checkMark(x,y,col='#3E9B5C',r=24){ return `<g transform="translate(${x},${y})"><circle r="${r}" fill="${col}" stroke="#fffaf0" stroke-width="3"/><path d="M${-r*.45},0 L${-r*.1},${r*.35} L${r*.5},${-r*.35}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
function crossMark(x,y,col='#D9483B',r=24){ return `<g transform="translate(${x},${y})"><circle r="${r}" fill="${col}" stroke="#fffaf0" stroke-width="3"/><path d="M${-r*.38},${-r*.38} L${r*.38},${r*.38} M${r*.38},${-r*.38} L${-r*.38},${r*.38}" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`; }
function bulb(x,y,s,seed,glow=1){ let g=`<g transform="translate(${x},${y}) scale(${s})">`; if(glow>0) for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; g+=`<line x1="${Math.cos(a)*70}" y1="${Math.sin(a)*70-10}" x2="${Math.cos(a)*(92+((FR+i)%3)*6)}" y2="${Math.sin(a)*(92+((FR+i)%3)*6)-10}" stroke="#E8B23A" stroke-width="8" stroke-linecap="round" opacity="${glow}"/>`; }
  return g+`<g class="cut" transform="${jit(seed,.6)}">${P(rc(0,-10,55,seed),'#FFE07A')}${P(rr(-26,40,52,40,seed+1),'#9aa0aa')}<path d="M-14,-10 q14,-24 28,0" stroke="#c48a12" stroke-width="5" fill="none"/></g></g>`; }
function clockArt(x,y,s,seed,ring){ const sh=ring?Math.sin(FR*2.3)*6:0; return `<g transform="translate(${x+sh},${y}) scale(${s})"><g class="cut" transform="${jit(seed,.5)}">${P(rc(0,0,110,seed,3),'#D9483B')}${P(rc(0,0,90,seed+1,2),'#fffdf7')}<line x1="0" y1="0" x2="0" y2="-62" stroke="#1f1c18" stroke-width="9" stroke-linecap="round"/><line x1="0" y1="0" x2="48" y2="0" stroke="#1f1c18" stroke-width="9" stroke-linecap="round"/>${P(rc(-80,-95,30,seed+2),'#D9483B')}${P(rc(80,-95,30,seed+3),'#D9483B')}</g>${txt(0,170,48,800,'#F6D06A','03:00',"middle","Source Serif 4")}</g>`; }
function bed(x,y,seed,awake){ return `<g class="cut" transform="translate(${x},${y}) ${jit(seed,.5)}">${P(rr(-110,-30,220,60,seed),'#2E6E73')}${P(rr(-110,-80,30,110,seed+1),'#55534f')}${P(rc(-60,-48,24,seed+2),'#E0AC86')}${awake?txt(-10,-90,40,800,'#D9483B','!'):txt(-10,-90,30,800,'#8a8378','z z')}</g>`; }
function micArt(x,y,s,seed){ return `<g class="cut" transform="translate(${x},${y}) scale(${s}) ${jit(seed,.6)}">${P(rr(-36,-120,72,140,seed),'#2b2b30')}<path d="M0,20 L0,140 M-60,140 L60,140" stroke="#2b2b30" stroke-width="10"/>${P(rr(-48,-20,96,16,seed+1),'#9aa0aa')}</g>`; }
function singer(x,y,s,seed,o={}){ // generic paper silhouette with fedora
  return `<g>${person(x,y,s,Object.assign({shirt:'#1d1d1f',pants:'#1d1d1f',hair:'#1d1d1f',skin:'#c9956f'},o),seed)}<g class="cut" transform="translate(${x},${y-338*s}) scale(${s})">${P(rr(-56,-6,112,14,seed+50),'#1d1d1f')}${P(rr(-34,-40,68,36,seed+51),'#1d1d1f')}</g></g>`; }
function vinyl(x,y,r,seed,label){ const a=(FR*12)%360; return `<g transform="translate(${x},${y}) rotate(${a})"><circle r="${r}" fill="#1f1c18" stroke="#fffaf0" stroke-width="4"/>${[0.85,0.7,0.55].map(k=>`<circle r="${r*k}" fill="none" stroke="#3a3a40" stroke-width="3"/>`).join('')}<circle r="${r*.36}" fill="#D9483B"/><circle r="8" fill="#fffaf0"/></g>${txt(x,y+8,Math.round(r*.13),800,'#fff',label)}`; }

function stampSVG(x,y,text,col,rot,k){ const s=lerp(1.8,1,eo(k)); const w=text.length*30+70; return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity="${k>0?1:0}"><rect x="${-w/2}" y="-42" width="${w}" height="84" rx="10" fill="rgba(255,255,255,.55)" stroke="${col}" stroke-width="8"/>${txt(0,16,50,800,col,text)}</g>`; }

const NCLIP={room:90,screen:69,hall:168,red:111,train:39,pose:192};
const VIMGS=[...document.querySelectorAll('#vbox img')]; let lastV=null;
function vidShow(clip,lt,opt={}){ const v=$('vid'); v.style.display='block';
  const n=NCLIP[clip], sp=opt.speed||1; let i=Math.floor(Math.max(0,lt)*30*sp); const per=2*n-2; i=i%per; if(i>=n) i=per-i; i=Math.max(1,Math.min(n,i+1));
  const key=clip+':'+i; if(lastV!==key){ VIMGS.forEach(im=>im.style.display='none'); const im=VIMGS.find(x=>x.dataset.c===clip&&+x.dataset.i===i); if(im) im.style.display='block'; lastV=key; }
  const left=opt.left??110, k=opt.k??1; v.style.left=left+'px'; v.style.top=(568+(1-k)*400)+'px'; v.style.opacity=k>0?1:0;
  const j=(Math.sin(Math.floor(lt*12)*1.7)*0.5).toFixed(2); v.style.transform=`rotate(${(opt.rot??-2)+(+j)}deg)`; }
function vidHide(){ $('vid').style.display='none'; }
// annotation strip (right side)
function note(y,text,a,T,seed,ok=true,col='#fffdf7'){ if(T<a) return ''; const k=pk(T,a); const fs=text.length>20?26:32; const w=Math.min(440,Math.round(text.length*fs*0.58+70));
  return `<g opacity="${k>0?1:0}" transform="translate(${540+(1-k)*60},${y})"><g class="cut" transform="${jit(seed,.5)}">${P(rr(0,-38,w,76,seed),col)}</g>${txt(22,10,fs,800,'#1f1c18',text,'start')}${(ok&&T>a+0.35)?checkMark(w-6,-34,'#3E9B5C',20):''}</g>`; }
function arrowTo(x1,y1,x2,y2,col='#1f1c18'){ const a=Math.atan2(y2-y1,x2-x1),h=18; return `<path d="M${x1},${y1} Q${(x1+x2)/2},${Math.min(y1,y2)-60} ${x2},${y2}" stroke="${col}" stroke-width="5" fill="none" stroke-dasharray="12 9" stroke-linecap="round"/><path d="M${x2},${y2} l${-h*Math.cos(a-.5)},${-h*Math.sin(a-.5)} l${h*Math.cos(a-.5)-h*Math.cos(a+.5)},${h*Math.sin(a-.5)-h*Math.sin(a+.5)}z" fill="${col}"/>`; }
function iconCard(x,y,a,T,label,icon,seed,col){ if(T<a) return ''; const k=pk(T,a); return `<g opacity="${k>0?1:0}" transform="translate(${x},${y+(1-k)*40})"><g class="cut" transform="${jit(seed,.5)}">${P(rr(-130,-95,260,190,seed),col)}</g>${icon}${txt(0,70,34,800,'#1f1c18',label)}</g>`; }

function render(t){
  FR=Math.floor(t*12);
  for(const s of SC){ const a=+s.dataset.a,b=+s.dataset.b,on=t>=a&&t<b+0.4; s.style.display=on?'block':'none';
    if(on){ const k=a===0?1:eo(p(st(t),a,a+.4)); s.style.transform=`translateX(${((1-k)*1100).toFixed(0)}px) rotate(${((1-k)*3).toFixed(2)}deg)`; s.style.zIndex=Math.round(a*10); s.style.boxShadow=k<1?'-20px 0 40px rgba(0,0,0,.18)':'none'; } }
  const T=st(t); let vidOn=false;
  const enter=(a)=>eo(p(T,a,a+.4));
  // ---- S1 hook: who is the bride's most trusted person
  if(t<10.53){
    header(1,t,.1); hl('h1',t,1.7);
    let g=P(rr(60,10,960,600,10),'#E9E1D3');
    const heart=`<path d="M0,-10 C-20,-45 -60,-20 -40,10 L0,40 L40,10 C60,-20 20,-45 0,-10Z" fill="#D9483B" transform="translate(0,-25)"/>`;
    const friends=`<g transform="translate(0,-20)"><circle cx="-22" cy="-18" r="16" fill="#E0AC86"/><circle cx="22" cy="-18" r="16" fill="#E0AC86"/>${P(rr(-44,0,40,40,21),'#8a5a8a')}${P(rr(4,0,40,40,22),'#E8B23A')}</g>`;
    const cam=`<g transform="translate(0,-20)">${P(rr(-46,-28,92,60,23),'#26262b')}<circle cx="0" cy="2" r="18" fill="#55555c" stroke="#fffaf0" stroke-width="3"/></g>`;
    const up=t>5.7? eo(p(T,5.7,6.1)):0;
    g+=`<g transform="translate(-10,0) scale(.82)">`+iconCard(300,120,3.12,T,'анасы',heart,30,'#fffdf7')+iconCard(300,345,4.04,T,'құрбысы',friends,31,'#fffdf7')+iconCard(300,570,5.71,T,'фотографы',cam,32,'#FFF0B8')+`</g>`;
    if(t>5.71) g+=`<g transform="translate(236,467)"><ellipse rx="140" ry="100" fill="none" stroke="#3E9B5C" stroke-width="7" stroke-dasharray="800" stroke-dashoffset="${800*(1-p(T,5.8,6.3))}" transform="rotate(-6)"/></g>`;
    if(t>5.9) g+=arrowTo(400,470,560,330,'#3E9B5C');
    $('st1').innerHTML=g;
    vidOn=true; vidShow('red',t,{left:600,k:1,rot:2,speed:.8});
  }
  // ---- S2 freedom (room)
  if(t>=10.13&&t<19.6){
    header(2,t,10.2); hl('h2',t,10.97);
    let g=P(rr(60,10,960,600,100),'#E9E1D3');
    g+=note(110,'жабық бөлме, тек біз',12.04,T,101,false,'#fffdf7');
    g+=note(250,'қалыңдық қысылмайды',14.36,T,102);
    g+=note(390,'ең жақын сәттер',16.53,T,103);
    if(t>17.33) g+=stampSVG(780,540,'ЕРКІН','#3E9B5C',-6,p(T,17.33,17.6));
    $('st2').innerHTML=g;
    if(t>=10.13&&t<19.2){ vidOn=true; vidShow('room',t-10.13,{k:enter(10.13),speed:.7}); }
  }
  // ---- S3 detail (train + hall)
  if(t>=19.2&&t<27.14){
    header(3,t,19.25); hl('h3',t,20.19);
    let g=P(rr(60,10,960,600,200),'#E9E1D3');
    g+=`<g transform="translate(700,120)"><circle r="56" fill="none" stroke="#1f1c18" stroke-width="10"/><line x1="40" y1="40" x2="90" y2="90" stroke="#1f1c18" stroke-width="14" stroke-linecap="round"/></g>`;
    g+=note(270,'көйлектің етегі',21.48,T,201);
    g+=note(390,'шаштағы бір тал',22.4,T,202);
    g+=note(510,'мінсіз кадр',25.45,T,203,true,'#FFF0B8');
    $('st3').innerHTML=g;
    if(t>=19.2&&t<26.74){ vidOn=true; const clip=(t>=21.48&&t<22.9)?'train':'hall'; const base=clip==='train'?21.48:19.2; vidShow(clip,t-base,{k:enter(19.2)}); }
  }
  // ---- S4 connection (pose)
  if(t>=26.74&&t<35.22){
    header(4,t,26.8); hl('h4',t,27.7);
    let g=P(rr(60,10,960,600,300),'#E9E1D3');
    g+=note(110,'қалай тұру керек',28.72,T,301);
    g+=note(240,'қалай қарау керек',29.94,T,302);
    g+=note(370,'өзі көрсетеді',31.31,T,303,false,'#E7F1EF');
    if(t>33.45){ const k=pk(T,33.45); g+=`<g opacity="${k>0?1:0}" transform="translate(780,520) scale(${.8+.2*k})">${P(rc(0,0,58,310),'#FFE07A')}<circle cx="-20" cy="-12" r="7" fill="#1f1c18"/><circle cx="20" cy="-12" r="7" fill="#1f1c18"/><path d="M-28,14 Q0,44 28,14" stroke="#1f1c18" stroke-width="7" fill="none" stroke-linecap="round"/></g>`+txt(900,530,34,800,'#1f1c18','шынайы','start'); }
    $('st4').innerHTML=g;
    if(t>=26.74&&t<34.82){ vidOn=true; vidShow('pose',t-26.74,{k:enter(26.74)}); }
  }
  // ---- S5 bonus (screen)
  if(t>=34.82&&t<41.08){
    header(5,t,34.9); hl('h5',t,35.27);
    let g=P(rr(60,10,960,600,400),'#E9E1D3');
    g+=note(150,'кадрды сол сәтте көрсетеді',37.03,T,401);
    g+=note(300,'қалыңдық өзіне сенімді',39.54,T,402,true,'#FFF0B8');
    if(t>39.54) g+=`<g transform="translate(780,470)">${P(rc(0,0,62,410),'#D9483B')}<path d="M0,22 C-30,-2 -34,-26 -16,-32 C-6,-35 0,-28 0,-22 C0,-28 6,-35 16,-32 C34,-26 30,-2 0,22Z" fill="#fff"/></g>`;
    $('st5').innerHTML=g;
    if(t>=34.82&&t<40.68){ vidOn=true; vidShow('screen',t-34.82,{k:enter(34.82),speed:.8}); }
  }
  // ---- S6 result + CTA
  if(t>=40.68){
    header(6,t,40.75); hl('h6',t,42.63);
    let g=P(rr(60,10,960,600,500),'#E9E1D3');
    g+=note(120,'өзіңізді ең әдемі сезінген күн',41.67,T,501,false,'#FFF0B8');
    if(t>44.8){ const k=pk(T,44.8); g+=`<g opacity="${k>0?1:0}" transform="translate(0,${(1-k)*30})">${txt(545,270,36,800,'#1f1c18','Тойыңызға','start',"Source Serif 4")}${txt(545,320,34,800,'#D9483B','қыз фотограф керек пе?','start',"Source Serif 4")}</g>`; }
    if(t>46.98){ const k=pk(T,46.98); g+=`<g opacity="${k>0?1:0}" transform="translate(${545},${470+(1-k)*30})"><g class="cut">${P(rr(0,-60,430,120,510),'#fffdf7')}</g>${txt(30,-8,40,800,'#1f1c18','@sardare_media','start')}${txt(30,36,26,700,'#5b544b','Директке жазыңыз →','start')}</g>`; }
    $('st6').innerHTML=g;
    vidOn=true; vidShow('red',t-40.68,{k:enter(40.68),speed:.8});
  }
  if(!vidOn) vidHide();
  const c=CAPS.find(c=>t>=c.t&&t<c.e+0.04); const cap=$('cap');
  if(c){ cap.innerHTML=c.h?`<span>${c.w}</span>`:c.w; const x=p(st(t),c.t,c.t+.12); cap.style.opacity=1; cap.style.transform=`translateY(${(1-eo(x))*14}px)`; } else cap.style.opacity=0;
}
window.render=render;
</script>
</body></html>
