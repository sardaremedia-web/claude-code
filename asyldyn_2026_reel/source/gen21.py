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
STK={
'steak':'<svg viewBox="0 0 100 100"><path d="M18 52c-4-20 14-36 36-34 22 2 34 20 28 38-5 16-24 26-42 22C26 75 20 66 18 52z" fill="#C8323A" stroke="#7a1a20" stroke-width="3"/><path d="M30 44c8-6 20-8 30-4M34 60c10 4 22 2 30-6" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="62" cy="46" r="7" fill="#F4E9DC" stroke="#c9b8a4" stroke-width="2"/></svg>',
'soup':'<svg viewBox="0 0 100 100"><path d="M30 18c-4 6 4 10 0 16M48 14c-4 6 4 10 0 16M66 18c-4 6 4 10 0 16" stroke="#cfd8dc" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M12 44h76c0 22-16 38-38 38S12 66 12 44z" fill="#E8A33A" stroke="#9a5d12" stroke-width="3"/><ellipse cx="50" cy="44" rx="38" ry="8" fill="#C0552A"/><circle cx="38" cy="43" r="4" fill="#F2C14E"/><circle cx="58" cy="44" r="5" fill="#8B2E2E"/><circle cx="48" cy="41" r="3" fill="#7CB342"/></svg>',
'box':'<svg viewBox="0 0 100 100"><path d="M14 34l36-14 36 14v38L50 86 14 72z" fill="#C99A5B" stroke="#7d5a2c" stroke-width="3"/><path d="M14 34l36 14 36-14M50 48v38" stroke="#7d5a2c" stroke-width="3" fill="none"/><path d="M32 27l36 14v10" stroke="#E8CD8A" stroke-width="6" fill="none"/></svg>',
'phone':'<svg viewBox="0 0 100 100"><rect x="28" y="10" width="44" height="80" rx="9" fill="#263238" stroke="#11181c" stroke-width="3"/><rect x="33" y="20" width="34" height="56" rx="3" fill="#4FC3F7"/><path d="M42 44l6 6 12-12" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="50" cy="83" r="3" fill="#90a4ae"/></svg>',
'heart':'<svg viewBox="0 0 100 100"><path d="M50 84S12 62 12 36a19 19 0 0 1 38-6 19 19 0 0 1 38 6c0 26-38 48-38 48z" fill="#E53950" stroke="#8e1b2a" stroke-width="3"/><path d="M28 32a9 9 0 0 1 12-6" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/></svg>',
'coin':'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#F2C14E" stroke="#a5771a" stroke-width="4"/><circle cx="50" cy="50" r="26" fill="none" stroke="#d39e2a" stroke-width="3"/><path d="M38 36h24M38 44h24M50 44v24" stroke="#8a5f12" stroke-width="6" stroke-linecap="round"/></svg>',
'star':'<svg viewBox="0 0 100 100"><path d="M50 10l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#FFC83D" stroke="#b8860b" stroke-width="3" stroke-linejoin="round"/></svg>',
}
def stk(name,side='l'): return ''
exec(open(D+'endcard.py').read())
extra_css+=EC_CSS
extra_css+="""
.ss{position:relative;border-radius:28px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,.4);border:3px solid rgba(232,205,138,.8);line-height:0;background:#fff}
.ss .hl{position:absolute;border-radius:16px;opacity:0}
body.mask .ss{visibility:hidden}
.stk{position:absolute;width:96px;height:96px;top:-34px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35));z-index:3}
.stk.l{left:-40px}.stk.r{right:-40px}
.stk svg{width:100%;height:100%;overflow:visible}
.stk svg>*{paint-order:stroke}
.stk::before{content:'';position:absolute;inset:6px;border-radius:50%;background:#fff;opacity:.92;z-index:-1}
.chip,.pill .in,.pr,.tt .card{position:relative}
body.mask .stk{display:none!important}
.pill .stk.r{right:-86px;top:-12px;width:80px;height:80px}
.tile .stk{width:76px;height:76px;top:-30px;right:-24px;left:auto}
"""
BAG=1230
print('p21');pl=placer(D+'p21/face.json')
def ins(html,cls,s):
    i=html.index(cls)+len(cls); j=html.index('>',i)+1; return html[:j]+s+html[j:]
