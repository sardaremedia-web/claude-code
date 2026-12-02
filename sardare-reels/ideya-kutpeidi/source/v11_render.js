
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

function render(t){
  FR=Math.floor(t*12);
  for(const s of SC){ const a=+s.dataset.a,b=+s.dataset.b,on=t>=a&&t<b+0.4; s.style.display=on?'block':'none';
    if(on){ const k=a===0?1:eo(p(st(t),a,a+.4)); s.style.transform=`translateX(${((1-k)*1100).toFixed(0)}px) rotate(${((1-k)*3).toFixed(2)}deg)`; s.style.zIndex=Math.round(a*10); s.style.boxShadow=k<1?'-20px 0 40px rgba(0,0,0,.18)':'none'; } }
  const T=st(t);
  // ---- S1 story: 3am, team wakes, studio
  if(t<14.1){
    header(1,t,.1); hl('h1',t,5.3);
    const night='#1d2335';
    let g=P(rr(60,10,960,600,10),night);
    for(let i=0;i<24;i++) g+=`<circle cx="${(90+rnd(i,1)*900).toFixed(0)}" cy="${(30+rnd(i,2)*200).toFixed(0)}" r="${(2+rnd(i,3)*3).toFixed(1)}" fill="#F6D06A" opacity="${((FR+i)%4?0.9:0.3)}"/>`;
    g+=P(rc(930,90,46,11),'#F6D06A')+`<circle cx="950" cy="80" r="40" fill="${night}"/>`;
    if(t<9.7){
      // singer + name tag
      const ks=pk(T,.3); g+=`<g transform="translate(0,${(1-ks)*500})">${singer(230,590,1.0,20,{la:-20,ra:60})}</g>`;
      if(t>0.5) g+=tag(230,180,'Майкл Джексон','#D9483B',21);
      if(t>5.2){ g+=`<g opacity="${pk(T,5.2)>0?1:0}">${clockArt(540,250,.8,30,t<6.5)}</g>`; }
      if(t>6.2){ const k=pk(T,6.2); g+=`<g opacity="${k>0?1:0}" transform="translate(0,${(1-k)*40})">${bed(830,330,40,t>6.8)}${bed(830,470,41,t>7.0)}</g>`; }
      if(t>7.9){ const k=pk(T,7.9); g+=`<g transform="translate(${lerp(-200,0,k)},0)">${tag(830,560,'→ студияға!','#E8B23A',45)}</g>`; }
    } else {
      // studio: mic + REC + waveform
      g+=P(rr(300,60,480,330,50),'#2b2f40');
      g+=micArt(540,330,1.1,51)+`<circle cx="720" cy="100" r="16" fill="${FR%12<6?'#ff3b30':'#7a2020'}"/>`+txt(690,112,30,800,'#fff','REC','end');
      g+=singer(200,600,.9,52,{la:-70,ra:20})+person(880,600,.78,{shirt:'#2E6E73'},53)+person(990,600,.72,{shirt:'#E8B23A'},54);
      if(t>12.5){ let d=''; const now=p(T,12.5,13.5); for(let i=0;i<=60;i++){ const u=i/60; if(u>now)break; const x=330+u*420, y=470+Math.sin(u*40)*30*Math.sin(u*9+1); d+=(i?'L':'M')+x.toFixed(0)+','+y.toFixed(0);} g+=`<path d="${d}" stroke="#F6D06A" stroke-width="6" fill="none"/>`; }
    }
    $('st1').innerHTML=g;
    show('z1',t,7.9,1e9,{dy:30});
  }
  // ---- S2 idea flies to other person, then Billie Jean
  if(t>=13.7&&t<25.1){
    header(2,t,13.8); hl('h2',t,14.1);
    let g=P(rr(60,10,960,600,100),'#E9E1D3');
    if(t<21.4){
      g+=singer(240,600,1.0,101,{la:-10,ra:-10});
      g+=person(840,600,1.0,{shirt:'#2E6E73'},102);
      if(t>17.2){ // bulb above singer, then flies at 18.7
        let bx=240, by=190;
        if(T>18.7){ const u=eo(p(T,18.7,20.2)); bx=lerp(240,840,u); by=190-Math.sin(u*Math.PI)*90; }
        const k=pk(T,17.2); g+=`<g opacity="${k>0?1:0}">${bulb(bx,by,.8*(0.6+0.4*k),110)}</g>`;
        if(T>18.7) g+=`<path d="M300,150 Q540,${40} 780,150" stroke="#1f1c18" stroke-width="5" fill="none" stroke-dasharray="14 12" stroke-dashoffset="${-FR*4}"/>`;
        if(T>20.2) g+=tag(840,90,'енді оныкі','#2E6E73',111);
      }
    } else {
      const k=pk(T,21.5,.4);
      g+=`<g transform="translate(0,${(1-k)*500})">${vinyl(540,310,230,120,'BILLIE JEAN')}</g>`;
      if(t>23.0) g+=tag(540,575,'сол түні жазылған ән','#D9483B',121);
    }
    $('st2').innerHTML=g;
    show('z2',t,19.8,1e9,{dy:30});
  }
  // ---- S3 formula
  if(t>=24.7&&t<38.8){
    header(3,t,24.8); hl('h3',t,37.3,.5);
    let g=P(rr(60,10,960,600,200),'#E9E1D3');
    const cardAt=(x,y,a,label,art,bad,seed)=>{ if(t<a) return ''; const k=pk(T,a); let s=`<g opacity="${k>0?1:0}" transform="translate(${x},${y+(1-k)*40})"><g class="cut" transform="${jit(seed,.5)}">${P(rr(-140,-150,280,300,seed),'#fffdf7')}</g>${art}${txt(0,115,34,800,'#1f1c18',label)}`; if(bad!==null && t>a+0.5) s+=bad?crossMark(110,-120):checkMark(110,-120); return s+'</g>'; };
    const alarm=`<g transform="scale(.42)">${P(rc(0,-60,110,210,3),'#D9483B')}${P(rc(0,-60,90,211,2),'#fffdf7')}<line x1="0" y1="-60" x2="0" y2="-120" stroke="#1f1c18" stroke-width="10"/><line x1="0" y1="-60" x2="45" y2="-60" stroke="#1f1c18" stroke-width="10"/></g>`;
    const book=`<g class="cut">${P(poly([[-80,-90],[0,-70],[0,40],[-80,20]],212),'#2E6E73')}${P(poly([[80,-90],[0,-70],[0,40],[80,20]],213),'#3b8a90')}</g>`;
    const bolt=`<g class="cut">${P(poly([[20,-110],[-50,10],[-5,10],[-25,90],[55,-30],[10,-30]],214),'#E8B23A')}</g>`;
    g+=cardAt(220,250,28.25,'ерте тұру',alarm,true,220);
    g+=cardAt(540,250,29.2,'кітап оқу',book,true,230);
    g+=cardAt(860,250,32.5,'тез жүзеге асыру',bolt,false,240);
    if(t>37.3){ const k=pk(T,37.3,.3); g+=`<g transform="translate(860,250) scale(${1+0.15*k})"></g>`; g+=tag(860,520,'ЖЫЛДАМДЫҚ','#3E9B5C',250); }
    $('st3').innerHTML=g;
    show('z3',t,35.6,1e9,{dy:30});
  }
  // ---- S4 gift idea, two hands
  if(t>=38.4&&t<51.8){
    header(4,t,38.5); hl('h4',t,40.9,.5);
    let g=P(rr(60,10,960,600,300),'#E9E1D3');
    // gift box opens at 40.9
    const open=pk(T,40.9,.4);
    if(t<47.9){
      g+=`<g class="cut" transform="translate(540,420) ${jit(301,.5)}">${P(rr(-120,-90,240,180,302),'#D9483B')}${P(rr(-20,-90,40,180,303),'#E8B23A')}</g>`;
      g+=`<g class="cut" transform="translate(540,${330-open*60}) rotate(${-open*25}) ${jit(304,.5)}">${P(rr(-135,-30,270,50,305),'#c0392f')}${P(rr(-20,-30,40,50,306),'#E8B23A')}</g>`;
      if(open>0){ let by=330-open*130, bx=540; if(T>43.6){ const u=eo(p(T,43.6,45.0)); bx=lerp(540,880,u); by=lerp(200,170,u)-Math.sin(u*Math.PI)*60; } g+=bulb(bx,by,.75,310); }
      if(T>42.4) g+=tag(220,140,'пайдаланбасаң…','#1f1c18',311);
      if(T>43.6) g+=person(880,600,.9,{shirt:'#8a5a8a'},312);
      if(T>45.0) g+=tag(880,70,'басқа біреуге','#2E6E73',313);
    } else {
      // two hands reaching for one bulb
      g+=bulb(540,230,.9,320);
      const hand=(x,dir,seed,col,lab,a)=>{ const k=pk(T,a,.4); return `<g transform="translate(${x+dir*(1-k)*300},430) scale(${dir},1)"><g class="cut">${P(rr(-260,-40,200,80,seed),col)}${P(rr(-70,-50,90,100,seed+1),'#E0AC86')}${P(rr(10,-50,40,24,seed+2),'#E0AC86')}</g></g>`+(k>0.9?txt(x+dir*-120,540,34,800,'#1f1c18',lab):''); };
      g+=hand(380,1,330,'#2E6E73','сенің қолың',47.9)+hand(700,-1,340,'#8a5a8a','басқаның қолы',49.7);
    }
    $('st4').innerHTML=g;
    show('z4',t,48.0,1e9,{dy:30});
  }
  // ---- S5 CTA
  if(t>=51.4){
    header(5,t,51.45); hl('h5',t,52.3,.5);
    let g=P(rr(60,10,960,600,400),'#E9E1D3');
    g+=bulb(540,250,1.1,401);
    g+=`<g class="cut" transform="translate(540,470) ${jit(402,.4)}">${P(rr(-230,-40,460,80,403),'#FFF0B8')}${txt(0,13,38,800,'#1f1c18','бүгін баста')}</g>`;
    $('st5').innerHTML=g;
    show('c5',t,54.6,1e9,{dy:40,s:.85});
    const pr=t>55.3&&t<55.6; $('sub5').style.transform=pr?'scale(.9)':''; $('sub5').style.background=t>55.6?'#3E9B5C':'#0E3473'; $('sub5').textContent=t>55.6?'✓ Жазылдыңыз':'Жазылу';
  }
  const c=CAPS.find(c=>t>=c.t&&t<c.e+0.04); const cap=$('cap');
  if(c){ cap.innerHTML=c.h?`<span>${c.w}</span>`:c.w; const x=p(st(t),c.t,c.t+.12); cap.style.opacity=1; cap.style.transform=`translateY(${(1-eo(x))*14}px)`; } else cap.style.opacity=0;
}
window.render=render;
</script>
</body></html>
