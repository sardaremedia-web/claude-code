import sys,re
P12='/tmp/claude-0/s/297517376904/scratchpad/p12/reel/overlay.html'
src=open(P12).read()
head=src.split('</style>')[0]
lines=src.split('\n')
lib='\n'.join(lines[120:219])  # IC .. runSet
extra_css='''
/* Asali palette */
:root{--acc:#1A5A3E;--yel:#E8CD8A}
.tt.top{top:290px}.tt.chest{top:var(--y)}
.tt .ttl{font-size:80px}
.pr{display:inline-flex;align-items:center;gap:22px;padding:12px 34px 16px 26px;border-radius:34px}
.pr .l{font-size:22px;line-height:1.25;color:#fff;text-transform:lowercase;text-align:left}
.pr .n{font-family:Giorgio;font-size:74px;line-height:1;color:#fff}
.pr.grn{background:linear-gradient(180deg,rgba(28,96,66,.95),rgba(14,64,44,.95))!important;border-color:rgba(255,255,255,.55)!important}
.pr.grn .n,.pr.grn .l{color:var(--yel)}
body.mask .pr.grn{background:#fff!important}
.set .tile{border-radius:24px;gap:4px}.set .lb{font-size:20px}
.day .n{font-family:Giorgio;font-size:54px;line-height:1;color:#fff}
.tile.on .n{color:var(--yel)}
#card{left:140px!important;right:140px!important;border-radius:44px!important;padding:26px 34px!important;gap:28px!important}
#card img{width:250px!important}
#card .t{font-size:54px!important}
#big{top:var(--by,270px)}
'''
def chip(i,ic,txt,top): return f'<div id="{i}" class="abs lane cc" style="top:{top}px"><span class="chip g"><span class="ic" data-ic="{ic}"></span>{txt}</span></div>\n'
def pill(i,ic,txt,top=290): return f'<div id="{i}" class="abs lane cc pill" style="top:{top}px"><div class="in g"><div class="q" data-ic="{ic}"></div>{txt}</div></div>\n'
def pr(i,l,n,top,grn=False): return f'<div id="{i}" class="abs lane cc" style="top:{top}px"><div class="pr g{" grn" if grn else ""}"><div class="l">{l}</div><div class="n">{n}</div></div></div>\n'
def tt(i,lab,ttl,top): return f'<div id="{i}" class="abs lane tt" style="top:{top}px"><div class="card g"><div class="lab">{lab}</div><div class="ttl">{ttl}</div></div></div>\n'
def setdiv(i,top): return f'<div id="{i}" class="abs lane set" style="top:{top}px;column-gap:10px;flex-wrap:nowrap"></div>\n'
def card(top,lab,t): return f'''<div id="card" class="abs g" style="top:{top}px!important">
  <img src="assets/asali_logo.png">
  <div class="col"><div class="lab">{lab}</div><div class="t">{t}</div><div class="addr"><span><i data-ic="pin"></i>9-шы микрорайон, 31</span></div></div>
</div>\n'''
ICX='''Object.assign(IC,{
pack:'<path d="M20 22h40l4 46H16z"/><path d="M28 22c0-8 5-12 12-12s12 4 12 12"/><path d="M30 40c6 6 14 6 20 0"/>',
percent:'<path d="M20 60L60 20"/><circle cx="26" cy="26" r="7"/><circle cx="54" cy="54" r="7"/>',
moon:'<path d="M54 14a26 26 0 1 0 12 40A22 22 0 0 1 54 14z"/>',
hand:'<path d="M26 40V20a5 5 0 0 1 10 0v18M36 36V14a5 5 0 0 1 10 0v22M46 36V18a5 5 0 0 1 10 0v24c0 16-8 26-22 26-10 0-16-6-20-14l-6-12a5 5 0 0 1 8-5l6 7"/>',
cal:'<rect x="12" y="18" width="56" height="48" rx="6"/><path d="M12 32h56M26 12v12M54 12v12"/>',
cart:'<path d="M10 16h10l8 34h34l6-24H24"/><circle cx="32" cy="62" r="4"/><circle cx="58" cy="62" r="4"/>',
phone:'<rect x="24" y="10" width="32" height="60" rx="6"/><path d="M36 60h8"/>'
});
'''
def build_page(body,js,bigwin,bigtxt,out):
    big=''.join(f'<span>{c}</span>' for c in bigtxt)
    bigjs=f'''function big(t){{const el=$('big');const W={bigwin}.find(([a,b])=>t>=a&&t<b);
  if(!W){{setT(el,0);return}}const [a,b]=W,out=eo((t-(b-.4))/.4);setT(el,1-out,-30*out,1+.04*(t-a)/(b-a),out*10);
  [...el.children].forEach((d,i)=>{{const q=(t-a-i*.12)/.45;d.style.opacity=cl(q*2.5);d.style.transform=`translateY(${{(1-eb(q))*120}}px) scale(${{.6+.4*eb(q)}})`;d.style.filter=q<.5?`blur(${{(1-cl(q*2))*12}}px)`:'none'}})}}
'''
    html=head+extra_css+'</style></head><body>\n'+f'<div id="big" class="abs">{big}</div>\n'+body+'<script>\n'+lib.replace('const svg=',ICX+'const svg=',1)+'\n'+bigjs+js+'''
window.render=render;
if(location.hash==='#mask')document.body.classList.add('mask');
if(location.hash==='#back')document.body.classList.add('bkonly');
</script></body></html>'''
    open(out,'w').write(html)

