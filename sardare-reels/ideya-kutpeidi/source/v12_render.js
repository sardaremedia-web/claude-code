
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

// opening/loop frame of the night scene (identical at t=0 and at the end)
function nightBase(seed){ const night='#1d2335'; let g=P(rr(60,10,960,600,seed),night);
  for(let i=0;i<24;i++) g+=`<circle cx="${(90+rnd(i,1)*900).toFixed(0)}" cy="${(30+rnd(i,2)*200).toFixed(0)}" r="${(2+rnd(i,3)*3).toFixed(1)}" fill="#F6D06A" opacity=".85"/>`;
  g+=P(rc(930,90,46,seed+1),'#F6D06A')+`<circle cx="950" cy="80" r="40" fill="${night}"/>`; return g; }
function loopFrame(){ const fr=FR; FR=0; const g=nightBase(10)+clockArt(540,250,1.0,30,false); FR=fr; return g; }
function setStatic(n){ ['k','t'].forEach(p=>{const e=$(p+n); e.style.opacity=1; e.style.translate=''; e.style.transform='none'; e.style.filter='none';}); $('h'+n).style.backgroundSize='100% 100%'; }

function render(t){
  FR=Math.floor(t*12);
  for(const s of SC){ const a=+s.dataset.a,b=+s.dataset.b,on=t>=a&&t<b+0.4; s.style.display=on?'block':'none';
    if(on){ const k=a===0?1:eo(p(st(t),a,a+.4)); s.style.transform=`translateX(${((1-k)*1100).toFixed(0)}px) rotate(${((1-k)*3).toFixed(2)}deg)`; s.style.zIndex=Math.round(a*10); s.style.boxShadow=k<1?'-20px 0 40px rgba(0,0,0,.18)':'none'; } }
  const T=st(t);
  // ---- S1 hook (frame 0 == loop frame)
  if(t<9.6){
    setStatic(1);
    let g;
    if(t<0.9){ g=loopFrame(); }
    else {
      g=nightBase(10)+clockArt(540,250,1.0,30,t<2.4);
      if(t>2.44){ const ks=pk(T,2.44); g=nightBase(10)+`<g transform="translate(0,${(1-ks)*500})">${singer(210,590,1.0,20,{la:-20,ra:60})}</g>`+clockArt(540,250,.8,30,false); g+=tag(210,170,'Майкл Джексон','#D9483B',21); }
      if(t>4.59){ const k=pk(T,4.59); g+=`<g opacity="${k>0?1:0}" transform="translate(0,${(1-k)*40})">${bed(840,330,40,t>5.51)}${bed(840,470,41,t>5.7)}</g>`; }
      if(t>7.41){ g+=`<g opacity="${pk(T,7.41)>0?1:0}">${bulb(390,250,.62,50)}</g>`+txt(470,200,60,800,'#F6D06A','♪')+txt(330,330,46,800,'#F6D06A','♫'); }
    }
    $('st1').innerHTML=g;
    show('z1',t,6.26,1e9,{dy:30,s:1.3});
  }
  // ---- S2 studio + quote + Billie Jean
  if(t>=9.19&&t<21.73){
    header(2,t,9.25); hl('h2',t,15.5,.5);
    let g=nightBase(100);
    if(t<18.44){
      g+=P(rr(300,60,480,330,50),'#2b2f40')+micArt(540,330,1.1,51)+`<circle cx="720" cy="100" r="16" fill="${FR%12<6?'#ff3b30':'#7a2020'}"/>`+txt(690,112,30,800,'#fff','REC','end');
      g+=singer(170,600,.9,52,{la:-70,ra:20})+person(900,600,.78,{shirt:'#2E6E73'},53)+person(990,600,.7,{shirt:'#E8B23A'},54);
      if(t>11.48){ const k=pk(T,11.48,.35); g+=`<g opacity="${k>0?1:0}" transform="translate(0,${(1-k)*30})"><g class="cut" transform="translate(540,480) ${jit(60,.5)}">${P('M-320,-70 L320,-70 L320,60 L-40,60 L-90,110 L-80,60 L-320,60 Z','#fffdf7')}${txt(0,-18,30,800,'#1f1c18','«Қазір жазбасам — ертең ол')}${txt(0,26,30,800,'#D9483B','басқа біреудікі болады»')}</g></g>`; }
    } else {
      const k=pk(T,18.44,.4); g+=`<g transform="translate(0,${(1-k)*500})">${vinyl(540,300,230,120,'BILLIE JEAN')}</g>`;
    }
    $('st2').innerHTML=g;
    show('z2',t,19.48,1e9,{dy:30});
  }
  // ---- S3 formula
  if(t>=21.33&&t<31.25){
    header(3,t,21.4); hl('h3',t,29.44,.5);
    let g=P(rr(60,10,960,600,200),'#E9E1D3');
    const cardAt=(x,y,a,label,art,bad,seed)=>{ if(t<a) return ''; const k=pk(T,a); let s=`<g opacity="${k>0?1:0}" transform="translate(${x},${y+(1-k)*40})"><g class="cut" transform="${jit(seed,.5)}">${P(rr(-140,-150,280,300,seed),'#fffdf7')}</g>${art}${txt(0,115,34,800,'#1f1c18',label)}`; if(bad!==null && t>a+0.5) s+=bad?crossMark(110,-120):checkMark(110,-120); return s+'</g>'; };
    const alarm=`<g transform="scale(.42)">${P(rc(0,-60,110,210,3),'#D9483B')}${P(rc(0,-60,90,211,2),'#fffdf7')}<line x1="0" y1="-60" x2="0" y2="-120" stroke="#1f1c18" stroke-width="10"/><line x1="0" y1="-60" x2="45" y2="-60" stroke="#1f1c18" stroke-width="10"/></g>`;
    const book=`<g class="cut">${P(poly([[-80,-90],[0,-70],[0,40],[-80,20]],212),'#2E6E73')}${P(poly([[80,-90],[0,-70],[0,40],[80,20]],213),'#3b8a90')}</g>`;
    const bolt=`<g class="cut">${P(poly([[20,-110],[-50,10],[-5,10],[-25,90],[55,-30],[10,-30]],214),'#E8B23A')}</g>`;
    g+=cardAt(220,250,22.74,'ерте тұру',alarm,true,220);
    g+=cardAt(540,250,23.44,'кітап оқу',book,true,230);
    g+=cardAt(860,250,27.93,'тез іске асыру',bolt,false,240);
    if(t>29.44) g+=tag(860,520,'ЖЫЛДАМДЫҚ','#3E9B5C',250);
    $('st3').innerHTML=g;
  }
  // ---- S4 relatable: later -> someone else did it
  if(t>=30.85&&t<38.7){
    header(4,t,30.9); hl('h4',t,33.43,.5);
    let g=P(rr(60,10,960,600,300),'#E9E1D3');
    g+=person(230,600,1.0,{shirt:'#2E6E73'},301)+tag(230,560,'сен','#1f1c18',302);
    let bx=230, by=190, show2=t>32.3;
    if(T>36.81){ const u=eo(p(T,36.81,37.8)); bx=lerp(230,830,u); by=190-Math.sin(u*Math.PI)*90; }
    if(show2) g+=bulb(bx,by,.7,303);
    if(t>33.43&&t<36.81){ const k=pk(T,33.43); g+=`<g opacity="${k>0?1:0}"><g class="cut" transform="translate(470,150) ${jit(304,.5)}">${P('M-150,-50 L150,-50 L150,40 L-80,40 L-120,90 L-110,40 L-150,40 Z','#fffdf7')}${txt(0,6,32,800,'#1f1c18','кейін жасаймын…')}</g></g>`; }
    if(t>34.81){ const k=pk(T,34.81); const flips=Math.min(4,Math.floor((T-34.81)*6)); g+=`<g opacity="${k>0?1:0}" transform="translate(540,${lerp(420,400,k)})"><g class="cut">${P(rr(-90,-90,180,180,310+flips),'#fffdf7')}${P(rr(-90,-90,180,50,320),'#D9483B')}</g>${txt(0,-52,26,800,'#fff','КҮНТІЗБЕ')}${txt(0,40,60,800,'#1f1c18','+1 ай',"middle","Source Serif 4")}</g>`; }
    if(t>36.81){ const k=pk(T,36.81); g+=`<g opacity="${k>0?1:0}">${person(830,600,1.0,{shirt:'#8a5a8a',la:-60},330)}${tag(830,560,'басқа біреу','#8a5a8a',331)}</g>`; if(t>37.6) g+=checkMark(900,250,'#3E9B5C',30); }
    $('st4').innerHTML=g;
    show('z4',t,36.81,1e9,{dy:30});
  }
  // ---- S5 two hands
  if(t>=38.3&&t<45.62){
    header(5,t,38.35); hl('h5',t,39.95,.5);
    let g=P(rr(60,10,960,600,400),'#E9E1D3');
    g+=bulb(540,230,.95,401);
    const hand=(x,dir,seed,col,lab,a)=>{ if(t<a) return ''; const k=pk(T,a,.4); return `<g transform="translate(${x+dir*(1-k)*300},430) scale(${dir},1)"><g class="cut">${P(rr(-260,-40,200,80,seed),col)}${P(rr(-70,-50,90,100,seed+1),'#E0AC86')}${P(rr(10,-50,40,24,seed+2),'#E0AC86')}</g></g>`+(k>0.9?txt(x+dir*-120,540,34,800,'#1f1c18',lab):''); };
    g+=hand(380,1,410,'#2E6E73','сенің қолың',42.44)+hand(700,-1,420,'#8a5a8a','басқаның қолы',43.75);
    $('st5').innerHTML=g;
    show('z5',t,42.44,1e9,{dy:30});
  }
  // ---- S6 CTA
  if(t>=45.22&&t<51.02){
    header(6,t,45.27); hl('h6',t,48.9,.4);
    let g=P(rr(60,10,960,600,500),'#E9E1D3')+bulb(540,260,1.1,501);
    if(t>48.9) g+=stampSVG(540,480,'ҚАЗІР!','#D9483B',-6,p(T,48.9,49.15));
    $('st6').innerHTML=g;
    show('c6',t,45.35,1e9,{dy:40,s:.85});
    $('sub6').style.transform=(t>46.6&&t<46.9)?'scale(.9)':''; $('sub6').style.background=t>46.9?'#3E9B5C':'#0E3473'; $('sub6').textContent=t>46.9?'✓ Жазылдыңыз':'Жазылу';
  }
  // ---- S7 loop back to opening frame
  if(t>=50.62){
    setStatic(7);
    $('st7').innerHTML=loopFrame();
  }
  const c=CAPS.find(c=>t>=c.t&&t<c.e+0.04); const cap=$('cap');
  if(c){ cap.innerHTML=c.h?`<span>${c.w}</span>`:c.w; const x=p(st(t),c.t,c.t+.12); cap.style.opacity=1; cap.style.transform=`translateY(${(1-eo(x))*14}px)`; } else cap.style.opacity=0;
}
window.render=render;
</script>
</body></html>
