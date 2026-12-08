# Original cozy lo-fi/pop instrumental, synthesized from scratch (no samples).
import numpy as np, wave
SR = 48000; DUR = 187.0; BPM = 96
beat = 60 / BPM; bar = beat * 4
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(3)

def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def put(sig, t, gl, gr):
    i = int(t * SR)
    if i >= N: return
    n = min(len(sig), N - i); L[i:i+n] += sig[:n] * gl; R[i:i+n] += sig[:n] * gr

def rhodes(m, d=2.2, vel=1.0):
    tt = np.arange(int(d * SR)) / SR; f = mtof(m)
    idx = 1.8 * np.exp(-tt * 6) + .3
    s = np.sin(2*np.pi*f*tt + idx*np.sin(2*np.pi*f*tt)) + .25*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*4)
    env = (1 - np.exp(-tt * 400)) * np.exp(-tt * 1.4)
    trem = 1 + .12 * np.sin(2*np.pi*4.5*tt)
    return s * env * trem * vel

def bass(m, d):
    tt = np.arange(int(d * SR)) / SR; f = mtof(m)
    s = np.sin(2*np.pi*f*tt) + .3*np.sin(2*np.pi*2*f*tt) + .1*np.sin(2*np.pi*3*f*tt)
    env = (1 - np.exp(-tt * 300)) * np.exp(-tt * 1.8) * np.clip((d - tt) / .03, 0, 1)
    return np.tanh(1.4 * s) * env

def kick():
    tt = np.arange(int(.35 * SR)) / SR
    f = 45 + 80 * np.exp(-tt * 30); ph = 2*np.pi*np.cumsum(f)/SR
    return np.sin(ph) * np.exp(-tt * 9)

def lp(x, a):
    y = np.zeros_like(x); s = 0
    for k in range(len(x)): s += a * (x[k] - s); y[k] = s
    return y
SN = None
def snare():
    global SN
    if SN is None:
        tt = np.arange(int(.25 * SR)) / SR
        nz = rng.standard_normal(len(tt)); nz = nz - lp(nz, .08)
        SN = (nz * .55 * np.exp(-tt * 22) + np.sin(2*np.pi*190*tt) * .4 * np.exp(-tt * 30))
    return SN
HH = None
def hat():
    global HH
    if HH is None:
        tt = np.arange(int(.06 * SR)) / SR
        nz = rng.standard_normal(len(tt)); nz = nz - lp(nz, .5)
        HH = nz * np.exp(-tt * 70)
    return HH

def pluck(m, vel=1.0):
    tt = np.arange(int(.9 * SR)) / SR; f = mtof(m)
    s = np.sin(2*np.pi*f*tt) + .3*np.sin(2*np.pi*3*f*tt)*np.exp(-tt*8)
    return s * (1 - np.exp(-tt*600)) * np.exp(-tt * 4.5) * vel

# Fmaj7 - Em7 - Dm7 - Cmaj7 (warm, homey)
CH = [([53, 57, 60, 64], 41), ([52, 55, 59, 62], 40), ([50, 53, 57, 60], 38), ([48, 52, 55, 59], 36)]
MEL = [[72, 69, 67, 69], [71, 67, 64, 67], [69, 65, 62, 65], [67, 64, 60, 64]]
nbars = int(DUR / bar) + 1
for b in range(nbars):
    t0 = b * bar
    if t0 > 185: break
    notes, root = CH[b % 4]
    ending = t0 >= 183.3
    # keys: beat 1 and the "and" of 2
    for k, n in enumerate(notes):
        pan = .4 + .2 * k / 3
        put(rhodes(n, 2.4, .22), t0 + k * .012, pan, 1 - pan)
        if not ending:
            put(rhodes(n, 1.6, .14), t0 + beat * 1.5 + k * .01, pan, 1 - pan)
    if b >= 1 and not ending:
        put(bass(root, beat * 1.4), t0, .5, .5)
        put(bass(root, beat * .45), t0 + beat * 1.5, .5, .5)
        put(bass(root + 7 if b % 2 else root, beat * 1.2), t0 + beat * 2, .5, .5)
    if b >= 2 and not ending:
        for q in range(4):
            if q in (0, 2): put(kick(), t0 + q * beat, .55, .55)
            if q in (1, 3): put(snare(), t0 + q * beat, .32, .36)
        if b % 4 == 3: put(kick(), t0 + 3.5 * beat, .4, .4)
        for e in range(8):
            sw = .06 * beat if e % 2 else 0
            put(hat(), t0 + e * beat / 2 + sw, .10 if e % 2 else .15, .15 if e % 2 else .10)
    # light melodic plucks from bar 6, every other 4-bar phrase
    if 6 <= b and (b // 4) % 2 == 1 and not ending:
        for q, n in enumerate(MEL[b % 4]):
            put(pluck(n, .16), t0 + q * beat + (beat * .5 if q % 2 else 0), .35, .65)
# final chord ring-out on end card
put(rhodes(53, 4, .25), 183.9, .5, .5); put(rhodes(57, 4, .2), 183.92, .45, .55)
put(rhodes(60, 4, .2), 183.94, .55, .45); put(rhodes(64, 4, .18), 183.96, .5, .5)
put(pluck(76, .15), 184.2, .4, .6)

mix = np.stack([L, R], 1)
mix /= np.abs(mix).max() / .8
fade = np.clip((DUR - np.arange(N) / SR) / 2.0, 0, 1)
mix *= fade[:, None]
w = wave.open('music.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print('ok')
