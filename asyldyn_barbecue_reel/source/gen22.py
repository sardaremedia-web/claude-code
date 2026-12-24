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
exec(open(D+'endcard.py').read())
extra_css+=EC_CSS+"""
.lst{display:flex;flex-direction:column;gap:10px;padding:22px 34px 26px;border-radius:36px;min-width:560px;box-sizing:border-box}
.lst .hd{font-size:24px;letter-spacing:5px;color:#fff;text-transform:uppercase;margin-bottom:4px;text-align:center}
.lst .row{display:flex;align-items:center;gap:16px;font-size:38px;color:#fff;white-space:nowrap}
.lst .row b{font-family:Giorgio;font-weight:normal;color:var(--yel);font-size:44px;text-transform:uppercase}
.lst .ck{width:46px;height:46px;border-radius:50%;background:var(--yel);display:flex;align-items:center;justify-content:center;flex:none}
.lst .ck svg{width:28px;height:28px;fill:none;stroke:#0f3324;stroke-width:9;stroke-linecap:round;stroke-linejoin:round}
"""
def lst(i,hd,rows,top):
    r=''.join(f'<div class="row" id="{i}{k}"><div class="ck" data-ic="check"></div>{t}</div>' for k,t in enumerate(rows))
    return f'<div id="{i}" class="abs" style="top:{top}px;left:auto;right:36px;display:flex;justify-content:flex-end"><div class="lst g"><div class="hd">{hd}</div>{r}</div></div>\n'
BAG=1480
print('p22');pl=placer(D+'p22/face.json')
b=tt('h1','үй жағдайында','ресторандағыдай дәм',1075)
b+=tt('h2','сеттің атауы','барбекю',1075)
b+=lst('l1','барбекю сеті · шұжықтар',['<b>сиыр</b> етінен','<b>жылқы</b> етінен','<b>қой</b> етінен','<b>сиыр + тауық</b> етінен'],260)
b+=lst('l2','жанына қосып қойдық',['<b>t-bone</b> стейк','<b>рибай</b> стейк'],260)
BAG=1360
b+=pr('p1','бағасы шамамен<br>басталады','15 000',pl(22.75,26.0,120,name='p1'))
b+=pr('p2','кез келген бір соус','сыйлыққа!',990,True)
b+=ec(pl(28.3,32.8,440,name='ec'),'asyl_logo.png',150,146,'тапсырыс беріңіз','барбекю сеті',('9-шы микрорайон, 31','Бұқар жырау, 66'))
js=EC_JS+"""
function rows(ids,ts,t){ids.forEach((id,i)=>{const e=$(id),p=eo((t-ts[i])/.4);e.style.opacity=t<ts[i]?0:p;e.style.transform=`translateX(${(1-p)*-40}px)`})}
function render(t){
  title($('h1'),t,0.2,6.0); title($('h2'),t,6.1,8.1);
  show($('l1'),t,8.15,17.5,30); rows(['l10','l11','l12','l13'],[8.15,10.1,12.3,15.2],t);
  show($('l2'),t,17.6,22.55,30); rows(['l20','l21'],[19.8,20.6],t);
  show($('p1'),t,22.6,26.0,40); show($('p2'),t,26.1,28.3,40);
  endcard(t,28.3);
}"""
build_page(b,js,'[]','',D+'p22/reel/overlay.html')
