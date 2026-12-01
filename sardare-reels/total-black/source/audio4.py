import numpy as np, subprocess, json
SR=48000; DUR=53.0; N=int(SR*DUR)
rng=np.random.default_rng(1)
def T(d): return np.arange(int(SR*d))/SR
mus=np.zeros((N,2)); sfx=np.zeros((N,2))
def add(buf,sig,t,gain=1.0,pan=0.0):
    i=int(t*SR); 
    if sig.ndim==1: sig=np.stack([sig*(1-pan)**.5*1.0, sig*(1+pan)**.5*1.0],1)/1.414*1.414/ np.sqrt(2)*np.sqrt(2)
    j=min(N,i+len(sig)); buf[i:j]+=sig[:j-i]*gain
def lp(x,a):  # one-pole lowpass, a in (0,1)
    y=np.empty_like(x); s=0.
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def lpf(x,fc):
    from numpy.fft import rfft,irfft,rfftfreq
    X=rfft(x); f=rfftfreq(len(x),1/SR); X*=1/(1+(f/fc)**4); return irfft(X,len(x))
def hpf(x,fc):
    from numpy.fft import rfft,irfft,rfftfreq
    X=rfft(x); f=rfftfreq(len(x),1/SR); X*=1/(1+(fc/np.maximum(f,1))**4); return irfft(X,len(x))
# ---------- MUSIC
BPM=100; B=60/BPM
def kick():
    t=T(0.5); f=45+120*np.exp(-t*30); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*7)*1.0 + 0.3*np.sin(ph*2)*np.exp(-t*25)
def hat(open_=False):
    t=T(0.25 if open_ else 0.06); n=hpf(rng.standard_normal(len(t)),7000)
    return n*np.exp(-t*(15 if open_ else 70))*0.25
def snare():
    t=T(0.3); n=hpf(rng.standard_normal(len(t)),1500)*np.exp(-t*18)*0.4
    return n+0.3*np.sin(2*np.pi*190*t)*np.exp(-t*30)
def note(f,d,bright=1.0):
    t=T(d); s=sum((1/k)*np.sin(2*np.pi*f*k*t*(1+0.002*(k%2)))*np.exp(-t*k*0.6/bright) for k in range(1,7))
    env=np.minimum(1,t/0.4)*np.minimum(1,(d-t)/0.6); return s*env
def pluck(f,d=0.5):
    t=T(d); s=sum((1/k)*np.sin(2*np.pi*f*k*t) for k in range(1,5))*np.exp(-t*9)
    return s*np.minimum(1,t/0.004)
mid=lambda m:440*2**((m-69)/12)
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]  # Am F C G
bass=[45,41,36,43]
bar=4*B
start=5.6
# intro (0-2.62): low drone + tick
add(mus,note(mid(45),5.7,0.5)*0.5,0)
for k in range(9): add(mus,kick()*0.3,0.3+k*0.6)
t0=start; bi=0
while t0<DUR-0.5:
    c=bi%4; section_cta = t0>=45.1
    dur=min(bar,DUR-t0)
    for m in chords[c]: add(mus,note(mid(m),dur+0.3,0.7 if not section_cta else 1.4)*0.10,t0,pan=0.0)
    add(mus,note(mid(bass[c]),dur,0.3)*0.35,t0)
    for b in range(4):
        tb=t0+b*B
        if tb>=DUR: break
        quiet = 23.5<=tb<31.15   # wedding: softer, no kick on 2/4
        add(mus,kick()*(0.55 if not quiet else 0.35),tb)
        if b in (1,3) and not quiet and tb>12.6: add(mus,snare()*0.5,tb)
        for h in range(2):
            th=tb+h*B/2
            if th<DUR-0.1 and t0>4: add(mus,hat(h==1 and b==3)*(0.6),th,pan=0.3)
        # arp
        if tb>12.6:
            ar=chords[c]+[chords[c][0]+12]
            for h in range(2):
                th=tb+h*B/2
                if th<DUR-0.5: add(mus,pluck(mid(ar[(b*2+h)%4]+12))*0.07,th,pan=-0.3)
    t0+=bar; bi+=1
# fade out end
fo=int(SR*3); mus[-fo:]*=np.linspace(1,0,fo)[:,None]
# ---------- SFX
def whoosh(d=0.6,up=True):
    t=T(d); n=rng.standard_normal(len(t)); env=np.sin(np.pi*t/d)**2
    x=bandsweep(n, 300, 4000 if up else 600, d); return x*env*0.6
def bandsweep(n,f0,f1,d):
    # crude: mix lowpassed versions over time
    a=lpf(n,f0); b=lpf(n,f1); w=np.linspace(0,1,len(n)); return a*(1-w)+b*w
