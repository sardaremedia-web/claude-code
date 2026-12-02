
const SC=[...document.querySelectorAll('.scene')];
const txt=(x,y,s,w,fill,t,anchor='middle',fam='Golos Text')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${fam}" font-weight="${w}" font-size="${s}" fill="${fill}">${t}</text>`;
function checkMark(x,y,col='#3E9B5C',r=24){ return `<g transform="translate(${x},${y})"><circle r="${r}" fill="${col}" stroke="#fffaf0" stroke-width="3"/><path d="M${-r*.45},0 L${-r*.1},${r*.35} L${r*.5},${-r*.35}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
function crossMark(x,y,col='#D9483B',r=24){ return `<g transform="translate(${x},${y})"><circle r="${r}" fill="${col}" stroke="#fffaf0" stroke-width="3"/><path d="M${-r*.38},${-r*.38} L${r*.38},${r*.38} M${r*.38},${-r*.38} L${-r*.38},${r*.38}" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`; }
function stampSVG(x,y,text,col,rot,k){ const s=lerp(1.8,1,eo(k)); const w=text.length*30+70; return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity="${k>0?1:0}"><rect x="${-w/2}" y="-42" width="${w}" height="84" rx="10" fill="rgba(255,255,255,.55)" stroke="${col}" stroke-width="8"/>${txt(0,16,50,800,col,text)}</g>`; }
function camIcon(x,y,s,seed,col='#26262b'){ return `<g class="cut" transform="translate(${x},${y}) scale(${s}) ${jit(seed,.6)}">${P(rr(-70,-45,120,90,seed),col)}${P(rr(50,-25,40,50,seed+1),'#3a3a40')}<circle cx="-10" cy="0" r="28" fill="#55555c" stroke="#fffaf0" stroke-width="3"/><circle cx="-10" cy="0" r="14" fill="#1f1c18"/><circle cx="35" cy="-30" r="6" fill="#e23"/></g>`; }
function micIcon(x,y,s,seed){ return `<g class="cut" transform="translate(${x},${y}) scale(${s}) ${jit(seed,.6)}">${P(rr(-22,-70,44,80,seed),'#2b2b30')}<path d="M0,10 Q0,60 -40,75" stroke="#2b2b30" stroke-width="6" fill="none"/>${P(rr(-34,-8,68,14,seed+1),'#9aa0aa')}</g>`; }
function lightIcon(x,y,s,seed){ return `<g class="cut" transform="translate(${x},${y}) scale(${s}) ${jit(seed,.6)}"><line x1="0" y1="0" x2="0" y2="80" stroke="#55534f" stroke-width="7"/>${P(rr(-60,-70,120,80,seed),'#2b2b30')}${P(rr(-50,-60,100,60,seed+1),'#FFF3C4')}</g>`; }