DAYJS='''function days(el,w,h,items){el.innerHTML='';return items.map(it=>{const d=document.createElement('div');d.className='tile g day';d.style.width=w+'px';d.style.height=h+'px';
  d.innerHTML=`<div class="n">${it.n}</div><div class="lb">${it.lb}</div>`;if(it.ck){const s=document.createElement('div');s.className='bd';s.innerHTML=svg('gift');d.appendChild(s);it.bd=s}el.appendChild(d);it.el=d;return it})}
function runDays(items,t,b){items.forEach((it,i)=>{const el=it.el,ti=it.in;if(t<ti||t>b){setT(el,0);return}
  const p=(t-ti)/.4,out=eo((t-(b-.3))/.3);el.classList.toggle('on',!!it.hl&&t>=ti);
  const pulse=1+.12*Math.exp(-(t-ti)*5)*Math.sin(cl((t-ti)*9,0,3.14));setT(el,cl(p*2.5)-out,(1-eb(p))*36,(.75+.25*eb(p))*pulse);
  if(it.bd){const q=(t-ti-.3)/.3;it.bd.style.opacity=t>=ti+.3?1:0;it.bd.style.transform=`scale(${eb(q)})`}})}
'''
D='/tmp/claude-0/s/297517376904/scratchpad/'
import json
BAG=1150
def placer(face):
    F=json.load(open(face))
    def place(a,b,H,pref='below',name=''):
        seg=F[int(a*50):max(int(a*50)+1,int(b*50))]
        head=min(x[0] for x in seg); chin=max(x[1] for x in seg)
        below=chin+16; above=head-16-H
        if pref=='above' or below+H>BAG:
            top=max(255,above)
            if top+H>head+10 and pref!='above':
                top=min(below,BAG-H)
        else: top=below
        print(f'  {name:5s} {a:6.2f}-{b:6.2f} H{H} head{head} chin{chin} -> {top}-{top+H}',
              'FACE!' if (top<chin and top+H>head) else '')
        return int(top)
    return place