def impact():
    t=T(1.2); f=38+80*np.exp(-t*12); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3)
    n=lpf(rng.standard_normal(len(t)),1200)*np.exp(-t*10)*0.5; return (s+n)*0.9
def popsnd():
    t=T(0.12); f=900-600*t/0.12; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*35)*0.5
def ding(f=1320):
    t=T(0.9); return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*1.5*t))*np.exp(-t*5)*0.25
def buzz():
    t=T(0.35); s=np.sign(np.sin(2*np.pi*110*t))*0.25+np.sign(np.sin(2*np.pi*116*t))*0.2
    return lpf(s,2500)*np.minimum(1,(0.35-t)/0.05)*0.6
def tick():
    t=T(0.03); return hpf(rng.standard_normal(len(t)),3000)*np.exp(-t*200)*0.35
def riser(d=0.7):
    t=T(d); f=200+2000*(t/d)**2; return np.sin(2*np.pi*np.cumsum(f)/SR)*(t/d)**2*0.15 + lpf(rng.standard_normal(len(t)),3000)*(t/d)**3*0.3
def swish():
    t=T(0.18); return hpf(rng.standard_normal(len(t)),2500)*np.sin(np.pi*t/0.18)*0.35
add(sfx,impact(),0.03,0.7)
add(sfx,popsnd(),0.15,0.7); add(sfx,impact(),0.9,0.5); add(sfx,whoosh(0.4),0.75,0.5)
for tt in [1.2,1.85,2.5]: add(sfx,tick(),tt,0.8)
add(sfx,ding(1568),3.15,0.8)
for tt in [5.6,12.6,23.5,31.15,37.85,40.0,41.2,42.4,45.1]: add(sfx,whoosh(0.45),tt-0.22,0.8); add(sfx,swish(),tt,0.6)
add(sfx,impact(),5.7,0.7)
add(sfx,buzz()[:int(0.18*48000)],9.05,0.6); add(sfx,ding(1320),9.9,0.8)
add(sfx,popsnd(),11.2,0.6)
for k in range(3): add(sfx,popsnd(),11.5+k*0.18,0.5)
add(sfx,impact(),12.65,0.5); add(sfx,popsnd(),14.15,0.6)
for tt in [14.4,14.55,14.7]: add(sfx,popsnd(),tt,0.5)
add(sfx,riser(0.6),15.7,0.5); add(sfx,popsnd(),16.6,0.6)
add(sfx,popsnd(),18.9,0.6); add(sfx,ding(1568),20.46,0.7); add(sfx,ding(1760),22.36,0.8)
add(sfx,impact(),25.3,0.6); add(sfx,popsnd(),26.4,0.5); add(sfx,popsnd(),26.9,0.5)
add(sfx,popsnd(),28.42,0.6); add(sfx,ding(1320),29.2,0.6); add(sfx,ding(1568),29.8,0.6)
add(sfx,popsnd(),31.6,0.6); add(sfx,buzz()[:int(0.2*48000)],34.2,0.5); add(sfx,ding(1568),35.4,0.7)
add(sfx,riser(0.6),37.6,0.7); add(sfx,impact(),38.2,0.8)
add(sfx,impact(),42.6,0.6)
add(sfx,popsnd(),45.3,0.6); add(sfx,popsnd(),46.0,0.6); add(sfx,popsnd(),46.15,0.6)
for tt in [48.4,48.9,49.4]:
    for k in range(6): add(sfx,tick(),tt+k*0.04,0.6)
add(sfx,ding(1760),48.6,0.7)
# ---------- VOICE
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','assets/n2.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32).astype(float)
voice=np.zeros(N); i=int(0.3*SR); voice[i:i+len(v)]=v[:N-i]
# sidechain duck
env=np.abs(voice); win=int(SR*0.15); env=np.convolve(env,np.ones(win)/win,'same'); env=lp(env[::48],0.05).repeat(48)[:N]
duck=1-0.55*np.clip(env/ (env.max()*0.25),0,1)
mus*= duck[:,None]
def rms(x): return np.sqrt(np.mean(x**2))
vr=rms(voice[voice!=0]); mr=rms(mus)
mus*= (vr/mr)*10**(-14/20)   # music ~14 dB below voice
sfx*= (vr/ max(rms(sfx[np.abs(sfx).sum(1)>1e-4]),1e-9))*10**(-6/20)
mix=mus+sfx+voice[:,None]
mix/= np.abs(mix).max()/0.89
mix.astype(np.float32).tofile('mix4.f32')
mus.astype(np.float32).tofile('music4.f32')
print('ok')