function renderOld(t,tc){
  FR=Math.floor(t*12);
  for(const s of SC){ const a=+s.dataset.a,b=+s.dataset.b,on=t>=a&&t<b+0.4; s.style.display=on?'block':'none';
    if(on){ const k=a===0?1:eo(p(st(t),a,a+.4)); s.style.transform=`translateX(${((1-k)*1100).toFixed(0)}px) rotate(${((1-k)*3).toFixed(2)}deg)`; s.style.zIndex=Math.round(a*10); s.style.boxShadow=k<1?'-20px 0 40px rgba(0,0,0,.18)':'none'; } }
  const T=st(t);
  // ---------------- S1: price-only choice -> regret -> 3 signs
  if(t<7.7){
    header(1,t,.1); hl('h1',t,.6);
    let g=P(rr(60,10,960,600,10),'#E9E1D3');
    if(t<3.66){ // phone with 3 operator offers
      const k=eo(p(T,.15,.5));
      g+=`<g class="cut" transform="translate(540,${lerp(700,320,k)}) ${jit(11,.5)}">${P(rr(-200,-290,400,580,12),'#1f1c18')}${P(rr(-180,-262,360,524,13),'#fffdf7')}`;
      const rows=[['Оператор А','₸',-170],['Оператор Б','₸₸',-10],['Оператор В','₸₸₸',150]];
      rows.forEach(([n,pr,y],i)=>{ const sel=t>2.6&&i===0; g+=`${P(rr(-160,y-60,320,130,14+i),sel?'#FFF0B8':'#F1EBDF')}<circle cx="-110" cy="${y+5}" r="34" fill="#c9b9a0"/>${txt(-60,y-8,30,800,'#1f1c18',n,'start')}${txt(-60,y+34,34,800,'#D9483B',pr,'start')}`; });
      g+='</g>';
      if(t>2.2){ const k2=eo(p(T,2.2,2.6)); g+=`<g class="cut" transform="translate(${lerp(820,470,k2)},${lerp(560,380,k2)}) rotate(-20)">${P('M0,0 L26,0 L26,-90 Q26,-110 13,-110 Q0,-110 0,-90 Z','#E0AC86')}${P(rr(-4,0,34,60,15),'#2E6E73')}</g>`; }
    } else if(t<5.05){ // regret: TV with bad video + sad couple
      g+=`<g class="cut" transform="${jit(20,.5)}">${P(rr(150,40,460,300,21),'#1f1c18')}${P(rr(170,58,420,264,22),'#8f8a84')}</g>`;
      for(let i=0;i<40;i++){ const x=175+rnd(i,FR)*410, y=62+rnd(i+50,FR)*255; g+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(10+rnd(i+9,FR)*40).toFixed(0)}" height="4" fill="#fff" opacity=".55"/>`; }
      g+=txt(380,205,44,800,'#fff','?!');
      g+=person(760,600,.95,{shirt:'#1e2430',v:true,la:10,ra:10},23)+person(880,600,.95,{shirt:'#fff',dress:true,long:true,hair:'#3a2214',la:10,ra:10},24);
      g+=`<path d="M745,${600-268} Q760,${600-280} 775,${600-268}" stroke="#1f1c18" stroke-width="4" fill="none"/><path d="M865,${600-268} Q880,${600-280} 895,${600-268}" stroke="#1f1c18" stroke-width="4" fill="none"/>`;
    } else { // 3 signs card
      const k=eo(p(T,5.05,5.45));
      g+=`<g class="cut" transform="translate(540,${lerp(700,310,k)}) rotate(${lerp(-6,-1.5,k)}) ${jit(30,.5)}">${P(rr(-380,-270,760,540,31),'#fffdf7')}${txt(-320,-150,110,800,'#1f1c18','3 белгі','start',"Source Serif 4")}
        ${['толық видео','жабдық','келісімшарт'].map((w,i)=>{const a=p(T,5.4+i*.25,5.6+i*.25); return `<g opacity="${a>0?1:0}">${txt(-320,-40+i*95,52,800,'#D9483B','0'+(i+1),'start')}${txt(-230,-40+i*95,52,800,'#1f1c18',w,'start')}</g>`}).join('')}</g>`;
    }
    $('st1').innerHTML=g;
    show('z1',t,3.7,5.0,{dy:30});
  }
  // ---------------- S2: full video
  if(t>=7.3&&t<18.6+0.4){
    header(2,t,7.4); hl('h2',t,7.7);
    let g=P(rr(60,10,960,600,100),'#E9E1D3');
    // phone reel (left)
    if(t>9.1){ const k=eo(p(T,9.1,9.45)); g+=`<g class="cut" transform="translate(250,${lerp(700,300,k)}) rotate(-3) ${jit(101,.5)}">${P(rr(-120,-230,240,460,102),'#1f1c18')}${P(rr(-104,-208,208,416,103),'#F6D7C8')}`;
      for(let i=0;i<6;i++){ const a=(FR*.5+i)%6; g+=`<path d="M${-60+i*25},${-120+((i*53)%160)} l6,14 l15,2 l-11,10 l3,15 l-13,-8 l-13,8 l3,-15 l-11,-10 l15,-2z" fill="#E8B23A" opacity="${(a/6).toFixed(2)}"/>`; }
      g+=`${P(rr(-70,90,140,52,104),'#D9483B')}${txt(0,126,34,800,'#fff','0:30')}</g>`; }
    // laptop timeline (right)
    if(t>12.2){ const k=eo(p(T,12.2,12.55)); g+=`<g class="cut" transform="translate(690,${lerp(700,300,k)}) ${jit(110,.5)}">${P(rr(-280,-190,560,330,111),'#2b2b30')}${P(rr(-262,-172,524,294,112),'#fffdf7')}${P(poly([[-320,140],[320,140],[290,175],[-290,175]],113),'#55534f')}`;
      g+=txt(-240,-120,30,800,'#1f1c18','толық той видеосы','start');
      // timeline bar
      g+=`<rect x="-240" y="-60" width="480" height="40" rx="8" fill="#e7dfcf" stroke="#1f1c18" stroke-width="3"/>`;
      for(let i=0;i<12;i++) g+=`<rect x="${-236+i*40}" y="-56" width="36" height="32" rx="4" fill="${['#2E6E73','#E8B23A','#D9483B','#8a5a8a'][i%4]}" opacity=".75"/>`;
      const ph=t>15.3? lerp(-240,240,p(T,15.3,18.2)) : -240; g+=`<rect x="${ph-3}" y="-78" width="6" height="76" fill="#D9483B"/>`;
      // quality meter
      if(t>15.3){ g+=txt(-240,40,28,700,'#5b544b','сапа','start'); for(let i=0;i<12;i++){ const on=(-236+i*40)<ph; g+=`<rect x="${-236+i*40}" y="60" width="36" height="22" rx="4" fill="${on?'#3E9B5C':'#d8d0c0'}"/>`; } }
      g+='</g>'; }
    $('st2').innerHTML=g;
    show('z2a',t,9.3,1e9,{dy:30}); show('z2b',t,12.4,1e9,{dy:30});
  }
  // ---------------- S3: equipment
  if(t>=18.6&&t<27.55+0.4){
    header(3,t,18.7); hl('h3',t,19.0);
    let g=P(rr(60,10,960,600,200),'#E9E1D3');
    const items=[[22.3,'қосалқы камера',(x,y)=>camIcon(x,y,.8,210,'#3a3a40')],[23.6,'жеке микрофон',(x,y)=>micIcon(x,y,.9,220)],[24.6,'жарық',(x,y)=>lightIcon(x,y,.9,230)],[25.6,'екінші оператор',(x,y)=>person(x,y+150,.55,{shirt:'#1d1d1f',pants:'#1d1d1f',cam:true,la:-75,ra:-75},240)]];
    // main camera (top-left cell) appears at H
    const cells=[[220,160],[540,160],[860,160],[380,400],[700,400]];
    if(t>20.1){ g+=camIcon(cells[0][0],cells[0][1],.85,205); g+=txt(cells[0][0],cells[0][1]+95,28,800,'#1f1c18','1 камера'); if(t>20.6) g+=crossMark(cells[0][0]+80,cells[0][1]-55); }
    let n=0;
    items.forEach(([a,label,fn],i)=>{ if(t<a) return; n++; const [x,y]=cells[i+1]; const k=eo(p(T,a,a+.3)); g+=`<g transform="translate(0,${(1-k)*40})" opacity="${k>0?1:0}">${fn(x,y)}${txt(x,y+(i===3?185:95),28,800,'#1f1c18',label)}${checkMark(x+85,y-55)}</g>`; });
    $('st3').innerHTML=g;
    show('z3',t,21.7,1e9,{dy:30}); $('z3n').textContent=n+'/4';
  }
  // ---------------- S4: contract
  if(t>=27.55&&t<36.2+0.4){
    header(4,t,27.65); hl('h4',t,27.95);
    let g=P(rr(60,10,960,600,300),'#E9E1D3');
    const k=eo(p(T,28.0,28.4));
    g+=`<g class="cut" transform="translate(320,${lerp(700,310,k)}) rotate(-2) ${jit(301,.5)}">${P(rr(-220,-280,440,560,302),'#fffdf7')}${txt(0,-205,40,800,'#1f1c18','КЕЛІСІМШАРТ',"middle","Source Serif 4")}`;
    const rows=[['мерзімі',29.3],['бағасы',30.2],['видео ұзақтығы',31.1]];
    rows.forEach(([w,a],i)=>{ const y=-120+i*80; g+=`<line x1="-180" y1="${y+18}" x2="160" y2="${y+18}" stroke="#d8d0c0" stroke-width="3"/>${txt(-180,y+8,32,700,'#1f1c18',w,'start')}`; if(t>a) g+=checkMark(150,y,'#3E9B5C',20); });
    if(t>32.3){ const L=380, kk=p(T,32.3,33.0); g+=`<path d="M-160,190 C-120,140 -90,230 -50,180 S20,150 40,200 S120,160 160,185" stroke="#0E3473" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-kk)}"/><line x1="-180" y1="215" x2="180" y2="215" stroke="#1f1c18" stroke-width="3"/>`; }
    g+='</g>';
    if(t>32.6) g+=stampSVG(330,470,'ҚАҒАЗДА ✓','#3E9B5C',-8,p(T,32.6,32.85));
    // verbal agreement (right half)
    if(t>33.9){ const k3=eo(p(T,33.9,34.25)); g+=`<g class="cut" transform="translate(790,${lerp(700,250,k3)}) ${jit(310,.5)}">${P('M-170,-90 L170,-90 L170,60 L-40,60 L-90,120 L-80,60 L-170,60 Z','#fffdf7')}${txt(0,-20,34,800,'#1f1c18','«Сөзбен')}${txt(0,25,34,800,'#1f1c18','келістік қой»')}</g>`; }
    if(t>34.6) g+=stampSVG(790,440,'ДАУ','#D9483B',10,p(T,34.6,34.85));
    $('st4').innerHTML=g;
    show('z4a',t,32.4,1e9,{dy:30}); show('z4b',t,34.0,1e9,{dy:30});
  }
  // ---------------- S5: once + trusted team
  if(t>=36.2&&t<39.85+0.4){
    show('k5',t,36.3,1e9,{dy:20}); show('t5a',t,36.35,37.55,{dy:30}); hl('h5a',t,36.6); show('t5b',t,37.65,1e9,{dy:30}); hl('h5b',t,37.9);
    let g='';
    if(t<37.6){ const k=eo(p(T,36.3,36.65)); g+=`<g class="cut" transform="translate(540,${lerp(700,320,k)}) ${jit(400,.5)}">${P(rr(-230,-250,460,500,401),'#fffdf7')}${P(rr(-230,-250,460,110,402),'#D9483B')}${txt(0,-175,46,800,'#fff','ТОЙ КҮНІ')}`;
      for(let r=0;r<4;r++)for(let c=0;c<6;c++){ const x=-185+c*74, y=-90+r*80; g+=txt(x,y,30,700,'#8a8378',String(1+r*6+c)); }
      const kk=p(T,36.6,37.1), L=420; g+=`<ellipse cx="${-185+3*74}" cy="${-90+2*80-10}" rx="40" ry="32" fill="none" stroke="#D9483B" stroke-width="7" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-kk)}"/>`;
      g+='</g>'; }
    else { const pol=(x,y,r,img,seed,a)=>{ const k=eo(p(T,a,a+.35)); if(k<=0) return ''; return `<g class="cut" transform="translate(${x},${y+(1-k)*-500}) rotate(${r})">${P(rr(-150,-195,300,390,seed,1.5),'#fffdf7')}<image href="${img}" x="-132" y="-177" width="264" height="300" preserveAspectRatio="xMidYMid slice"/>${P(rr(-50,-212,100,34,seed+1,1),'rgba(232,178,58,.75)')}</g>`; };
      g+=pol(215,320,-4,'ref/team4.jpg',410,37.7)+pol(540,300,2,'ref/team3.jpg',420,38.1)+pol(865,320,5,'ref/team2.jpg',430,38.5); }
    $('st5').innerHTML=g;
  }
  // ---------------- S6: CTA
  if(t>=39.85){
    show('l6',t,39.95,1e9,{base:'translateX(-50%)',dy:-20});
    show('t6',t,40.15,1e9,{dy:40}); hl('h6',t,41.6,.6);
    show('c6',t,43.3,1e9,{dy:40,s:.85});
    $('ph6').style.transform=(t>43.7&&t<45.6)?`rotate(${Math.sin(FR*2.1)*9}deg)`:'';
  }
  const c=CAPS.find(c=>tc>=c.t&&tc<c.e+0.04); const cap=$('cap');
  if(c){ cap.innerHTML=c.h?`<span>${c.w}</span>`:c.w; const x=p(Math.floor(tc*12)/12,c.t,c.t+.12); cap.style.opacity=1; cap.style.transform=`translateY(${(1-eo(x))*14}px)`; } else cap.style.opacity=0;
}
const WO=[0, 3.36, 4.75, 7.06, 8.88, 12.02, 14.98, 18.32, 19.9, 20.3, 21.36, 22.0, 23.3, 24.3, 25.3, 27.3, 28.92, 29.05, 29.9, 30.8, 31.94, 33.58, 35.94, 37.34, 39.56, 43.42, 44.32], WN=[0, 3.44, 4.94, 7.6, 9.72, 13.12, 16.24, 19.9, 21.77, 22.46, 23.4, 23.6, 24.74, 25.94, 26.6, 30.24, 32.2, 32.4, 33.12, 34.06, 35.36, 37.42, 40.02, 41.36, 44.37, 48.6, 49.58];
function warp(tn){ const v=tn-0.3; if(v<=0) return tn; for(let i=1;i<WN.length;i++){ if(v<=WN[i]) return 0.3+WO[i-1]+(WO[i]-WO[i-1])*(v-WN[i-1])/(WN[i]-WN[i-1]); } return 0.3+WO[WO.length-1]+(v-WN[WN.length-1]); }
window.render=tn=>renderOld(warp(tn),tn);
</script>
<script>
const INS=[["d", 0.0, 34], ["a", 7.9, 37], ["f", 20.2, 33], ["b", 28.85, 33], ["c", 41.66, 35]];
const insEl=document.getElementById('ins'); const insImgs=[...insEl.querySelectorAll('img')];
const _r=window.render;
window.render=function(t){ _r(t);
  let on=null; for(const [k,a,n] of INS){ if(t>=a && t<a+n/30){ on=[k,a,n]; break; } }
  insImgs.forEach(im=>im.style.display='none');
  if(!on){ insEl.style.display='none'; return; }
  const [k,a,n]=on; const i=Math.min(n,Math.floor((t-a)*30)+1);
  const im=insImgs.find(x=>x.dataset.k===k && +x.dataset.i===i); if(im) im.style.display='block';
  insEl.style.display='block';
  const fr=Math.floor((t-a)*12), left=Math.floor((a+n/30-t)*12);
  let ty=0, rot=-1.5; if(a>0 && fr<4){ ty=[260,110,30,0][fr]; rot=[-7,-4,-2,-1.5][fr]; }
  if(left<2){ ty=[700,300][Math.max(0,left)]; rot=3; }
  const jx=(Math.sin(Math.floor(t*12)*1.7)*1.2).toFixed(1);
  insEl.style.transform=`translate(${jx}px,${ty}px) rotate(${rot}deg)`;
};
</script>
</body></html>
