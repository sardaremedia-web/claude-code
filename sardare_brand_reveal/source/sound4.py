"""v3 sound: rhythmic, crisp, musical (120 BPM grid). Synced to scene4.js."""
import numpy as np, wave
from scipy import signal
import pyloudnorm as pyln

SR = 48000; D = 10.0; N = int(SR * D)
rng = np.random.default_rng(42)
dry = np.zeros((N, 2)); send = np.zeros((N, 2))
PIECE_DONE = [3.3 + k * .13 for k in range(4)]
SNAP, FINAL = 4.05, 7.9

def tt(d): return np.arange(int(d * SR)) / SR
def panl(x, p):
    a = (np.asarray(p) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)
def put(st, t, g=1.0, rev=0.0):
    if st.ndim == 1: st = panl(st, 0)
    i = int(round(t * SR)); n = min(len(st), N - i)
    if n <= 0: return
    dry[i:i + n] += st[:n] * g; send[i:i + n] += st[:n] * g * rev
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'highpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def sweep(x, f0, f1, q=2.0, B=1024):
    out = np.zeros(len(x) + 2 * B); win = np.hanning(2 * B); xp = np.pad(x, (0, 2 * B))
    for i in range(0, len(x), B):
        fc = f0 * (f1 / f0) ** (i / max(1, len(x))); bw = fc / q
        y = signal.sosfiltfilt(signal.butter(2, [max(30, fc - bw / 2), min(23000, fc + bw / 2)], 'bandpass', fs=SR, output='sos'), xp[i:i + 2 * B])
        out[i:i + 2 * B] += y * win * .5
    return out[:len(x)]

# ---------- instruments ----------
def kick(g=1):
    t = tt(.35); f = 45 + 120 * np.exp(-t * 35)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 600) * .25
    return (body + click) * g
def hat(open_=False):
    t = tt(.25 if open_ else .05); n = hp(rng.standard_normal(len(t)), 7000, 4)
    return n * np.exp(-t * (12 if open_ else 90)) * .3
def clap():
    t = tt(.3); n = bp(rng.standard_normal(len(t)), 900, 5000)
    env = sum(np.exp(-np.clip(t - d, 0, None) * 120) * (t >= d) for d in (0, .011, .022)) * .6 + np.exp(-t * 18) * .4
    return n * env
def pluck(f, d=.6, bright=1.0):
    t = tt(d); x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (6 + m * 5 / bright)) for m, a in [(1, 1), (2, .45), (3, .2), (4, .08)])
    return x * np.clip(t / .002, 0, 1)
def pop(f):
    t = tt(.18); fr = f * (1 + 1.2 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 28) * np.clip(t / .001, 0, 1)
def swish(d, f0, f1, pan0=0, pan1=0, shape=2.0):
    t = tt(d); x = norm(sweep(rng.standard_normal(len(t)), f0, f1, 1.6))
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** shape
    return panl(x * env, np.linspace(pan0, pan1, len(t)))
def sub(f, d, att=.005):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.clip(t / att, 0, 1) * np.exp(-t * 1.2)
def stab(freqs, d=1.2):
    t = tt(d); x = np.zeros(len(t))
    for f in freqs:
        for det in (-.004, 0, .004):
            ph = rng.random() * 6
            x += signal.sawtooth(2 * np.pi * f * (1 + det) * t + ph) * .5
    cutoff = 600 + 5200 * np.exp(-t * 5)
    y = np.zeros_like(x); B = 480
    for i in range(0, len(x), B):  # decaying filter sweep (blockwise)
        y[i:i + B] = lp(x[max(0, i - 2000):i + B], cutoff[i])[-len(x[i:i + B]):]
    return norm(y) * np.exp(-t * 2.2) * np.clip(t / .004, 0, 1)
def bell(f, d=2.5):
    t = tt(d); x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * dc) for m, a, dc in [(1, 1, 1.6), (2, .4, 2.5), (2.76, .25, 3.5), (5.4, .1, 6)])
    return x * np.clip(t / .002, 0, 1)

D_MAJ = [146.83, 220.0, 293.66, 369.99, 440.0]          # D3 A3 D4 F#4 A4
ARP = [587.33, 739.99, 880.0, 1108.73, 1174.66, 880.0, 739.99, 659.25]  # D5 F#5 A5 C#6 D6 A5 F#5 E5

# ---------- arrangement ----------
# 0.3-1.0 line draws: thin zip + glide tone, tick at 1.0
put(swish(.75, 500, 9000, -.7, .7, 1.2), .28, .35, .25)
zt = tt(.7); put(panl(np.sin(2 * np.pi * np.cumsum(400 * 2 ** (zt / .7 * 1.5)) / SR) * (zt / .7) ** 2 * .25, np.linspace(-.6, .6, len(zt))), .3, .5, .3)
put(pop(1800), 1.0, .35, .3)
# 0.95-1.55 split -> chord bloom, spread
for i, f in enumerate([587.33, 739.99, 880.0, 1174.66]):
    put(panl(pluck(f, 1.0, 1.5), (-.75, -.25, .25, .75)[i]), 1.02 + i * .015, .22, .6)
