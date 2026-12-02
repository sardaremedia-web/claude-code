import numpy as np, subprocess
from numpy.fft import rfft,irfft,rfftfreq
SR=48000; DUR=43.8; N=int(SR*DUR); rng=np.random.default_rng(7)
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
BPM=78; B=60/BPM
# progression Dm Bb F C (D minor, cinematic)
CH=[[50,53,57],[46,50,53],[53,57,60],[48,52,55]]
ARP=[[62,65,69,74],[58,62,65,70],[60,65,69,72],[60,64,67,72]]
t0=0.0; bi=0
while t0<DUR:
    c=bi%4; bar=4*B
    for m in CH[c]: add(mus,pad(mid(m),bar+1.5),t0,.12)
    add(mus,pad(mid(CH[c][0]-12),bar+1.5),t0,.18)
    for k in range(8):
        tk=t0+k*B/2
        if tk>=DUR: break
        if (tk<21.0 and k%2==0) or tk>=6.9 or tk<3:
            add(mus,piano(mid(ARP[c][k%4]),2.5),tk,.12 if tk<36 else .14)
        if 6.9<=tk<38.8 and k%2==0: add(mus,pulse(),tk,.55 if k%4==0 else .3)
        if 23.7<=tk<37 : add(mus,tick(),tk+B/4,.35)
    t0+=bar; bi+=1
# hits / transitions
for tt,g in [(0.0,.9),(1.24,.6),(5.28,.7),(21.0,1.0),(35.07,.8),(38.77,.9)]: add(sfx,sub(),tt,g)
for tt in [6.75,9.0,13.8,17.77,23.55,31.75,34.92,38.62]: add(sfx,whoosh(),tt,.55)
add(sfx,riser(1.4),19.6,1.0)
for tt in [26.28,27.24,28.12,29.17]: add(sfx,click(),tt,.6)
add(sfx,chime(mid(86)),30.84,.6); add(sfx,chime(mid(81)),41.4,.45)
for i in range(5): add(sfx,click(),35.65+i*.3,.35)
fo=int(SR*1.8); mus[-fo:]*=np.linspace(1,0,fo)
fi=int(SR*.05); mus[:fi]*=np.linspace(0,1,fi)
def wr(x,fn):
    x=x/ (np.abs(x).max()+1e-9)*.9; import wave
    with wave.open(fn,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
wr(mus,'qf2_mus.wav'); wr(sfx,'qf2_sfx.wav')
