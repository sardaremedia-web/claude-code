import json,re,numpy as np,soundfile as sf
CAP=0.24;OFF=0.45
sil=[tuple(map(float,l.split())) for l in open('sil.txt')]
rem=[(s+CAP/2,s+d-CAP/2) for s,d in sil if d>CAP]
x,sr=sf.read('vo_end.wav');
if x.ndim>1:x=x.mean(1)
keep=[];p=0
for a,b in rem: keep.append((p,a)); p=b
keep.append((p,len(x)/sr))
segs=[]
for a,b in keep:
    seg=x[int(a*sr):int(b*sr)].copy(); n=min(int(.005*sr),len(seg)//2)
    if n>0: seg[:n]*=np.linspace(0,1,n); seg[-n:]*=np.linspace(1,0,n)
    segs.append(seg)
y=np.concatenate(segs); sf.write('vo_3m.wav',y,sr)
def f(t):
    tv=t-OFF; sh=0
    for a,b in rem:
        if tv>=b: sh+=b-a
        elif tv>a: sh+=tv-a
    return round(t-sh,3)
T=json.load(open('timing_end.json'))
for s in T['chapters'][0]['sents']:
    s['t']=f(s['t']); s['e']=f(s['e'])
    if 'ch' in s: s['ch']=[[c,f(v)] for c,v in s['ch']]
S=T['chapters'][0]['sents']
T['total']=round(S[46]['t']+7.6,2)
json.dump(T,open('timing_3m.json','w'),ensure_ascii=False)
print('voice',len(y)/sr,'cue46',S[46]['t'],'e',S[46]['e'],'total',T['total'],'removed',sum(b-a for a,b in rem))
# check element visibility
h=open('../build/blv_end.html').read()
cue=lambda k:S[k]['t'] if k<len(S) else T['total']
for m in re.finditer(r'data-a="(\d+)"([^>]*)',h):
    a=int(m.group(1));r=m.group(2)
    d=re.search(r'data-d="([\d.]+)"',r);xx=re.search(r'data-x="(\d+)"',r)
    if d and xx:
        d=float(d.group(1));xk=int(xx.group(1))
        if cue(a)+d+0.6>cue(xk): print('TIGHT',a,d,xk,round(cue(xk)-cue(a),2),r[:80])
