# Original festive New Year instrumental, synthesized from scratch (no samples).
import numpy as np, wave, sys
DUR = float(sys.argv[1]); OUT = sys.argv[2]
SR = 48000; BPM = 128; beat = 60 / BPM; bar = beat * 4
N = int(SR * (DUR + 1)); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def put(sig, t, gl, gr):
    i = int(t * SR)
    if i >= N: return
    n = min(len(sig), N - i); L[i:i+n] += sig[:n]*gl; R[i:i+n] += sig[:n]*gr
def celesta(m, d=1.2, v=1.):
    tt = np.arange(int(d*SR))/SR; f = mtof(m)
    s = np.sin(2*np.pi*f*tt) + .35*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*6) + .18*np.sin(2*np.pi*4.02*f*tt)*np.exp(-tt*12)
    return s*np.exp(-tt*3.2)*(1-np.exp(-tt*500))*v
def bell(m, d=2.5, v=1.):
    tt = np.arange(int(d*SR))/SR; f = mtof(m)
    s = sum(a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt*k) for r,a,k in [(1,1,1.6),(2.76,.5,3),(5.4,.25,5),(8.9,.1,8)])
    return s*(1-np.exp(-tt*800))*v
def pluck(m, d=.4, v=1.):
    tt = np.arange(int(d*SR))/SR; f = mtof(m)
    s = np.sin(2*np.pi*f*tt) + .4*np.sin(2*np.pi*2*f*tt)
    return np.tanh(1.5*s)*np.exp(-tt*7)*(1-np.exp(-tt*300))*v
def pad(ms, d):
    tt = np.arange(int(d*SR))/SR
    s = sum(np.sin(2*np.pi*mtof(m)*tt*(1+det)) for m in ms for det in (-.003,.003))
    env = np.clip(tt/.4,0,1)*np.clip((d-tt)/.4,0,1)
    return s*env/len(ms)/2
_noise = rng.standard_normal(int(.12*SR))
def sleigh(v=1.):
    tt = np.arange(len(_noise))/SR
    hp = np.diff(np.concatenate([[0], _noise]))
    jing = hp*np.exp(-tt*35)
    for f in (5200, 6800, 8300): jing += .25*np.sin(2*np.pi*f*tt+rng.random()*6)*np.exp(-tt*40)
    return jing*v*.35
# progression (C major): C  Am  F  G  | C  Em  F  G
prog = [(48,[60,64,67]),(45,[57,60,64]),(41,[57,60,65]),(43,[55,59,62]),
        (48,[60,64,67]),(40,[55,59,64]),(41,[57,60,65]),(43,[55,59,62])]
# original melody, 8 bars, (beat offset, midi, length in beats)
mel = [(0,76,1),(1,79,1),(2,84,1.5),(3.5,83,.5),
       (4,81,1),(5,79,1),(6,76,2),
       (8,77,1),(9,81,1),(10,84,1),(11,81,1),
       (12,79,1.5),(13.5,77,.5),(14,79,2),
       (16,76,1),(17,79,1),(18,84,1.5),(19.5,86,.5),
       (20,83,1),(21,79,1),(22,76,2),
       (24,77,1),(25,81,1),(26,79,1),(27,77,1),
       (28,74,1),(29,76,1),(30,72,2)]
t0 = 0.0; k = 0
while t0 < DUR + 1:
    sec = k % 8; root, ch = prog[sec]; ts = t0
    put(pad(ch, bar+.3), ts, .22, .22)
    for b in range(4):
        put(pluck(root if b%2==0 else root+7, .45), ts+b*beat, .55, .5)
        put(celesta(ch[b%3]+12, .6, .25), ts+b*beat+beat/2, .3, .45)
    for e in range(8):
        put(sleigh(1 if e%2 else .6), ts+e*beat/2, .45, .6)
    if (k//8) >= 0:
        base = (k % 8)*4
        for (o,m,l) in mel:
            if base <= o < base+4: put(celesta(m, l*beat+.8, .8), t0+(o-base)*beat, .6, .5)
    if sec == 0: put(bell(84, 2.5, .25), ts, .4, .4)
    t0 += bar; k += 1
x = np.stack([L, R], 1)[:int(DUR*SR)]
fade = np.ones(len(x)); fi=int(.6*SR); fo=int(1.5*SR)
fade[:fi]=np.linspace(0,1,fi); fade[-fo:]=np.linspace(1,0,fo); x*=fade[:,None]
x /= np.abs(x).max()/.9
w = wave.open(OUT,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
