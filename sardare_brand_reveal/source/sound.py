import numpy as np, wave
SR=48000; D=11.0; N=int(SR*D); L=np.zeros(N); R=np.zeros(N); rnd=np.random.default_rng(1)
def add(sig,t,g=1.0,pan=0.0):
    i=int(t*SR); n=min(len(sig),N-i)
    if n<=0: return
    L[i:i+n]+=sig[:n]*g*(1-max(0,pan)); R[i:i+n]+=sig[:n]*g*(1+min(0,pan))
def tt(d): return np.arange(int(d*SR))/SR
def lp(x,a):  # one-pole lowpass, a in 0..1 (array or scalar)
    y=np.zeros_like(x); s=0.0; a=np.broadcast_to(a,x.shape)
    for i in range(len(x)): s+=a[i]*(x[i]-s); y[i]=s
    return y
def kick(g=1):
    t=tt(.45); f=48+90*np.exp(-t*30); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*7)*g
def hat():
    t=tt(.08); n=rnd.standard_normal(len(t)); n=n-lp(n,.5); return n*np.exp(-t*60)*.25
def whoosh(d,up=True):
    t=tt(d); n=rnd.standard_normal(len(t)); env=np.sin(np.pi*t/d)**2
    a=np.linspace(.02,.35,len(t)) if up else np.linspace(.35,.02,len(t))
    return lp(n,a)*env*.9
def impact(g=1,tail=1.6):
    t=tt(tail); sub=np.sin(2*np.pi*np.cumsum(38+60*np.exp(-t*12))/SR)*np.exp(-t*2.5)
    n=lp(rnd.standard_normal(len(t)),.25)*np.exp(-t*9)
    return (sub*.9+n*.6)*g
def ping(f,d=1.2,g=.3):
    t=tt(d); return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*4)*g
def riser(d):
    t=tt(d); n=lp(rnd.standard_normal(len(t)),np.linspace(.01,.4,len(t)))
    tone=np.sin(2*np.pi*np.cumsum(np.linspace(200,900,len(t)))/SR)*.15
    return (n+tone)*(t/d)**2
def tick(): t=tt(.03); return np.sin(2*np.pi*3200*t)*np.exp(-t*200)*.18
# pad drone (D minor-ish), filtered saws
t=tt(D); pad=np.zeros(len(t))
for f in [73.42,110.0,146.83,174.61]:
    pad+=((t*f)%1*2-1)+((t*f*1.004)%1*2-1)
pad=lp(pad,.02)*.12; env=np.clip(t/1.0,0,1)*np.clip((D-t)/0.6,0,1)
env*=np.where(t<9.2,0.8,1.0)
add(pad*env,0)
add(riser(1.0),0.25,.5); add(whoosh(.7),.55,.5,-.3); add(impact(.5),1.25)
add(whoosh(.35),1.65,.9,.3); add(impact(.9),2.0)
for i in range(4): add(tick()*2,2.0+.12*i+.3,1,(-1)**i*.4)
add(impact(.7),2.5); add(ping(587.3),2.5,.6)
for b in np.arange(2.5,9.0,0.5): add(kick(.75),b)
for b in np.arange(3.0,9.0,0.5): add(hat(),b+.25,1,.2)
add(whoosh(.5),3.05,.6,-.4); add(whoosh(.5),3.25,.6,.4)
add(whoosh(.6,False),4.1,.3)
add(whoosh(.45),4.95,.7); 
for i in range(7):  # flicker buzz
    add(np.sin(2*np.pi*120*tt(.02))*.3,5.45+i*.035)
add(impact(.6),5.7); add(ping(440,1.5,.25),5.7,1,-.2)
add(whoosh(.5),7.25,.8,.3)
for i,d in enumerate([0,.08,.16]): add(ping(880*(1.25**i),.4,.25),7.62+d,1,(i-1)*.5)
add(riser(.55),8.65,.8)
add(impact(1.3,2.0),9.2); add(ping(293.66,2.0,.5),9.2); add(ping(440,2.0,.3),9.2)
for i in range(18): add(tick(),9.55+i*.06,1,((i%3)-1)*.3)
# simple stereo reverb-ish
def verb(x):
    y=x.copy()
    for d,g in [(0.031,.35),(0.047,.3),(0.071,.25),(0.113,.2),(0.167,.15)]:
        k=int(d*SR); y[k:]+=x[:-k]*g
    return y
L=verb(L); R=verb(R[::1])
m=max(np.abs(L).max(),np.abs(R).max()); L/=m/0.89; R/=m/0.89
L=np.tanh(L*1.2)/np.tanh(1.2); R=np.tanh(R*1.2)/np.tanh(1.2)
fade=np.clip((N-np.arange(N))/(SR*.3),0,1); L*=fade; R*=fade
a=(np.stack([L,R],1)*32767*0.95).astype(np.int16)
w=wave.open('sound.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
