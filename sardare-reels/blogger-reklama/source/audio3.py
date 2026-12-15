import numpy as np, subprocess
from numpy.fft import rfft,irfft,rfftfreq
import json
TM=json.load(open("../rl/timing3.json")); SR=48000; DUR=TM["total"]; N=int(SR*DUR); rng=np.random.default_rng(7)
def T(d): return np.arange(int(SR*d))/SR
mus=np.zeros(N); sfx=np.zeros(N)
def add(buf,sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); 
    if j>i: buf[i:j]+=sig[:j-i]*g
_add=add
def add(buf,sig,t,g=1.0): _add(buf,sig,t/1.5,g)
def lpf(x,fc):
    X=rfft(x); f=rfftfreq(len(x),1/SR); X*=1/(1+(f/fc)**4); return irfft(X,len(x))
def hpf(x,fc):
    X=rfft(x); f=rfftfreq(len(x),1/SR); X*=1/(1+(fc/np.maximum(f,1))**4); return irfft(X,len(x))
mid=lambda m:440*2**((m-69)/12)
def piano(f,d=3.0):
    t=T(d); s=sum((0.6**k)*np.sin(2*np.pi*f*(k+1)*t*(1+.0004*k))*np.exp(-t*(1.2+k*.9)) for k in range(6))
    return s*np.minimum(1,t/.005)
def pad(f,d):
    t=T(d); s=sum(np.sin(2*np.pi*f*(1+dt)*t+ph) for dt,ph in [(0,0),(.003,1),(-.003,2)])/3
    s+= .3*np.sin(2*np.pi*f*2*t); env=np.minimum(1,t/1.5)*np.minimum(1,(d-t)/1.5); return lpf(s,1800)*env
def sub(d=1.6):
    t=T(d); f=42+50*np.exp(-t*9); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.2)
def pulse():
    t=T(.35); f=50+40*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)
def tick():
    t=T(.03); return hpf(rng.standard_normal(len(t)),5000)*np.exp(-t*200)*.5
def whoosh(d=.7):
    t=T(d); n=rng.standard_normal(len(t)); env=np.sin(np.pi*t/d)**2.5; a=lpf(n,500); b=lpf(n,3500); w=t/d
    return (a*(1-w)+b*w)*env*.5
def riser(d):
    t=T(d); n=lpf(rng.standard_normal(len(t)),4000)*(t/d)**2.5*.35; s=np.sin(2*np.pi*np.cumsum(200+600*(t/d)**2)/SR)*(t/d)**3*.15; return n+s
def chime(f):
    t=T(2.5); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(2+k)) for k in (1,2.76,5.4))*.35
def click():
    t=T(.05); return (np.sin(2*np.pi*2200*t)*np.exp(-t*120)+hpf(rng.standard_normal(len(t)),3000)*np.exp(-t*150)*.3)*.5
def wr(x,fn):
    x=x/ (np.abs(x).max()+1e-9)*.9; import wave
    with wave.open(fn,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
BPM=96; B=60/BPM
CHD=[[45,48,52],[41,45,48],[48,52,55],[43,47,50]]   # Am F C G
ARP=[[57,60,64,69],[57,60,65,69],[60,64,67,72],[55,59,62,67]]
S=TM['chapters'][0]['sents']; cue=lambda k:S[k]['t']
t0=0.0; bi=0
while t0<DUR:
    c=bi%4; bar=4*B
    for m in CHD[c]: add(mus,pad(mid(m),bar+1.5),t0,.10)
    add(mus,pad(mid(CHD[c][0]-12),bar+1.5),t0,.15)
    for k in range(8):
        tk=t0+k*B/2
        if tk>=DUR: break
        add(mus,piano(mid(ARP[c][(k+bi)%4]),2.0),tk,.09 if k%2 else .12)
        if k%4==0: add(mus,pulse(),tk,.38)
        if k%2==1: add(mus,tick(),tk,.2)
    t0+=bar; bi+=1
for k in [1,2,3,4,7,8,9,11,12,13,15]: add(sfx,whoosh(.7),cue(k)-.5,.5)
for i in range(10): add(sfx,click(),cue(0)+.5+i*.24+.75,.25)
add(sfx,sub(),cue(0)+.5,.6)
add(sfx,click(),cue(1)+1.85,.5); add(sfx,click(),cue(1)+2.95,.5)
for d in [0,2.7,4.2]: add(sfx,click(),cue(2)+d+.05,.5)
for j in range(8): add(sfx,click(),cue(3)+.3+j*.4/2,.3)
for k,d in [(4,.3),(4,2.4),(4,3.3),(5,.4),(5,.9),(5,1.4),(6,.4),(6,1.8)]: add(sfx,click(),cue(k)+d,.5)
for j in range(40): add(sfx,tick(),cue(7)+.2+j*.058,.35)
add(sfx,click(),cue(8)+2.8,.5); add(sfx,click(),cue(8)+4,.5)
add(sfx,sub(),cue(9)+.65,.9); add(sfx,sub(),cue(10)+.1,.9); add(sfx,click(),cue(10)+.15,.7)
for d in [.3,1.1,1.6,2.2,2.6]: add(sfx,click(),cue(11)+d,.45)
for j in range(7): add(sfx,click(),cue(12)+.3+j*.2,.3)
add(sfx,click(),cue(12)+1.5,.6)
for j in range(12): add(sfx,tick(),cue(14)+.2+j*.22,.4)
add(sfx,chime(mid(81)),cue(15)+.1,.45); add(sfx,whoosh(.6),cue(16)-.3,.4); add(sfx,click(),cue(16)+.3,.5); add(sfx,chime(mid(88)),cue(16)+.35,.3); add(sfx,chime(mid(84)),cue(15)+1.8,.4)
fo=int(SR*2.5); mus[-fo:]*=np.linspace(1,0,fo)
wr(sfx,'../rl/sfx.wav'); print('ok')
