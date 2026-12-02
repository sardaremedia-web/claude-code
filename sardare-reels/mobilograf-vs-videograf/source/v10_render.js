
const SC=[...document.querySelectorAll('.scene')];
const txt=(x,y,s,w,fill,t,anchor='middle',fam='Golos Text')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${fam}" font-weight="${w}" font-size="${s}" fill="${fill}">${t}</text>`;
function checkMark(x,y,col='#3E9B5C',r=24){ return `<g transform="translate(${x},${y})"><circle r="${r}" fill="${col}" stroke="#fffaf0" stroke-width="3"/><path d="M${-r*.45},0 L${-r*.1},${r*.35} L${r*.5},${-r*.35}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
const pk=(T,a,d=.32)=>eo(p(T,a,a+d));
function phoneArt(x,y,s,seed){ return `<g class="cut" transform="translate(${x},${y}) scale(${s}) ${jit(seed,.5)}">${P(rr(-110,-210,220,420,seed),'#1f1c18')}${P(rr(-96,-190,192,380,seed+1),'#CFE3EA')}<circle cx="0" cy="-200" r="5" fill="#555"/>${P(rr(-60,-120,120,170,seed+2),'#F6D7C8')}<path d="M-14,-60 L18,-40 L-14,-20Z" fill="#D9483B"/>${P(rr(-70,80,140,40,seed+3),'#D9483B')}${txt(0,108,26,800,'#fff','REELS')}</g>`; }
function camArt(x,y,s,seed,lensOff=0){ return `<g class="cut" transform="translate(${x},${y}) scale(${s}) ${jit(seed,.5)}">${P(rr(-150,-100,260,190,seed),'#26262b')}${P(rr(-120,-130,90,40,seed+1),'#3a3a40')}<circle cx="80" cy="-80" r="9" fill="#e23"/>
  <g transform="translate(${110+lensOff},0)">${P(rr(0,-70,120,140,seed+2),'#3a3a40')}<ellipse cx="120" cy="0" rx="22" ry="68" fill="#55555c" stroke="#fffaf0" stroke-width="3"/></g>
  <circle cx="-20" cy="0" r="58" fill="#1f1c18" stroke="#fffaf0" stroke-width="3"/><circle cx="-20" cy="0" r="30" fill="#2E6E73"/></g>`; }
function micArt(x,y,s,seed){ return `<g class="cut" transform="translate(${x},${y}) scale(${s}) ${jit(seed,.6)}">${P(rr(-26,-90,52,110,seed),'#2b2b30')}<path d="M0,20 L0,90 M-40,90 L40,90" stroke="#2b2b30" stroke-width="8"/>${P(rr(-36,-10,72,14,seed+1),'#9aa0aa')}</g>`; }
function card(x,y,w,h,seed,col='#fffdf7',rot=0){ return `<g class="cut" transform="translate(${x},${y}) rotate(${rot}) ${jit(seed,.5)}">${P(rr(-w/2,-h/2,w,h,seed),col)}`; }

function render(t){
  FR=Math.floor(t*12);
  for(const s of SC){ const a=+s.dataset.a,b=+s.dataset.b,on=t>=a&&t<b+0.4; s.style.display=on?'block':'none';
    if(on){ const k=a===0?1:eo(p(st(t),a,a+.4)); s.style.transform=`translateX(${((1-k)*1100).toFixed(0)}px) rotate(${((1-k)*3).toFixed(2)}deg)`; s.style.zIndex=Math.round(a*10); s.style.boxShadow=k<1?'-20px 0 40px rgba(0,0,0,.18)':'none'; } }
  const T=st(t);
  // S1 hook: journey phone -> camera
  if(t<7.5){
    header(1,t,.1); hl('h1',t,.5);
    let g=P(rr(60,10,960,600,10),'#E9E1D3');
    // avatar polaroid (left)
    const ka=pk(T,.3); if(ka>0) g+=`<g class="cut" transform="translate(250,${lerp(800,310,ka)}) rotate(-4) ${jit(11,.5)}">${P(rr(-150,-200,300,400,12),'#fffdf7')}<image href="mv/ava.jpg" x="-132" y="-182" width="264" height="300" preserveAspectRatio="xMidYMid slice"/>${txt(0,170,34,800,'#1f1c18','Сартай')}${P(rr(-50,-216,100,32,13,1),'rgba(232,178,58,.8)')}</g>`;
    // timeline right
    if(t>1.3){ const k=pk(T,1.3); g+=`<g transform="translate(560,${lerp(60,0,k)})" opacity="${k>0?1:0}">${phoneArt(0,300,.55,20)}${txt(0,460,40,800,'#D9483B','2023',"middle","Source Serif 4")}${txt(0,505,30,800,'#1f1c18','мобилограф')}</g>`; }
    if(t>3.0){ const kk=p(T,3.0,3.5), L=170; g+=`<path d="M640,300 L800,300" stroke="#1f1c18" stroke-width="7" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-kk)}" stroke-linecap="round"/>`; if(kk>=1) g+=`<path d="M800,300 l-24,-16 l0,32z" fill="#1f1c18"/>`; }
    if(t>3.5){ const k=pk(T,3.5); g+=`<g transform="translate(880,${lerp(60,0,k)})" opacity="${k>0?1:0}">${camArt(-10,300,.55,30)}${txt(0,460,40,800,'#2E6E73','2025',"middle","Source Serif 4")}${txt(0,505,30,800,'#1f1c18','видеограф')}</g>`; }
    $('st1').innerHTML=g;
    show('z1',t,4.7,1e9,{dy:30});
  }
  // S2 mobilographer
  if(t>=7.1&&t<13.5){
    header(2,t,7.2); hl('h2',t,7.5);
    let g=P(rr(60,10,960,600,100),'#E9E1D3');
    const k=pk(T,7.3,.4); g+=`<g transform="translate(0,${(1-k)*500})">${phoneArt(290,310,1.25,101)}</g>`;
    const items=[[9.2,'⚡ жылдам','#FFF0B8'],[9.9,'🤏 ықшам','#E7F1EF'],[10.8,'📲 сторис · рилс','#F9DCD6']];
    items.forEach(([a,w,c],i)=>{ if(t<a) return; const kk=pk(T,a); g+=`<g transform="translate(${740},${130+i*150+(1-kk)*40})" opacity="${kk>0?1:0}">${card(0,0,400,110,110+i,c,i%2?1.5:-1.5)}${txt(0,14,44,800,'#1f1c18',w)}</g></g>`; });
    $('st2').innerHTML=g;
    show('z2',t,11.8,1e9,{dy:30});
  }
  // S3 videographer
  if(t>=13.1&&t<20.5){
    header(3,t,13.2); hl('h3',t,13.5);
    let g=P(rr(60,10,960,600,200),'#E9E1D3');
    const k=pk(T,13.3,.4);
    // lens swap at 15.5
    let off=0; if(T>15.5&&T<16.3){ const u=p(T,15.5,16.3); off=Math.sin(u*Math.PI)*120; }
    g+=`<g transform="translate(0,${(1-k)*500})">${camArt(300,200,1.05,201,off)}</g>`;
    if(t>15.5){ const kk=pk(T,15.5); g+=`<g opacity="${kk>0?1:0}" transform="translate(0,${(1-kk)*30})">${card(300,385,380,64,210,'#FFF0B8',-1)}${txt(0,12,32,800,'#1f1c18','ауыстырмалы объектив')}</g></g>`; }
    if(t>17.0){ const kk=pk(T,17.0); g+=`<g opacity="${kk>0?1:0}" transform="translate(0,${(1-kk)*30})">${micArt(300,540,.75,220)}${txt(410,560,30,800,'#1f1c18','кәсіби дыбыс','start')}</g>`; }
    // dark hall comparison (right side)
    if(t>18.0){ const kk=pk(T,18.0); g+=`<g opacity="${kk>0?1:0}" transform="translate(0,${(1-kk)*40})">${txt(780,70,30,800,'#1f1c18','қараңғы зал')}`;
      // phone: noisy
      g+=card(700,230,170,250,230,'#1d2335',-2)+person(0,95,.5,{shirt:'#2E6E73'},231);
      for(let i=0;i<70;i++){ g+=`<rect x="${(-80+rnd(i,FR)*160).toFixed(0)}" y="${(-120+rnd(i+70,FR)*240).toFixed(0)}" width="4" height="4" fill="#fff" opacity=".5"/>`; }
      g+=`</g>`+txt(700,390,26,800,'#D9483B','телефон: шу');
      g+=card(880,230,170,250,240,'#1d2335',2)+person(0,95,.5,{shirt:'#2E6E73'},241)+`</g>`+txt(880,390,26,800,'#3E9B5C','камера: таза')+`</g>`; }
    $('st3').innerHTML=g;
    show('z3',t,18.9,1e9,{dy:30});
  }
  // S4 table
  if(t>=20.1&&t<28.0){
    header(4,t,20.2); hl('h4',t,20.5);
    let g=P(rr(60,10,960,600,300),'#E9E1D3');
    g+=`<line x1="540" y1="40" x2="540" y2="580" stroke="#1f1c18" stroke-width="4" stroke-dasharray="14 10"/>`;
    g+=phoneArt(300,120,.38,301)+txt(300,235,36,800,'#D9483B','мобилограф');
    g+=camArt(780,110,.4,302)+txt(780,235,36,800,'#2E6E73','видеограф');
    const L=[[20.74,'күнделікті контент'],[22.04,'бизнес-сторис']], R=[[24.0,'той'],[24.84,'жарнама'],[25.6,'клип']];
    L.forEach(([a,w],i)=>{ if(t<a) return; const kk=pk(T,a); g+=`<g opacity="${kk>0?1:0}" transform="translate(${(1-kk)*-40},0)">${card(300,320+i*110,400,86,310+i,'#fffdf7',i?1:-1)}${txt(0,13,36,800,'#1f1c18',w)}</g></g>`; });
    R.forEach(([a,w],i)=>{ if(t<a) return; const kk=pk(T,a); g+=`<g opacity="${kk>0?1:0}" transform="translate(${(1-kk)*40},0)">${card(780,310+i*95,360,76,320+i,'#FFF0B8',i%2?-1:1)}${txt(0,12,36,800,'#1f1c18',w)}</g></g>`; });
    $('st4').innerHTML=g;
  }
  // S5 CTA
  if(t>=27.6){
    header(5,t,27.7); hl('h5',t,30.2,.5);
    let g='';
    const ka=pk(T,27.8,.4); g+=`<g class="cut" transform="translate(540,${lerp(800,300,ka)}) rotate(-2) ${jit(401,.5)}">${P(rr(-200,-270,400,540,402),'#fffdf7')}<image href="mv/ava.jpg" x="-178" y="-248" width="356" height="420" preserveAspectRatio="xMidYMid slice"/>${txt(0,232,40,800,'#1f1c18','Сартай')}${P(rr(-60,-286,120,34,403,1),'rgba(232,178,58,.8)')}</g>`;
    $('st5').innerHTML=g;
    show('c5',t,30.0,1e9,{dy:40,s:.85});
    $('ph5').style.transform=(t>30.4&&t<32.2)?`rotate(${Math.sin(FR*2.1)*9}deg)`:'';
  }
  const c=CAPS.find(c=>t>=c.t&&t<c.e+0.04); const cap=$('cap');
  if(c){ cap.innerHTML=c.h?`<span>${c.w}</span>`:c.w; const x=p(st(t),c.t,c.t+.12); cap.style.opacity=1; cap.style.transform=`translateY(${(1-eo(x))*14}px)`; } else cap.style.opacity=0;
}
window.render=render;
</script>
</body></html>
