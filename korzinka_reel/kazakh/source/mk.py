import json,re
s=open('gen.py').read()
L=s.split('\n')
def rep(prefix,new):
  global L
  idx=[i for i,l in enumerate(L) if l.startswith(prefix)];assert len(idx)==1,prefix;L[idx[0]]=new
rep('<div id="h1"','<div id="h1" class="abs tt" style="top:893px;left:60px;width:500px"><div class="card g"><div class="lab">жыл сайын</div><div class="ttl">жаңа жылдық<br>дәстүр</div></div></div>')
rep('<div id="c1"','<div id="c1" class="abs lane cc" style="top:908px"><span class="chip g strk"><span class="ic" data-ic="gift"></span>жаңа жылдық ұтыс ойыны<span class="ln"></span></span></div>')
rep('<div id="c2"','<div id="c2" class="abs lane cc" style="top:998px"><span class="chip g"><span class="ic" data-ic="cross"></span>биыл ол болмайды</span></div>')
rep('<div id="h2"','<div id="h2" class="abs lane tt cmp" style="top:255px"><div class="card g"><div class="lab">биыл біз таңдадық</div><div class="ttl">маңызды іс</div></div></div>')
rep('<div id="v1"','<div id="v1" class="abs lane cc" style="top:290px"><div class="vs g"><div class="row" id="v1a"><span class="ic" data-ic="tree"></span><b>біреулер</b>шыршадан сыйлық күтеді</div><div class="row" id="v1b"><span class="ic" data-ic="plate"></span><b>енді біреулер</b>дастарқан армандайды</div></div></div>')
rep('<div id="v2"','<div id="v2" class="abs lane cc" style="top:290px"><div class="vs g"><div class="row" id="v2a"><span class="ic" data-ic="star"></span><b>біреулер</b>тілек тілейді</div><div class="row" id="v2b"><span class="ic" data-ic="hand"></span><b>енді біреулер</b>көмек күтеді</div></div></div>')
rep('<div id="h3"','<div id="h3" class="abs lane tt" style="top:290px"><div class="card g"><div class="lab">біреудің өміріне</div><div class="ttl">жаңа жылдық<br>ғажайып</div></div></div>')
rep('<div id="b1"','<div id="b1" class="abs lane cc" style="top:840px"><div class="big g"><div class="n">100<span>%</span></div><div class="c"><div class="l">ұтыс қаражаты</div><div class="t">қайырым-<br>дылыққа</div></div></div></div>')
rep('<div id="s2"','<div id="c4" class="abs lane cc" style="top:840px"><span class="chip g"><span class="ic" data-ic="hand"></span>мұқтаж жандарға көмек</span></div>')
rep('<div id="c3"','<div id="c3" class="abs lane cc" style="top:913px"><span class="chip g"><span class="ic" data-ic="heart"></span>сіздің де үлесіңіз бар</span></div>\n<div id="c5" class="abs lane cc" style="top:913px"><span class="chip g"><span class="ic" data-ic="star"></span>әр тұтынушыға алғыс</span></div>')
s='\n'.join(L)
s=s.replace('<div class="ml">сумма розыгрыша</div>','<div class="ml">ұтыс ойынының қаражаты</div>')
s=s.replace('id="card" class="abs g" style="top:930px"','id="card" class="abs g" style="top:913px"')
s=re.sub(r'<div class="col"><div class="lab">вместе с вами</div><div class="t" style="font-size:60px">большие<br>добрые дела</div>','<div class="col"><div class="lab">бірге</div><div class="t" style="font-size:56px">жүректерге<br>жылу сыйлайық</div>',s)
assert 'жылу сыйлайық' in s
s=s.replace("#card .wm{",".tt.cmp .card{padding:18px 40px 22px}.tt.cmp .lab{margin-bottom:8px}.tt.cmp .ttl{font-size:70px}\n#card .wm{",1)
s=re.sub(r"const S1=build.*","const S1=build($('s1'),176,130,58,[{ic:'gift',lb:'сыйлықтар',in:7.5},{ic:'ticket',lb:'миллиондар',in:8.5},{ic:'star',lb:'тілектер',in:9.8},{ic:'heart',lb:'қуаныш',in:11.4}]);",s)
s=re.sub(r"const S2=build.*\n","",s)
# captions
W=json.load(open('words_fix.json'))
ch=[];cur=[];n=0
for w in W:
  t=w['w'].strip().strip('.,').lower(); k=len(t.split())
  if cur and (n+k>2 or w['s']-cur[-1]['e']>0.3): ch.append(cur);cur=[];n=0
  cur.append({'w':t,'s':w['s'],'e':w['e']});n+=k
ch.append(cur)
caps=[[[[x['w'],round(x['s'],2)] for x in c], round(c[0]['s'],2), round(c[-1]['e'],2)] for c in ch]
for k in range(len(caps)-1):
  nxt=caps[k+1][1];caps[k][2]=nxt if nxt-caps[k][2]<0.5 else caps[k][2]+.2
caps[-1][2]=59.8
s=re.sub(r"const CAPS=.*;\n","const CAPS="+json.dumps(caps,ensure_ascii=False).replace('\\','\\\\')+";\n",s,count=1)
s=s.replace("const c=CAPS.find(","el.style.left=t<7.48?'60px':'140px';el.style.justifyContent=t<7.48?'flex-start':'center';const c=CAPS.find(",1)
# render timings
i=s.index("function render(t){");j=s.index("{ const a=57.3")
body=s[i:j]
mon=re.search(r"\{show\(\$\('mon'\).*\n",body).group(0)
mon=mon.replace("40.1,46.5","39.3,43.95").replace("40.3","39.45").replace("41.8","40.95")
new='''function render(t){
  caption(t);
  '''+mon+'''  title($('h1'),t,0.9,7.4);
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
  '''
s=s[:i]+new+s[j:].replace("const a=57.3","const a=56.2",1)
open('gen19.py','w').write(s)
