import numpy as np, subprocess
from numpy.fft import rfft,irfft,rfftfreq
import json
TM=json.load(open("kz/timing.json")); SR=48000; DUR=TM["total"]; N=int(SR*DUR); rng=np.random.default_rng(7)
def T(d): return np.arange(int(SR*d))/SR
mus=np.zeros(N); sfx=np.zeros(N)
def add(buf,sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); 
    if j>i: buf[i:j]+=sig[:j-i]*g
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
wr(mus,'qf2_mus.wav'); wr(sfx,'qf2_sfx.wav')
BPM=88; B=60/BPM
CHD=[[48,52,55],[45,48,52],[41,45,48],[43,47,50]]   # C Am F G
ARP=[[60,64,67,72],[57,60,64,69],[57,60,65,69],[55,59,62,67]]
cards=[(c['t0'],c['vo']) for c in TM['chapters']]
def incard(t): return any(a<=t<b for a,b in cards[1:])
t0=0.0; bi=0
while t0<DUR:
    c=bi%4; bar=4*B
    for m in CHD[c]: add(mus,pad(mid(m),bar+1.5),t0,.10)
    add(mus,pad(mid(CHD[c][0]-12),bar+1.5),t0,.15)
    for k in range(8):
        tk=t0+k*B/2
        if tk>=DUR: break
        sec=(bi//8)%3
        if k%2==0 or sec>0: add(mus,piano(mid(ARP[c][(k+bi)%4]),2.2),tk,.09 if k%2 else .12)
        if not incard(tk):
            if k%4==0: add(mus,pulse(),tk,.35)
            if k%2==1: add(mus,tick(),tk,.18)
    t0+=bar; bi+=1
# sfx
for a,b in cards[1:]:
    add(sfx,whoosh(.8),a-.35,.6); add(sfx,sub(),a+.05,.8); add(sfx,click(),a+.2,.5)
    add(sfx,whoosh(.6),b-.5,.35)
ch8=TM['chapters'][8]['sents']
for k in [1,4,8,12,14,16,19,21,24,27]: add(sfx,click(),ch8[k]['t']-.1,.5)
for c in TM['chapters']:
    for s in c['sents']:
        pass
fin=TM['chapters'][9]['sents']
add(sfx,chime(mid(84)),fin[1]['t'],.45); add(sfx,chime(mid(79)),fin[11]['t']+1.5,.45)
fo=int(SR*3.0); mus[-fo:]*=np.linspace(1,0,fo)
fi=int(SR*.05); mus[:fi]*=np.linspace(0,1,fi)
wr(mus,'kz/mus.wav'); wr(sfx,'kz/sfx.wav')
# voice
vo=np.zeros(N)
for c in TM['chapters']:
    raw=subprocess.run(['ffmpeg','-v','error','-i',f"kz/vo/c{c['i']}.mp3",'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    x=np.frombuffer(raw,dtype='<f4').astype(float); add(vo,x,c['vo'])
import wave
with wave.open('kz/vo.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(vo,-1,1)*32767).astype('<i2').tobytes())
print('ok',DUR)
