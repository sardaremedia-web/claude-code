import re
src=open('../p15/reel/overlay.html').read()
head=src.split('</style></head><body>')[0]
js=src.split('<script>')[1].split('const S1=')[0]
head=head.replace(':root{--gold:#EED9A2;--ink:#1d1b1a}',':root{--gold:#F5E2BC;--ink:#1d1b1a;--red:#E2263C}')
css='''
.g *{text-shadow:0 2px 8px rgba(0,0,0,.35)}
.tile.on{background:linear-gradient(180deg,#F0384D,#C8182C)!important;border-color:rgba(255,255,255,.55)!important}
.tile.on .box svg{stroke:#fff!important}.tile.on .lb{color:#fff!important}
.pill .q,.chip .ic{background:var(--red)!important}.chip .ic svg,.pill .q svg{stroke:#fff!important}
.chip{font-size:36px!important}
.strk{position:relative}.strk .ln{position:absolute;left:70px;right:24px;top:50%;height:5px;border-radius:3px;background:var(--red);transform-origin:left center;transform:scaleX(0);box-shadow:0 2px 6px rgba(0,0,0,.3)}
.vs{display:flex;flex-direction:column;gap:12px;padding:22px 30px;border-radius:36px;box-sizing:border-box}
.vs .row{display:flex;align-items:center;gap:18px;font-size:33px;white-space:nowrap}
.vs .row b{font-family:Giorgio;font-weight:normal;font-size:30px;color:var(--gold);text-transform:uppercase;letter-spacing:1px}
.vs .ic{width:54px;height:54px;border-radius:50%;background:var(--red);display:flex;align-items:center;justify-content:center;flex:none}
.vs .ic svg{width:32px;height:32px;fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.big{display:flex;align-items:center;gap:26px;padding:24px 40px 28px;border-radius:40px}
.big .n{font-family:Giorgio;font-size:128px;line-height:.9;color:#fff}
.big .n span{color:var(--red);text-shadow:none}
.big .c{display:flex;flex-direction:column;gap:8px}
.big .l{font-size:24px;letter-spacing:4px;color:var(--gold);text-transform:uppercase}
.big .t{font-family:Giorgio;font-size:54px;line-height:1;text-transform:uppercase}
#cap .cp{display:inline-flex;gap:10px;padding:9px 22px 12px;border-radius:18px;font-size:34px;white-space:nowrap;text-transform:lowercase}#cap .cp i{font-style:normal}#cap .cp i.hl{color:var(--gold)}
.mny{position:relative;display:flex;flex-direction:column;align-items:center;padding:16px 46px 22px;border-radius:38px;overflow:hidden}
.mny.g{background:linear-gradient(180deg,rgba(226,32,54,.72),rgba(160,10,28,.80))!important;border:2px solid rgba(255,190,198,.55)!important;box-shadow:0 16px 40px rgba(120,0,15,.35),inset 0 1px 0 rgba(255,255,255,.35)!important}
.mny.g .ml{color:#fff!important;opacity:.92}
.mny .ml{font-size:22px;letter-spacing:6px;color:var(--gold);text-transform:uppercase}
.mny .mr{display:flex;align-items:baseline;gap:18px;margin-top:4px}
.mny .mn{font-family:Giorgio;font-size:132px;line-height:1;white-space:nowrap;display:inline-block;width:560px;text-align:center;font-variant-numeric:tabular-nums}
.mny .mt{font-family:Giorgio;font-size:52px;color:var(--gold);text-transform:uppercase}
.mny .mb{position:absolute;left:0;bottom:0;height:6px;width:100%;background:linear-gradient(90deg,#fff,#F5E2BC);transform-origin:left center}

.g{background:linear-gradient(180deg,rgba(226,32,54,.72),rgba(160,10,28,.80))!important;border:2px solid rgba(255,190,198,.55)!important;box-shadow:0 16px 40px rgba(120,0,15,.35),inset 0 1px 0 rgba(255,255,255,.35)!important}
.tt .lab,.big .l,#card .lab,.mny .ml{color:#FFE9C7!important}
.tile.on{background:linear-gradient(180deg,#fff,#F7E9E9)!important;border-color:#fff!important}
.tile.on .box svg{stroke:#C8182C!important}.tile.on .lb{color:#C8182C!important;text-shadow:none!important}
.pill .q,.chip .ic,.vs .ic{background:#fff!important}.chip .ic svg,.pill .q svg,.vs .ic svg{stroke:#C8182C!important}
.vs .row b{color:#FFE9C7!important}
.big .n span{color:#FFE9C7!important}
.strk .ln{background:#fff!important}
#card .hrt{background:#fff!important}#card .hrt svg{stroke:#C8182C!important}
#card .wm span{color:#FFE9C7}
#card .wm{font-family:Giorgio;font-size:30px;letter-spacing:6px;color:#fff;margin-top:4px}
#card .wm span{color:var(--red)}
#card .hrt{width:150px;height:150px;flex:none;border-radius:34px;background:linear-gradient(180deg,#F0384D,#C8182C);display:flex;align-items:center;justify-content:center}
#card .hrt svg{width:96px;height:96px;fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
'''
body='''
<div id="h1" class="abs lane tt" style="top:900px"><div class="card g"><div class="lab">каждый год</div><div class="ttl">новогодняя<br>традиция</div></div></div>
<div id="s1" class="abs lane set" style="top:290px;column-gap:14px;flex-wrap:nowrap"></div>
<div id="c1" class="abs lane cc" style="top:890px"><span class="chip g strk"><span class="ic" data-ic="gift"></span>новогодний розыгрыш<span class="ln"></span></span></div>
<div id="c2" class="abs lane cc" style="top:980px"><span class="chip g"><span class="ic" data-ic="cross"></span>в этом году его не будет</span></div>
<div id="h2" class="abs lane tt" style="top:940px"><div class="card g"><div class="lab">в этом году мы решили</div><div class="ttl">нечто большее</div></div></div>
<div id="v1" class="abs lane cc" style="top:290px"><div class="vs g"><div class="row" id="v1a"><span class="ic" data-ic="tree"></span><b>одни</b>мечтают о подарке под ёлкой</div><div class="row" id="v1b"><span class="ic" data-ic="plate"></span><b>другие</b>просто накрыть стол</div></div></div>
<div id="v2" class="abs lane cc" style="top:290px"><div class="vs g"><div class="row" id="v2a"><span class="ic" data-ic="star"></span><b>одни</b>загадывают желание</div><div class="row" id="v2b"><span class="ic" data-ic="hand"></span><b>другие</b>надеются на помощь</div></div></div>
<div id="h3" class="abs lane tt" style="top:290px"><div class="card g"><div class="lab">стать для кого-то</div><div class="ttl">новогодним чудом</div></div></div>
<div id="b1" class="abs lane cc" style="top:955px"><div class="big g"><div class="n">100<span>%</span></div><div class="c"><div class="l">средств розыгрыша</div><div class="t">на благо-<br>творительность</div></div></div></div>
<div id="s2" class="abs lane set" style="top:290px;column-gap:14px;flex-wrap:nowrap"></div>
<div id="c3" class="abs lane cc" style="top:930px"><span class="chip g"><span class="ic" data-ic="heart"></span>благодаря вам · из года в год</span></div>
<div id="mon" class="abs lane cc" style="top:262px"><div class="mny g"><div class="ml">сумма розыгрыша</div><div class="mr"><span class="mn" id="mn">0</span></div><div class="mb" id="mb"></div></div></div>
<div id="cap" class="abs lane cc" style="top:1310px;height:70px"><div class="cp gd" id="cpi"></div></div>
<div id="card" class="abs g" style="top:930px">
  <div class="hrt">%HEART%</div>
  <div class="col"><div class="lab">вместе с вами</div><div class="t" style="font-size:60px">большие<br>добрые дела</div><div class="wm">KORZINKA</div></div>
</div>
'''
extra_ic='''Object.assign(IC,{
ticket:'<path d="M12 26h56v10a6 6 0 0 0 0 12v10H12V48a6 6 0 0 0 0-12z"/><path d="M46 26v32" stroke-dasharray="4 5"/>',
hand:'<path d="M10 52l14-10c4-3 9-3 13 0l7 5h12c3 0 4 4 1 6l-14 6H32"/><path d="M10 66l10-6h24l20-12c3-2 6 2 4 5L50 68H10"/>',
sun:'<circle cx="40" cy="40" r="13"/><path d="M40 12v8M40 60v8M12 40h8M60 40h8M20 20l6 6M54 54l6 6M20 60l6-6M54 26l6-6"/>',
care:'<path d="M40 58S22 47 22 35a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 12-18 23-18 23z"/><path d="M8 50l14 14h30"/>',
cross:'<path d="M22 22l36 36M58 22L22 58"/>'
});
'''
H='<svg viewBox="0 0 80 80"><path d="M40 64S12 48 12 30a14 14 0 0 1 28-6 14 14 0 0 1 28 6c0 18-28 34-28 34z"/></svg>'
rend='''
const S1=build($('s1'),176,130,58,[{ic:'gift',lb:'подарки',in:8.96},{ic:'ticket',lb:'розыгрыши',in:10.1},{ic:'star',lb:'желания',in:11.5},{ic:'heart',lb:'радость',in:12.9}]);
const S2=build($('s2'),200,130,58,[{ic:'sun',lb:'тепло',in:47.3},{ic:'care',lb:'забота',in:47.9},{ic:'star',lb:'надежда',in:49.15}]);
function rows(ids,ts,t){ids.forEach((id,i)=>{const e=$(id),p=eo((t-ts[i])/.4);e.style.opacity=t<ts[i]?0:p;e.style.transform=`translateX(${(1-p)*-30}px)`})}
const CAPS=[[[["каждый", 3.46], ["год", 4.18]], 3.46, 4.56], [[["преддверии", 4.56], ["нового", 5.28]], 4.56, 5.62], [[["года", 5.62], ["мы", 5.94]], 5.62, 6.16], [[["с", 6.16], ["вами", 6.28]], 6.16, 6.44], [[["соблюдали", 6.44], ["одну", 7.08]], 6.44, 7.4], [[["прекрасную", 7.4], ["традицию", 8.1]], 7.4, 8.72], [[["дарили", 8.72], ["подарки", 9.28]], 8.72, 10.06], [[["разыгрывали", 10.06], ["миллионы", 10.9]], 10.06, 11.54], [[["исполняли", 11.54], ["желания", 12.2]], 11.54, 12.78], [[["и", 12.78], ["разделяли", 12.94]], 12.78, 13.46], [[["радость", 13.46], ["победителей", 13.88]], 13.46, 14.56], [[["мы", 14.56], ["знаем", 14.88]], 14.56, 15.28], [[["что", 15.28], ["многие", 15.56]], 15.28, 15.94], [[["из", 15.94], ["вас", 16.22]], 15.94, 16.46], [[["с", 16.46], ["нетерпением", 16.6]], 16.46, 17.18], [[["ждут", 17.18], ["нашего", 17.64]], 17.18, 17.92], [[["новогоднего", 17.92], ["розыгрыша", 18.8]], 17.92, 19.48], [[["но", 19.48], ["в", 20.0]], 19.48, 20.1], [[["этом", 20.1], ["году", 20.3]], 20.1, 20.58], [[["его", 20.58], ["не", 21.02]], 20.58, 21.28], [[["будет", 21.28], ["потому", 21.54]], 21.28, 21.9], [[["что", 21.9], ["в", 22.26]], 21.9, 22.38], [[["этом", 22.38], ["году", 22.62]], 22.38, 22.88], [[["мы", 22.88], ["решили", 23.12]], 22.88, 23.46], [[["сделать", 23.46], ["нечто", 23.74]], 23.46, 24.28], [[["большее", 24.28], ["пока", 25.1]], 24.28, 25.34], [[["одни", 25.34], ["мечтают", 25.76]], 25.34, 26.34], [[["найти", 26.34], ["подарок", 26.58]], 26.34, 27.22], [[["под", 27.22], ["елкой", 27.34]], 27.22, 27.78], [[["другие", 27.78], ["мечтают", 28.16]], 27.78, 28.92], [[["просто", 28.92], ["накрыть", 29.18]], 28.92, 29.72], [[["новогодний", 29.72], ["стол", 30.38]], 29.72, 30.58], [[["пока", 30.58], ["одни", 31.24]], 30.58, 31.6], [[["загадывают", 31.6], ["желание", 32.16]], 31.6, 32.7], [[["другие", 32.7], ["надеются", 33.24]], 32.7, 33.92], [[["на", 33.92], ["помощь", 34.1]], 33.92, 34.94], [[["и", 34.94], ["мы", 34.94]], 34.94, 35.16], [[["поняли", 35.16], ["что", 35.56]], 35.16, 35.82], [[["в", 35.82], ["наших", 35.92]], 35.82, 36.14], [[["силах", 36.14], ["стать", 36.68]], 36.14, 36.86], [[["для", 36.86], ["кого-то", 37.08]], 36.86, 37.56], [[["настоящим", 37.56], ["новогодним", 38.34]], 37.56, 38.98], [[["чудом", 38.98], ["в", 39.44]], 38.98, 39.6], [[["этом", 39.6], ["году", 39.8]], 39.6, 40.06], [[["абсолютно", 40.06], ["все", 40.58]], 40.06, 40.98], [[["средства", 40.98], ["которые", 41.58]], 40.98, 41.94], [[["мы", 41.94], ["планировали", 42.26]], 41.94, 42.9], [[["выделить", 42.9], ["на", 43.32]], 42.9, 43.46], [[["розыгрыш", 43.46], ["мы", 43.98]], 43.46, 44.46], [[["направим", 44.46], ["на", 45.1]], 44.46, 45.44], [[["благотворительность", 45.44], ["чтобы", 46.38]], 45.44, 46.84], [[["подарить", 46.84], ["тепло", 47.4]], 46.84, 47.88], [[["заботу", 47.88], ["и", 48.86]], 47.88, 49.18], [[["надежду", 49.18], ["тем", 49.66]], 49.18, 49.88], [[["кто", 49.88], ["действительно", 50.18]], 49.88, 50.66], [[["в", 50.66], ["этом", 51.08]], 50.66, 51.28], [[["нуждается", 51.28], ["и", 51.8]], 51.28, 52.24], [[["все", 52.24], ["это", 52.42]], 52.24, 52.66], [[["благодаря", 52.66], ["вам", 53.28]], 52.66, 53.46], [[["каждому", 53.46], ["кто", 54.26]], 53.46, 54.48], [[["доверяет", 54.48], ["нам", 54.98]], 54.48, 55.3], [[["остается", 55.3], ["с", 56.02]], 55.3, 56.26], [[["нами", 56.26], ["из", 56.46]], 56.26, 56.8], [[["года", 56.8], ["в", 57.02]], 56.8, 57.24], [[["год", 57.24], ["ведь", 57.34]], 57.24, 57.88], [[["именно", 57.88], ["с", 58.26]], 57.88, 58.46], [[["вами", 58.46], ["мы", 58.76]], 58.46, 58.98], [[["можем", 58.98], ["делать", 59.22]], 58.98, 59.68], [[["большие", 59.68], ["добрые", 60.38]], 59.68, 60.92], [[["дела", 60.92]], 60.92, 61.46]];
function caption(t){const el=$('cap'),cp=$('cpi');const c=CAPS.find(c=>t>=c[1]-0.05&&t<c[2]);if(!c){setT(el,0);return}
 const p=eo((t-c[1]+0.05)/.18);setT(el,cl(p*1.5),(1-p)*14,.94+.06*p);
 const k=c[0].map(w=>w[0]+(t>=w[1]?1:0)).join(' ');if(cp.dataset.k!==k){cp.dataset.k=k;cp.innerHTML=c[0].map(w=>'<i class="'+(t>=w[1]?'hl':'')+'">'+w[0]+'</i>').join('')}}
function render(t){
  caption(t);
  {show($('mon'),t,40.1,46.5,40);const q=eo((t-40.3)/1.5);$('mb').style.transform=`scaleX(${cl(q)})`;const pk=t>40.3+1.5?1+.06*Math.exp(-(t-41.8)*6)*Math.sin(cl((t-41.8)*12,0,3.14)):1;$('mn').style.transform=`scale(${pk})`;const v=Math.round(2000000*cl(q)/1000)*1000;$('mn').textContent=String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ');}
  title($('h1'),t,4.05,8.9);
  runSet(S1,t,14.7);
  show($('c1'),t,17.55,21.65,40);
  {const q=eo((t-19.6)/.45);$('c1').querySelector('.ln').style.transform=`scaleX(${t<19.6?0:q})`;$('c1').firstChild.style.opacity=1-.35*(t<19.6?0:q)}
  show($('c2'),t,20.2,21.65,40);
  title($('h2'),t,22.85,25.2);
  show($('v1'),t,25.3,30.5,40); rows(['v1a','v1b'],[25.3,27.75],t);
  show($('v2'),t,30.6,35.0,40); rows(['v2a','v2b'],[30.6,32.7],t);
  title($('h3'),t,36.6,39.5);
  show($('b1'),t,40.05,46.55,40);
  runSet(S2,t,52.05);
  show($('c3'),t,52.25,57.15,40);
  { const a=57.3,p=(t-a)/.6; if(t<a) setT($('card'),0); else setT($('card'),cl(p*2),(1-eb(p))*200,.92+.08*eb(p));
    const k=$('card').querySelectorAll('.hrt,.col>*');k.forEach((e,i)=>{const q=(t-a-.15-i*.12)/.4;e.style.opacity=cl(q*1.5);e.style.transform=`translateY(${(1-eo(q))*20}px)`}) }
}
window.render=render;
if(location.hash==='#mask')document.body.classList.add('mask');
'''
js=js.replace('const svg=',extra_ic+'const svg=',1)
out=head+css+'</style></head><body>'+body.replace('%HEART%',H)+'<script>'+js+rend+'</script></body></html>'
open('reel/overlay.html','w').write(out)