extra_css+="""
.tt .card{padding:18px 40px 24px!important;border-radius:34px!important}
.tt .lab{margin-bottom:8px!important;font-size:22px!important}
.tt .ttl{font-size:64px!important;line-height:1!important;white-space:nowrap}
.pill.sm .in{font-size:30px!important;padding:6px 26px 6px 6px!important}
.pill.sm .q{width:50px!important;height:50px!important}

/* v2 readability: darker brand-green glass, bigger text */
.g{background:linear-gradient(180deg,rgba(20,70,48,.70),rgba(8,38,26,.80))!important;border:2px solid rgba(232,205,138,.55)!important;box-shadow:0 16px 36px rgba(0,0,0,.35)!important}
.g *{text-shadow:0 2px 8px rgba(0,0,0,.35)}
.tt .card{padding:20px 44px 26px!important}
.tt .lab{font-size:26px!important;color:#fff!important;letter-spacing:4px!important}
.tt .ttl{font-size:74px!important;color:var(--yel)!important}
.pill .in{font-size:38px!important;color:#fff}
.pill.sm .in{font-size:32px!important}
.pill .q,.chip .ic{background:var(--yel)!important}
.pill .q svg,.chip .ic svg{stroke:#123a29!important}
.chip{font-size:38px!important}
.pr .l{font-size:27px!important;color:#fff!important}
.pr .n{font-size:88px!important;color:var(--yel)!important}
.pr.grn{background:linear-gradient(180deg,rgba(232,205,138,.97),rgba(205,172,98,.97))!important}
.pr.grn .l,.pr.grn .n{color:#0f3324!important;text-shadow:none}
.set .lb{font-size:24px!important;color:#fff}
.day .n{font-size:62px!important}
.box svg{stroke:var(--yel)!important}
.tile.on,.tile.g.on{background:linear-gradient(180deg,rgba(232,205,138,.97),rgba(205,172,98,.97))!important}
.tile.on .n,.tile.on .lb{color:#0f3324!important;text-shadow:none}.tile.on .box svg{stroke:#0f3324!important}
.bd{background:#0f3324!important}.bd svg{stroke:var(--yel)!important}
#card .lab{font-size:25px!important;color:#fff!important}
#card .t{font-size:66px!important;color:var(--yel)!important}
#card .addr span{font-size:28px!important;background:rgba(0,0,0,.25)!important}
#card .addr i{background:var(--yel)!important}#card .addr svg{stroke:#0f3324!important}
"""
def pills(i,ic,txt,top): return f'<div id="{i}" class="abs lane cc pill sm" style="top:{top}px"><div class="in g"><div class="q" data-ic="{ic}"></div>{txt}</div></div>\n'
print('p16');pl=placer(D+'p16/face.json')
b=tt('h1','жаңа жыл қарсаңында','жартылай дайын өнімдер',pl(0.05,3.6,175,name='h1'))
b+=setdiv('s1',pl(3.75,7.3,130,name='s1'))
b+=pr('p1','әр келіден<br>үнемдейсіз','400–500',pl(7.45,12.4,120,name='p1'))
b+=pill('r1','moon','6 күндік кешкі ас',pl(12.5,18.7,90,'above','r1'))
b+=setdiv('s2',pl(12.5,18.7,128,name='s2')+12)
b+=pills('p2','hand','40-тан аса түрі · қолдан жасалған',255)
b+=pills('c1','star','қонақтарыңыздың ақ дастарханына',255)
b+=pills('c2','clock','уақытыңызды үнемдеңіз',255)
pl(18.85,33.0,62,'above','shot2')
b+=tt('h2','акция уақыты шектеулі','31 желтоқсанға дейін',pl(33.15,41.3,175,name='h2'))
g=pl(41.45,45.2,172,name='c34')
b+=chip('c3','cart','дүкендерімізге келіңіз',g)
b+=chip('c4','phone','немесе онлайн тапсырыс',g+92)
b+=card(pl(45.3,48.08,225,name='card'),'тапсырыс беріңіз','31.12 дейін')
js=DAYJS+"""
const S1=build($('s1'),190,130,58,[{ic:'pack',lb:'1-өнім',in:3.75},{ic:'pack',lb:'2-өнім',in:3.95},{ic:'pack',lb:'3-өнім',in:4.15}]);
const S2=days($('s2'),100,116,[1,2,3,4,5,6].map((n,i)=>({n,lb:'күн',in:13.6+i*.22})).concat([{n:7,lb:'сыйлық',in:15.8,hl:1,ck:1}]));
function render(t){big(t);$('big').style.display=location.hash==='#back'?'':'none';
  title($('h1'),t,0.05,3.6);
  runSet(S1,t,7.3);
  show($('p1'),t,7.45,12.4,40);
  show($('r1'),t,12.5,18.7,-30); runDays(S2,t,18.7);
  show($('p2'),t,18.85,25.2,-30);
  show($('c1'),t,25.3,30.6,-30); show($('c2'),t,30.7,33.0,-30);
  title($('h2'),t,33.15,41.3);
  show($('c3'),t,41.45,45.2,40); show($('c4'),t,43.4,45.2,40);
  { const a=45.3,p=(t-a)/.6; if(t<a) setT($('card'),0); else setT($('card'),cl(p*2),(1-eb(p))*200,.92+.08*eb(p));
    [...$('card').querySelectorAll('img,.col>*')].forEach((k,i)=>{const q=(t-a-.15-i*.12)/.4;k.style.opacity=cl(q*1.5);k.style.transform=`translateY(${(1-eo(q))*20}px)`}) }
}"""
build_page(b,js,'[[5.0,7.35]]','−10%',D+'p16/reel/overlay.html')
print('p17');pl=placer(D+'p17/face.json')
b=tt('h1','жаңа жылға сыйлық','7 күндік кешкі ас',pl(1.6,5.2,175,name='h1'))
b+=pr('p1','комментарийге<br>жазыңыз','7',pl(5.35,7.7,120,name='p1'),True)
b+=pr('p2','жартылай дайын<br>өнім түрі','40+',pl(7.85,10.7,120,name='p2'))
b+=setdiv('s1',pl(10.9,13.3,128,name='s1')+12)
b+=chip('c1','clock','уақытыңызды үнемдеп',pl(14.2,16.6,80,name='c1'))
b+=chip('c2','star','қонақтарға жаңа дәм',pl(16.7,17.85,80,name='c2'))
b+=pr('p3','комментарийге<br>«7» деп жазыңыз','7',pl(17.95,20.3,120,name='p3'),True)
b+=chip('c3','gift','кез келген оқырман ұтып алады',pl(20.4,25.3,80,name='c3'))
b+=card(pl(25.4,28.06,225,name='card'),'дүкендерімізге келіңіз','7 күн сыйлыққа')
js=DAYJS+"""
const S1=days($('s1'),100,116,[1,2,3,4,5,6,7].map((n,i)=>({n,lb:'түр',in:10.9+i*.2,hl:1})));
function render(t){big(t);$('big').style.display=location.hash==='#back'?'':'none';
  title($('h1'),t,1.6,5.2);
  show($('p1'),t,5.35,7.7,40);
  show($('p2'),t,7.85,10.7,40); runDays(S1,t,13.3);
  show($('c1'),t,14.2,16.6,40); show($('c2'),t,16.7,17.85,40);
  show($('p3'),t,17.95,20.3,40); show($('c3'),t,20.4,25.3,40);
  { const a=25.4,p=(t-a)/.6; if(t<a) setT($('card'),0); else setT($('card'),cl(p*2),(1-eb(p))*200,.92+.08*eb(p));
    [...$('card').querySelectorAll('img,.col>*')].forEach((k,i)=>{const q=(t-a-.15-i*.12)/.4;k.style.opacity=cl(q*1.5);k.style.transform=`translateY(${(1-eo(q))*20}px)`}) }
}"""
b+='<style>#big{left:600px!important;right:20px!important;top:250px!important;font-size:620px!important;text-align:center}</style>'
build_page(b,js,'[[5.3,7.72],[17.9,20.3]]','7',D+'p17/reel/overlay.html')
