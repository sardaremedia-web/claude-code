"""v3 sound: rhythmic, crisp, musical (120 BPM grid). Synced to scene4.js."""
import numpy as np, wave
from scipy import signal
import pyloudnorm as pyln

SR = 48000; D = 10.0; N = int(SR * D)
rng = np.random.default_rng(42)
dry = np.zeros((N, 2)); send = np.zeros((N, 2))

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

# ---------- arrangement (v4 tile wall), SFX only ----------
import math
def thump(g=1):
    t = tt(.4); f = 50 + 70 * np.exp(-t * 30)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) + hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 400) * .3) * g
def tick(f=3200, d=.035):
    t = tt(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 240) * .6 + hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 1000) * .5)
def card(f):  # card flip: tiny paper flick + tick
    t = tt(.06); n = bp(rng.standard_normal(len(t)), 2000, 9000) * np.exp(-t * 120)
    return n * .7 + np.sin(2 * np.pi * f * t) * np.exp(-t * 300) * .3
G, Z0 = 120, 1.0
def zoom(t):
    if t < 2.4: return 1 + .45 * (-(math.cos(math.pi * t / 2.4) - 1) / 2)
    return 1.45
# wave 1: every on-screen tile flips (mid-flip at flipT+.22)
for i in range(-9, 10):
    for j in range(-5, 6):
        ft = .35 + math.hypot(i, j) * .2
        if ft > 3.0 or (i == 0 and j == 0): continue
        Z = zoom(ft)
        if abs(i * G * Z) > 1000 or abs(j * G * Z) > 580: continue
        put(panl(card(2500 + rng.random() * 2500), np.clip(i / 9, -1, 1) * .9), ft + .2 + rng.random() * .01, .05, .25)
put(panl(card(3000), 0), .58, .35, .3)            # centre tile flips first
# zoom-through 2.4-3.7
put(swish(1.3, 150, 5000, 0, 0, 1.6), 2.4, .5, .3)
st = tt(1.3); put(panl(np.sin(2 * np.pi * np.cumsum(40 + 50 * (st / 1.3) ** 2) / SR) * (st / 1.3) ** 2 * .5, 0), 2.4, .5, 0)
put(thump(.85), 3.68, 1, .25)
# explode 3.55-4.15
for k, p in enumerate((-.7, .7, .6, -.6)): put(swish(.45, 1500, 5000, 0, p, 1.3), 3.58 + k * .02, .18, .3)
# re-close 4.55-5.0, snap at 5.0
for k, p in enumerate((-.6, .6, .5, -.5)): put(swish(.4, 4000, 900, p, 0, 1.6), 4.6 + k * .02, .16, .2)
put(tick(2600), 4.98, .5, .3); put(thump(.9), 5.0, 1, .25)
# wave 2 outward (screen grid)
for i in range(-8, 9):
    for j in range(-5, 6):
        if math.hypot(i * 128, j * 128) < 300: continue
        t2 = 4.95 + math.hypot(i, j) * .11
        put(panl(card(3000 + rng.random() * 2500), i / 8 * .9), t2 + .22 + rng.random() * .01, .035, .3)
# wave 3 inward collapse -> final hit at 7.75
for i in range(-8, 9):
    for j in range(-5, 6):
        if math.hypot(i * 128, j * 128) < 300: continue
        t3 = 7.75 - math.hypot(i, j) * .09
        put(panl(tick(3500 + rng.random() * 2000, .025), i / 8 * .8), t3 - .05, .03, .3)
rt = tt(.9); put(panl(norm(sweep(rng.standard_normal(len(rt)), 300, 8000)) * (rt / .9) ** 3, 0), 7.75 - .9, .3, .4)
put(thump(1.0), 7.75, 1, .3); put(tick(1900), 7.75, .55, .4)
at = tt(2.0); put(np.stack([norm(bp(rng.standard_normal(len(at)), 4000, 11000)) * np.exp(-at * 2.2) * .1] * 2, 1), 7.75, 1, .6)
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
w = wave.open('sound5.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
