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
.tt.cmp .card{padding:18px 40px 22px}.tt.cmp .lab{margin-bottom:8px}.tt.cmp .ttl{font-size:70px}
#card .wm{font-family:Giorgio;font-size:30px;letter-spacing:6px;color:#fff;margin-top:4px}
#card .wm span{color:var(--red)}
#card .hrt{width:150px;height:150px;flex:none;border-radius:34px;background:linear-gradient(180deg,#F0384D,#C8182C);display:flex;align-items:center;justify-content:center}
#card .hrt svg{width:96px;height:96px;fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
'''
body='''
<div id="h1" class="abs tt" style="top:893px;left:60px;width:500px"><div class="card g"><div class="lab">жыл сайын</div><div class="ttl">жаңа жылдық<br>дәстүр</div></div></div>
<div id="s1" class="abs lane set" style="top:290px;column-gap:14px;flex-wrap:nowrap"></div>
<div id="c1" class="abs lane cc" style="top:908px"><span class="chip g strk"><span class="ic" data-ic="gift"></span>жаңа жылдық ұтыс ойыны<span class="ln"></span></span></div>
<div id="c2" class="abs lane cc" style="top:998px"><span class="chip g"><span class="ic" data-ic="cross"></span>биыл ол болмайды</span></div>
<div id="h2" class="abs lane tt cmp" style="top:255px"><div class="card g"><div class="lab">биыл біз таңдадық</div><div class="ttl">маңызды іс</div></div></div>
<div id="v1" class="abs lane cc" style="top:290px"><div class="vs g"><div class="row" id="v1a"><span class="ic" data-ic="tree"></span><b>біреулер</b>шыршадан сыйлық күтеді</div><div class="row" id="v1b"><span class="ic" data-ic="plate"></span><b>енді біреулер</b>дастарқан армандайды</div></div></div>
<div id="v2" class="abs lane cc" style="top:290px"><div class="vs g"><div class="row" id="v2a"><span class="ic" data-ic="star"></span><b>біреулер</b>тілек тілейді</div><div class="row" id="v2b"><span class="ic" data-ic="hand"></span><b>енді біреулер</b>көмек күтеді</div></div></div>
<div id="h3" class="abs lane tt" style="top:290px"><div class="card g"><div class="lab">біреудің өміріне</div><div class="ttl">жаңа жылдық<br>ғажайып</div></div></div>
<div id="b1" class="abs lane cc" style="top:840px"><div class="big g"><div class="n">100<span>%</span></div><div class="c"><div class="l">ұтыс қаражаты</div><div class="t">қайырым-<br>дылыққа</div></div></div></div>
<div id="c4" class="abs lane cc" style="top:840px"><span class="chip g"><span class="ic" data-ic="hand"></span>мұқтаж жандарға көмек</span></div>
<div id="c3" class="abs lane cc" style="top:913px"><span class="chip g"><span class="ic" data-ic="heart"></span>сіздің де үлесіңіз бар</span></div>
<div id="c5" class="abs lane cc" style="top:913px"><span class="chip g"><span class="ic" data-ic="star"></span>әр тұтынушыға алғыс</span></div>
<div id="mon" class="abs lane cc" style="top:262px"><div class="mny g"><div class="ml">ұтыс ойынының қаражаты</div><div class="mr"><span class="mn" id="mn">0</span></div><div class="mb" id="mb"></div></div></div>
<div id="cap" class="abs lane cc" style="top:1310px;height:70px"><div class="cp gd" id="cpi"></div></div>
<div id="card" class="abs g" style="top:913px">
  <div class="hrt">%HEART%</div>
  <div class="col"><div class="lab">бірге</div><div class="t" style="font-size:56px">жүректерге<br>жылу сыйлайық</div><div class="wm">KORZINKA</div></div>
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
const S1=build($('s1'),176,130,58,[{ic:'gift',lb:'сыйлықтар',in:7.5},{ic:'ticket',lb:'миллиондар',in:8.5},{ic:'star',lb:'тілектер',in:9.8},{ic:'heart',lb:'қуаныш',in:11.4}]);
function rows(ids,ts,t){ids.forEach((id,i)=>{const e=$(id),p=eo((t-ts[i])/.4);e.style.opacity=t<ts[i]?0:p;e.style.transform=`translateX(${(1-p)*-30}px)`})}
const CAPS=[[[["жыл", 0.92], ["сайын", 1.56]], 0.92, 1.9], [[["жаңа", 1.9], ["жыл", 2.32]], 1.9, 2.56], [[["қарсаңында", 2.56], ["korzinka", 3.08]], 2.56, 3.76], [[["супермаркеті", 3.76], ["сіздермен", 4.52]], 3.76, 5.28], [[["дәстүрді", 5.28], ["жалғастырып", 6.04]], 5.28, 6.9], [[["келген", 6.9], ["сыйлықтар", 7.32]], 6.9, 7.88], [[["ойнатты", 7.88], ["миллиондар", 8.46]], 7.88, 9.1], [[["табыстады", 9.1], ["тілектерді", 9.76]], 9.1, 10.4], [[["орындап", 10.4], ["жеңімпаздардың", 10.9]], 10.4, 11.8], [[["қуанышына", 11.8], ["ортақ", 12.26]], 11.8, 12.62], [[["болды", 12.62], ["көпшілігіңіз", 13.08]], 12.62, 13.86], [[["жаңа", 13.86], ["жылдық", 14.28]], 13.86, 14.62], [[["ұтыс", 14.62], ["ойынын", 14.76]], 14.62, 15.2], [[["асыға", 15.2], ["күтіп", 15.6]], 15.2, 15.84], [[["жүргендеріңізді", 15.84], ["білеміз", 16.54]], 15.84, 16.96], [[["алайда", 16.96], ["биыл", 17.54]], 16.96, 18.18], [[["ұтыс", 18.18], ["болмайды", 18.4]], 18.18, 18.94], [[["өйткені", 18.94], ["биыл", 19.66]], 18.94, 19.88], [[["біз", 19.88]], 19.88, 20.18], [[["одан да", 20.18]], 20.18, 20.64], [[["маңызды", 20.64]], 20.64, 21.18], [[["одан да", 21.18]], 21.18, 21.7], [[["мағыналы", 21.7], ["іс", 22.58]], 21.7, 22.7], [[["жасауды", 22.7], ["жөн", 23.22]], 22.7, 23.54], [[["көрдік", 23.54], ["біреулер", 24.02]], 23.54, 24.44], [[["шыршасынан", 24.44], ["сыйлық", 25.04]], 24.44, 25.42], [[["табуды", 25.42], ["армандаса", 25.84]], 25.42, 26.36], [[["енді", 26.36], ["біреулер", 26.72]], 26.36, 27.2], [[["жаңа", 27.2]], 27.2, 27.46], [[["жылдық дастарқан", 27.46]], 27.46, 28.2], [[["жайсам", 28.2], ["деп", 28.62]], 28.2, 28.78], [[["армандайды", 28.78], ["біреулер", 29.32]], 28.78, 30.08], [[["тілек", 30.08], ["тілесе", 30.5]], 30.08, 31.04], [[["енді", 31.04], ["біреулер", 31.52]], 31.04, 31.98], [[["көмек", 31.98], ["күтеді", 32.26]], 31.98, 32.72], [[["сол", 32.72], ["кезде", 33.2]], 32.72, 33.42], [[["біз", 33.42], ["бір", 33.86]], 33.42, 34.2], [[["нәрсені", 34.2], ["түсіндік", 34.66]], 34.2, 35.1], [[["біреудің", 35.1], ["өміріне", 35.82]], 35.1, 36.12], [[["шынайы", 36.12], ["жаңа", 36.6]], 36.12, 36.84], [[["жылдық", 36.84], ["ғажайып", 37.26]], 36.84, 37.62], [[["сыйлау", 37.62], ["өз", 37.94]], 37.62, 38.52], [[["қолымызда", 38.52], ["биыл", 39.06]], 38.52, 39.64], [[["жаңа", 39.64], ["жылдық", 40.08]], 39.64, 40.48], [[["ұтыс", 40.48], ["ойынына", 40.6]], 40.48, 41.04], [[["жоспарлаған", 41.04], ["қаражатымызды", 41.74]], 41.04, 42.44], [[["қайырымдылыққа", 42.44], ["жұмсаймыз", 43.28]], 42.44, 43.96], [[["мұқтаж", 43.96], ["адамдарға", 44.52]], 43.96, 45.08], [[["көмек", 45.08], ["көрсету", 45.32]], 45.08, 45.64], [[["үшін", 45.64]], 45.64, 45.86], [[["шын мәнінде", 45.86]], 45.86, 46.28], [[["сіз", 46.28], ["бен", 46.84]], 46.28, 47.06], [[["біздің", 47.06], ["қолымызда", 47.58]], 47.06, 48.16], [[["бұл", 48.16]], 48.16, 48.38], [[["игі істің", 48.38]], 48.38, 48.92], [[["жүзеге", 48.92], ["асуына", 49.28]], 48.92, 49.6], [[["сіздердің де", 49.6]], 49.6, 50.24], [[["қосар", 50.24], ["үлестеріңіз", 50.64]], 50.24, 51.26], [[["бар", 51.26], ["korzinka-ны", 51.44]], 51.26, 52.24], [[["таңдап", 52.24], ["осы", 52.64]], 52.24, 53.08], [[["жерге", 53.08], ["сенім", 53.42]], 53.08, 53.7], [[["артқан", 53.7], ["әрбір", 54.02]], 53.7, 54.5], [[["тұтынушыға", 54.5], ["айтар", 55.12]], 54.5, 55.2], [[["алғысымыз", 55.2], ["шексіз", 55.74]], 55.2, 56.22], [[["korzinka", 56.22], ["жүректерге", 56.98]], 56.22, 57.98], [[["жылуды", 57.98], ["бірге", 58.74]], 57.98, 59.16], [[["сыйлайық", 59.16]], 59.16, 59.8]];
function caption(t){const el=$('cap'),cp=$('cpi');el.style.left=t<7.48?'60px':'140px';el.style.justifyContent=t<7.48?'flex-start':'center';const c=CAPS.find(c=>t>=c[1]-0.05&&t<c[2]);if(!c){setT(el,0);return}
 const p=eo((t-c[1]+0.05)/.18);setT(el,cl(p*1.5),(1-p)*14,.94+.06*p);
 const k=c[0].map(w=>w[0]+(t>=w[1]?1:0)).join(' ');if(cp.dataset.k!==k){cp.dataset.k=k;cp.innerHTML=c[0].map(w=>'<i class="'+(t>=w[1]?'hl':'')+'">'+w[0]+'</i>').join('')}}
