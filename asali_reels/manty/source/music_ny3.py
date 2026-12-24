# Original upbeat festive pop instrumental (different from music_ny.py): 112 BPM, F major,
# electric piano, walking bass, drums (kick/clap/hats), glockenspiel lead, brass stabs, strings.
import numpy as np, wave, sys
DUR = float(sys.argv[1]); OUT = sys.argv[2]
SR = 48000; BPM = 100; beat = 60 / BPM; bar = beat * 4
N = int(SR * (DUR + 2)); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(71)
def mtof(m): return 440 * 2 ** ((m + 2 - 69) / 12)
def put(sig, t, gl, gr):
    i = int(t * SR)
    if i >= N or i < 0: return
    n = min(len(sig), N - i); L[i:i+n] += sig[:n]*gl; R[i:i+n] += sig[:n]*gr
def T(d): return np.arange(int(d*SR))/SR
def epiano(m, d=.9, v=1.):
    tt = T(d); f = mtof(m)
    mod = 1.2*np.exp(-tt*5)*np.sin(2*np.pi*f*tt)
    s = np.sin(2*np.pi*f*tt + mod) + .25*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*4)
    return s*np.exp(-tt*2.6)*(1-np.exp(-tt*400))*v
def bass(m, d=.5, v=1.):
    tt = T(d); f = mtof(m)
    s = np.sin(2*np.pi*f*tt) + .5*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*8) + .2*np.sin(2*np.pi*3*f*tt)*np.exp(-tt*12)
    return np.tanh(1.4*s)*np.exp(-tt*3)*(1-np.exp(-tt*250))*np.clip((d-tt)/.03,0,1)*v
def glock(m, d=1.0, v=1.):
    tt = T(d); f = mtof(m)
    s = np.sin(2*np.pi*f*tt) + .4*np.sin(2*np.pi*2.76*f*tt)*np.exp(-tt*9) + .15*np.sin(2*np.pi*5.4*f*tt)*np.exp(-tt*14)
    return s*np.exp(-tt*4)*(1-np.exp(-tt*900))*v
def brass(ms, d=.28, v=1.):
    tt = T(d); s = 0
    for m in ms:
        f = mtof(m)
        for det in (-.004, .004):
            ph = (f*(1+det)*tt) % 1; s = s + (2*ph-1)
    # simple one-pole lowpass with opening envelope
    cut = .05 + .25*np.exp(-tt*10)
    y = np.zeros_like(tt); a = 0
    for i in range(len(tt)):
        a += cut[i]*(s[i]-a); y[i] = a
    env = np.clip(tt/.015,0,1)*np.exp(-tt*5)
    return y*env/len(ms)*v
def strings(ms, d):
    tt = T(d); s = 0
    for m in ms:
        for det in (-.005, 0, .005):
            s = s + np.sin(2*np.pi*mtof(m)*(1+det)*tt + 3*det*np.sin(2*np.pi*5*tt))
    env = np.clip(tt/.6,0,1)*np.clip((d-tt)/.5,0,1)
    return s*env/len(ms)/3
def kick(v=1.):
    tt = T(.35); f = 45 + 110*np.exp(-tt*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9)*v
def clap(v=1.):
    tt = T(.25); n = rng.standard_normal(len(tt))
    hp = np.diff(np.concatenate([[0], n]))
    env = np.exp(-tt*22) + .5*np.exp(-((tt-.012)*400)**2) + .4*np.exp(-((tt-.024)*400)**2)
    return hp*env*.5*v
def hat(v=1., d=.06):
    tt = T(d); n = rng.standard_normal(len(tt))
    return np.diff(np.concatenate([[0], n]))*np.exp(-tt*70)*.35*v
def shaker(v=1.):
    tt = T(.09); n = rng.standard_normal(len(tt))
    return np.diff(np.concatenate([[0], n]))*np.sin(np.pi*tt/.09)**2*.18*v
# F major: F  Dm  Bb  C  |  F  A7  Dm  Gm7-C7
prog = [(41,[65,69,72]),(38,[62,65,69]),(46,[62,65,70]),(48,[64,67,72]),
        (41,[65,69,72]),(45,[61,64,67]),(38,[62,65,69]),(43,[62,65,70])]
walk = {41:[41,45,48,50],38:[38,41,45,43],46:[46,50,53,48],48:[48,52,55,46],
        45:[45,49,52,47],43:[43,46,48,47]}
# glockenspiel melody (8 bars), (beat, midi, beats)
mel = [(0,77,.5),(.5,79,.5),(1,81,1),(2,84,1),(3,81,1),
       (4,82,1.5),(5.5,81,.5),(6,77,2),
       (8,79,.5),(8.5,81,.5),(9,82,1),(10,86,1),(11,84,1),
       (12,84,1),(13,81,.5),(13.5,79,.5),(14,76,2),
       (16,77,.5),(16.5,79,.5),(17,81,1),(18,84,1),(19,85,1),
       (20,86,1.5),(21.5,84,.5),(22,81,2),
       (24,82,1),(25,81,.5),(25.5,79,.5),(26,77,1),(27,79,1),
       (28,81,1),(29,79,1),(30,77,2)]
t0 = 0.0; k = 0
while t0 < DUR + 1:
    sec = k % 8; root, ch = prog[sec]
    put(strings([c-12 for c in ch], bar+.4), t0, .18, .2)
    wl = walk[root]
    for b in range(4):
        tb = t0 + b*beat
        put(bass(wl[b], beat*.9, .7), tb, .55, .55)
        put(kick(.8 if b in (0,2) else .0), tb, .5, .5)
        if b in (1,3): put(clap(.7), tb, .45, .5)
        put(epiano(ch[0]+12, .5, .22), tb+beat/2, .3, .45)
        put(epiano(ch[1]+12, .5, .22), tb+beat/2, .45, .3)
        put(epiano(ch[2]+12, .5, .18), tb+beat/2, .35, .35)
        for s in range(2):
            put(hat(.9 if s else .5), tb+s*beat/2, .25, .4)
        for s in range(4):
            put(shaker(1 if s % 2 else .6), tb+s*beat/4, .35, .2)
    if sec in (3, 7):
        put(brass([c+12 for c in ch], .3, .35), t0+3*beat, .4, .4)
        put(brass([c+12 for c in ch], .3, .35), t0+3.5*beat, .4, .4)
    base = sec*4
    for (o,m,l) in mel:
        if base <= o < base+4: put(glock(m, l*beat+.7, .55), t0+(o-base)*beat, .45, .55)
    t0 += bar; k += 1
x = np.stack([L, R], 1)[:int(DUR*SR)]
fade = np.ones(len(x)); fi=int(.4*SR); fo=int(1.5*SR)
fade[:fi]=np.linspace(0,1,fi); fade[-fo:]=np.linspace(1,0,fo); x*=fade[:,None]
x /= np.abs(x).max()/.9
w = wave.open(OUT,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
