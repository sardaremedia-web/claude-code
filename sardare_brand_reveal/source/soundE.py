"""v3 sound: rhythmic, crisp, musical (120 BPM grid). Synced to scene4.js."""
import numpy as np, wave
from scipy import signal
import pyloudnorm as pyln

SR = 48000; D = 5.0; N = int(SR * D)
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

import math
def thump(g=1, f0=50):
    t = tt(.4); f = f0 + 70 * np.exp(-t * 30)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) + hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 400) * .3) * g
def tick(f=3200, d=.035):
    t = tt(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 240) * .6 + hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 1000) * .5)
def airtail(d=1.6, g=.1):
    at = tt(d); return np.stack([norm(bp(rng.standard_normal(len(at)), 4000, 11000)) * np.exp(-at * 2.2) * g] * 2, 1)
# ---------- E: film strip ----------
NF, STOP = 16, 2.0
def strip_pos(x): return NF * (1 - (1 - min(1, max(0, x / STOP))) ** 3)
def clk(f=3000, g=1): t = tt(.012); return (hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 700) + np.sin(2 * np.pi * f * t) * np.exp(-t * 500) * .3) * g
# transport: a click for every sprocket hole that passes (4 per frame), louder on frame lines
last = 0
for i in range(int(STOP * SR)):
    if i % 48: continue
    p = strip_pos(i / SR) * 4
    if int(p) != last:
        last = int(p); put(panl(clk(2400 + (last % 4 == 0) * 800, .6 + .4 * (last % 4 == 0)), 0), i / SR, .16, .08)
# motor whirr slowing with the strip
t_ = tt(STOP + .05); sp = np.array([3 * (1 - min(1, x / STOP)) ** 2 for x in t_]) / 3
motor = signal.sawtooth(2 * np.pi * np.cumsum(55 + 140 * sp) / SR) * .5 + np.sin(2 * np.pi * np.cumsum(110 + 280 * sp) / SR) * .4
put(panl(lp(motor, 900) * sp ** .8 * np.clip(t_ / .1, 0, 1), 0), 0, .35, .05)
# gate stop: clunk
put(thump(.7, 60), STOP, 1, .2); put(clk(1800, 1.0), STOP, .45, .2)
# zoom into the gate
put(swish(.8, 200, 4000, 0, 0, 1.6), 2.15, .3, .3)
# light leak: warm swell + burn crackle
d = 1.2; t_ = tt(d); sw = norm(lp(rng.standard_normal(len(t_)), 1500)) * np.sin(np.pi * t_ / d) ** 2
put(np.stack([sw, np.roll(sw, 700)], 1), 2.1, .16, .4)
for i in range(30):
    tb = 2.15 + rng.random() * 1.1; L = 60 + int(rng.random() * 200)
    put(panl(hp(rng.standard_normal(L), 1000) * np.exp(-np.arange(L) / 40), (rng.random() - .5)), tb, .12 * rng.random() + .03, .2)
# projector ambience on the final frame: soft 24 fps clicking + hiss + crackle
d = 2.3; t_ = tt(d); amb = np.zeros(len(t_))
for k in range(int(d * 24)):
    i = int(k / 24 * SR); L = 300; amb[i:i + L] += hp(rng.standard_normal(L), 2500) * np.exp(-np.arange(L) / 60) * .5
amb += bp(rng.standard_normal(len(t_)), 2000, 9000) * .06
for k in range(25):
    i = int(rng.random() * (len(t_) - 200)); amb[i:i + 100] += hp(rng.standard_normal(100), 3000) * rng.random() * .6
amb *= np.clip(t_ / .3, 0, 1) * np.clip((d - t_) / .5, 0, 1)
put(np.stack([amb, np.roll(amb, 300)], 1), 2.7, .2, .1)
put(thump(.5, 45), 2.95, 1, .3)
put(airtail(1.6, .05), 2.95, 1, .5)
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
w = wave.open('soundE.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