function render(t){
  caption(t);
  {show($('mon'),t,39.3,43.95,40);const q=eo((t-39.45)/1.5);$('mb').style.transform=`scaleX(${cl(q)})`;const pk=t>39.45+1.5?1+.06*Math.exp(-(t-40.95)*6)*Math.sin(cl((t-40.95)*12,0,3.14)):1;$('mn').style.transform=`scale(${pk})`;const v=Math.round(2000000*cl(q)/1000)*1000;$('mn').textContent=String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ');}
  title($('h1'),t,0.9,7.4);
  runSet(S1,t,13.1);
  show($('c1'),t,14.6,19.1,40);
  {const q=eo((t-17.5)/.45);$('c1').querySelector('.ln').style.transform=`scaleX(${t<17.5?0:q})`;$('c1').firstChild.style.opacity=1-.35*(t<17.5?0:q)}
  show($('c2'),t,17.6,19.1,40);
  title($('h2'),t,20.2,24.0);
  show($('v1'),t,24.1,29.2,40); rows(['v1a','v1b'],[24.1,26.4],t);
  show($('v2'),t,29.3,33.8,40); rows(['v2a','v2b'],[29.3,31.0],t);
  title($('h3'),t,35.1,39.1);
  show($('b1'),t,40.5,43.95,40);
  show($('c4'),t,44.0,48.1,40);
  show($('c3'),t,48.3,51.35,40);
  show($('c5'),t,51.45,56.1,40);
  { const a=56.2,p=(t-a)/.6; if(t<a) setT($('card'),0); else setT($('card'),cl(p*2),(1-eb(p))*200,.92+.08*eb(p));
    const k=$('card').querySelectorAll('.hrt,.col>*');k.forEach((e,i)=>{const q=(t-a-.15-i*.12)/.4;e.style.opacity=cl(q*1.5);e.style.transform=`translateY(${(1-eo(q))*20}px)`}) }
}
window.render=render;
if(location.hash==='#mask')document.body.classList.add('mask');
'''
js=js.replace('const svg=',extra_ic+'const svg=',1)
out=head+css+'</style></head><body>'+body.replace('%HEART%',H)+'<script>'+js+rend+'</script></body></html>'
open('reel/overlay.html','w').write(out)