b=tt('h1','тұтынушыларымызға','үлкен алғыс!',pl(2.1,6.85,175,name='h1')); b=ins(b,'class="card g"',stk('heart','r'))
b+=ins(pills('q1','pack','ең хит бокстар',255),'class="in g"',stk('box','r'))
b+=ins(pills('q2','pack','ең арзан суп наборлар',255),'class="in g"',stk('soup','r'))
BAG=1450
T1=pl(15.4,18.3,200,name='ss1')
b+=f'<div id="ss1" class="abs lane cc" style="top:{T1}px"><div class="ss"><img src="assets/ss_tiktok.png" style="width:760px"><div class="hl" style="left:14.5%;top:65%;width:19%;height:30%"></div></div></div>\n'
b+=pr('p1','tiktok-та<br>оқырман','<span id="n1">0</span>',T1+210)
T2=pl(18.4,23.15,205,name='ss2')
b+=f'<div id="ss2" class="abs lane cc" style="top:{T2}px"><div class="ss"><img src="assets/ss_insta.png" style="width:760px"><div class="hl" style="left:52.5%;top:41%;width:20%;height:32%"></div></div></div>\n'
b+=pr('p2','instagram-да<br>оқырман','≈<span id="n2">0</span>',T2+214)
b+=chip('c1','heart','сенімдеріңіз бізге талпыныс береді',pl(23.2,26.25,80,name='c1'))
b+=setdiv('s1',285)
b+='<style>#ec{padding:18px 30px 20px!important;left:190px!important;right:190px!important;border-radius:38px!important}#ec .ln{width:200px;margin:10px 0 9px}#ec .lab{font-size:19px;letter-spacing:5px}#ec .t{font-size:58px;margin-top:6px}</style>'
b+=ec(268,'asyl_logo.png',92,89,'бізбен бірге болыңыздар','сапа мен сенім')
js="""
const S1=build($('s1'),230,128,54,[{ic:'meat',lb:'жоғары сапа',in:29.7},{ic:'tag',lb:'тиімді баға',in:30.6},{ic:'star',lb:'түрлі еттер',in:31.44}]);

function fmt(v){return String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ')}
function stks(t){document.querySelectorAll('.stk').forEach((s,i)=>{const host=s.closest('.abs');const op=parseFloat(host.style.opacity||0);
  s.style.transform=`rotate(${-8+6*Math.sin(t*2.2+i)}deg) translateY(${4*Math.sin(t*3+i)}px)`})}
function hl(el,t,a){const h=el.querySelector('.hl');const q=eo((t-a)/.45);h.style.opacity=t<a?0:1;h.style.transform=`scale(${1.25-.25*q})`;h.style.boxShadow=`0 0 0 ${4+3*Math.sin(Math.max(0,t-a)*6)**2}px rgba(232,205,138,.95),0 0 24px rgba(232,205,138,.7)`}
function render(t){big(t);{const bs=$('big').children;if(bs[3])bs[3].textContent=t>20?'7':'6';}$('big').style.display=location.hash==='#back'?'':'none';
  title($('h1'),t,2.1,6.85);
  show($('q1'),t,6.95,11.85,30); show($('q2'),t,11.9,15.3,30);
  show($('ss1'),t,15.4,18.3,40);hl($('ss1'),t,16.2);show($('p1'),t,15.7,18.3,40); $('n1').textContent=fmt(Math.round(30000*cl(eo((t-15.8)/1.2))/100)*100);
  show($('ss2'),t,18.4,23.15,40);hl($('ss2'),t,19.0);show($('p2'),t,18.7,23.15,40); $('n2').textContent=fmt(Math.round(40000*cl(eo((t-19.2)/1.2))/100)*100);
  show($('c1'),t,23.25,26.25,40);
  runSet(S1,t,33.5);
  endcard(t,33.65);
  stks(t);
}"""
js=EC_JS+js
js='const STK='+__import__('json').dumps(STK)+';\n'+js
b+='<style>#big{left:20px!important;right:20px!important;top:var(--bt,250px)!important;font-size:400px!important;text-align:center}</style>'
build_page(b,js,'[[0.12,2.08],[27.2,29.6]]','2026',D+'p21/reel/overlay.html')