# 1.5-2.3 thicken: one swish per stripe
for k in range(4):
    put(swish(.6, 250, 3500, (-.6, .6, -.4, .4)[k], 0), 1.45 + k * .06, .28, .2)
# groove 1.5 -> 6.3 (stops under the navy hold)
for b in np.arange(1.5, 6.3, .5):
    put(kick(.8 if b >= 2.0 else .5), b)
    put(panl(hat(), .25), b + .25, .8)
for b in np.arange(2.0, 6.3, 1.0):
    put(panl(clap(), -.1), b, .35, .35)
# pieces contract -> pitched pops (ascending)
for k, t0 in enumerate(PIECE_DONE):
    put(swish(.45, 3000, 400, (.5, -.5, .5, -.5)[k], 0, 1.5), t0 - .4, .2, .2)
    put(panl(pop((392, 494, 587, 740)[k]), (.4, -.4, .4, -.4)[k]), t0, .55, .25)
# snap: kick + clap + stab + bass
put(kick(.75), SNAP); put(clap(), SNAP, .5, .4); put(panl(stab(D_MAJ, 1.3), 0), SNAP, .38, .45)
put(sub(73.42, 2.2), SNAP, .35)
# arp 16ths 4.05 -> 6.3
for i, b in enumerate(np.arange(SNAP, 6.3, .125)):
    put(panl(pluck(ARP[i % len(ARP)], .35, 1.2), np.sin(i * .7) * .5), b, .09, .5)
# echo copies out (4.38..4.62) and back in (5.75..)
for j in range(4):
    put(panl(pop(1200 - j * 150), .2 + j * .15), 4.38 + j * .08 + .45, .2, .4)
put(swish(.9, 3000, 600, .2, .7), 4.35, .18, .3)
put(swish(.8, 600, 3000, .7, -.1), 5.8, .18, .3)
# wipe in 6.3-6.9: big swoosh + drop
put(swish(.75, 200, 6000, .8, -.8, 1.4), 6.2, .55, .35)
put(sub(55, 1.4), 6.85, .5)
put(panl(stab([110.0, 164.81, 220.0], 1.0), 0), 6.85, .18, .6)   # muted low chord in the navy hold
# wipe out 7.3-7.9 + final
put(swish(.75, 6000, 300, -.8, .8, 1.4), 7.2, .45, .35)
rt = tt(.6); put(panl(norm(sweep(rng.standard_normal(len(rt)), 400, 9000)) * (rt / .6) ** 3, 0), FINAL - .6, .25, .4)
put(kick(.8), FINAL); put(clap(), FINAL, .45, .5)
put(panl(stab(D_MAJ + [587.33], 2.1), 0), FINAL, .45, .6)
put(sub(73.42, 2.1), FINAL, .45)
for f, p in [(1174.66, -.4), (1479.98, .4), (1760.0, 0), (2349.3, .2)]:
    put(panl(bell(f, 2.1), p), FINAL + .01, .06, .9)

# ---------- reverb ----------
L = int(1.8 * SR); ti = np.arange(L) / SR
ir = []
for c in range(2):
    n = lp(hp(rng.standard_normal(L) * np.exp(-ti * 3.6), 300), 8000); n[:int(.012 * SR)] = 0
    ir.append(n / np.sqrt((n ** 2).sum()))
wet = np.stack([signal.fftconvolve(send[:, c], ir[c])[:N] for c in range(2)], 1)
mix = dry + wet * .8
mix = np.stack([hp(mix[:, c], 28) for c in range(2)], 1)
mix *= np.clip((D - np.arange(N) / SR) / .4, 0, 1)[:, None]

# ---------- loudness + clean peak limiting ----------
meter = pyln.Meter(SR)
mix *= 10 ** ((-14.0 - meter.integrated_loudness(mix)) / 20)
ceil = 10 ** (-1.2 / 20)
up = np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1)
need = np.maximum(1, up / ceil); need = need.reshape(-1, 4).max(1)[:N]
# look-ahead 3 ms (max filter) + 60 ms release
la = int(.003 * SR)
need = np.array([need[max(0, i - la):i + la].max() for i in range(0, N)]) if False else \
    np.maximum.reduce([np.roll(need, -s) for s in range(0, la, 16)])
gr = 1 / need; g = np.empty(N); cur = 1.0; rel = np.exp(-1 / (.06 * SR))
for i in range(N):
    cur = min(gr[i], 1 - (1 - cur) * rel); g[i] = cur
mix *= g[:, None]
tp = 20 * np.log10(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max())
print('max GR dB', round(20*np.log10(g.min()),1), 'GR>3dB ms', round((g<10**(-3/20)).sum()/SR*1000));print('LUFS', round(meter.integrated_loudness(mix), 1), 'TP', round(tp, 2))
a = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
w = wave.open('sound4.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
