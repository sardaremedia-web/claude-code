import numpy as np, subprocess
SR=48000; DUR=55.0; N=int(SR*DUR)
rng=np.random.default_rng(2)
def T(d): return np.arange(int(SR*d))/SR
mus=np.zeros(N); sfx=np.zeros(N)
def add(buf,sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); 
    if j>i: buf[i:j]+=sig[:j-i]*g
def sq(f,d,duty=0.5,decay=0.0):
    t=T(d); ph=(f*t)%1; s=np.where(ph<duty,1.0,-1.0); env=np.exp(-t*decay) if decay else np.ones_like(t)
    rel=np.minimum(1,(d-t)/0.01); return s*env*rel
def tri(f,d):
    t=T(d); ph=(f*t)%1; return (4*np.abs(ph-0.5)-1)*np.minimum(1,(d-t)/0.01)
def noise(d,decay,step=1):
    n=rng.choice([-1.0,1.0],size=int(SR*d)//step+1).repeat(step)[:int(SR*d)]; return n*np.exp(-T(d)*decay)
mid=lambda m:440*2**((m-69)/12)
BPM=110; B=60/BPM; S16=B/4
prog=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]; bass=[33,29,36,31]
def kick():
    t=T(0.18); f=140*np.exp(-t*30)+45; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*14)
# intro hit + drone 0-3.45
add(mus,tri(mid(45),3.4)*0.5,0)
t0=3.45; bar=4*B; k=0
while t0<DUR-1:
    c=k%4; quiet = 31.15<=t0<40.75
    for st in range(16):
        ts=t0+st*S16
        if ts>=DUR-0.3: break
        # bass (triangle) 8ths
        if st%2==0: add(mus,tri(mid(bass[c]+(12 if st%8==4 else 0)),S16*1.9)*0.45,ts)
        # drums
        if st in (0,8) or (st==10 and not quiet): add(mus,kick()*0.8,ts)
        if st in (4,12) and not quiet and ts>8.6: add(mus,noise(0.12,25,4)*0.35,ts)
        if st%2==0 and ts>5: add(mus,noise(0.03,120,1)*0.18,ts)
        # arp lead (pulse 12.5%) from studio onwards
        if ts>8.6:
            notes=prog[c]+[prog[c][0]+12]
            m=notes[(st)%4]+12
            add(mus,sq(mid(m),S16*0.9,0.125,decay=10)*(0.10 if not quiet else 0.07),ts)
    # pad (50% square, soft) long chord
    if t0>16.45:
        for m in prog[c]: add(mus,sq(mid(m),bar*0.95,0.5,decay=0.6)*0.035,t0)
    t0+=bar; k+=1
fo=int(SR*2.5); mus[-fo:]*=np.linspace(1,0,fo)
# --- 8-bit SFX
def blip(f0,f1,d,duty=0.5): t=T(d); f=np.linspace(f0,f1,len(t)); ph=np.cumsum(f)/SR%1; return np.where(ph<duty,1.,-1.)*np.minimum(1,(d-t)/0.01)
def coin(): return np.concatenate([sq(mid(83),0.07,0.5),sq(mid(88),0.25,0.5,decay=8)])
def err(): return np.concatenate([sq(mid(45),0.12,0.25),np.zeros(int(SR*0.03)),sq(mid(40),0.25,0.25,decay=4)])
def sweep(): return blip(200,1800,0.3,0.25)*np.linspace(1,0.2,int(SR*0.3))
def down(): return blip(1500,150,0.3,0.25)*np.linspace(1,0.2,int(SR*0.3))
def tick(): return sq(1800,0.02,0.5,decay=150)
def arpup(): return np.concatenate([sq(mid(m),0.06,0.5) for m in [72,76,79,84,88,91]]+[sq(mid(96),0.3,0.5,decay=6)])
def boom(): return noise(0.5,6,40)*0.8
add(sfx,boom(),0.02,0.8)
for c in [3.45,8.6,31.15,40.75,48.95]: add(sfx,sweep(),c-0.3,0.6); add(sfx,down(),c,0.5)
for t in [4.2,4.75,5.4]: add(sfx,blip(400,900,0.08),t,0.5)
for t in [4.8,5.5,6.1]: add(sfx,noise(0.12,30,8),t,0.5)
add(sfx,coin(),7.3,0.6)
add(sfx,blip(300,700,0.08),12.0,0.5); add(sfx,err(),15.34,0.6)
for t in [16.45,26.35]: add(sfx,arpup()[:int(SR*0.4)],t,0.35)
for t in [17.9,19.75,26.45]: add(sfx,blip(300,700,0.08),t,0.45)
# footsteps
for t in np.arange(10.1,10.9,1/4): add(sfx,noise(0.04,80,16),t,0.35)
for t in np.arange(22.3,26.2,1/4): add(sfx,noise(0.04,80,16),t,0.25)
add(sfx,coin(),29.5,0.6)
add(sfx,blip(300,700,0.08),34.98,0.45); add(sfx,err(),37.0,0.55); add(sfx,coin(),39.8,0.6)
add(sfx,arpup(),45.3,0.5)
add(sfx,blip(300,700,0.08),49.1,0.45)
# phone ring 50.6-52.4
for t in np.arange(50.6,52.4,0.5):
    r=np.concatenate([sq(1200,0.04,0.5),sq(1600,0.04,0.5)]*3); add(sfx,r,t,0.18)
for i,ch in enumerate("8 705 277 48 29"):
    if ch!=' ': add(sfx,tick(),51.2+i/28,0.5)
add(sfx,coin(),52.6,0.5)
# typing ticks for headline type-ins
for t in [0.15,0.55,3.5,3.75,8.7,16.5,26.45,31.3,40.9,41.4,41.9]:
    for i in range(6): add(sfx,tick(),t+i/28,0.25)
# voice
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','assets/sv2.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32).astype(float)
voice=np.zeros(N); i=int(0.3*SR); voice[i:i+len(v)]=v[:N-i]
env=np.convolve(np.abs(voice),np.ones(int(SR*0.2))/(SR*0.2),'same')
duck=1-0.5*np.clip(env/(env.max()*0.25),0,1)
mus*=duck
rms=lambda x:np.sqrt(np.mean(x[np.abs(x)>1e-5]**2))
vr=rms(voice); mus*=vr/rms(mus)*10**(-15/20); sfx*=vr/rms(sfx)*10**(-9/20)
L=mus+sfx+voice; R_=mus*0.95+sfx+voice
# slight stereo: delay music right
R_[240:]+= (mus[:-240]-mus[240:])*0.0
mix=np.stack([L,R_],1); mix/=np.abs(mix).max()/0.9
mix.astype(np.float32).tofile('mix2.f32'); print('ok')
