"""Clean sound design for the logo assembly (10 s). Everything synthesized; no samples.
Sync points come from scene3.js: piece arrivals t0 = .9/1.45/2.0/2.55 (dur 1.3), landings LAND,
completion at last landing, navy reveal 6.3-7.9, sheen sweeps 4.05-5.0 and 8.3-9.2."""
import numpy as np, wave
from scipy import signal
import pyloudnorm as pyln

SR = 48000; D = 10.0; N = int(SR * D)
rng = np.random.default_rng(7)
dry = np.zeros((N, 2)); send = np.zeros((N, 2))  # send -> reverb

T0 = [0.9, 1.45, 2.0, 2.55]; DUR = 1.3
LAND = [a + DUR * .72 for a in T0]
PAN_FROM = [-.8, .8, .7, -.7]             # side each piece flies in from
NOTES = [587.33, 739.99, 880.0, 1174.66]  # D5 F#5 A5 D6

def tt(d): return np.arange(int(d * SR)) / SR
def panl(x, p):  # equal-power pan, p in -1..1 (scalar or array)
    a = (np.asarray(p) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)
def put(st, t, g=1.0, rev=0.0):
    i = int(t * SR); n = min(len(st), N - i)
    if n <= 0: return
    dry[i:i + n] += st[:n] * g; send[i:i + n] += st[:n] * g * rev
def sos_bp(lo, hi): return signal.butter(2, [lo, hi], 'bandpass', fs=SR, output='sos')
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'highpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def sweep_bp(x, f0, f1, q=2.5):
    """time-varying bandpass via short overlapping blocks (clean, no zipper)."""
    out = np.zeros_like(x); B = 512; win = np.hanning(B * 2)
    for i in range(0, len(x) - B, B):
        k = i / max(1, len(x) - 1); fc = f0 * (f1 / f0) ** k
        bw = fc / q; lo, hi = max(30, fc - bw / 2), min(SR / 2 - 100, fc + bw / 2)
        seg = x[max(0, i - B // 2): i + B + B // 2]
        y = signal.sosfiltfilt(sos_bp(lo, hi), np.pad(x[i:i + 2 * B], (0, max(0, 2 * B - len(x[i:i + 2 * B])))))
        out[i:i + 2 * B] += (y * win)[:len(out[i:i + 2 * B])] * .5
    return out

# ---------- elements ----------
def swoosh(d, f0, f1, pan0, pan1, peak_at=.85):
    t = tt(d); n = rng.standard_normal(len(t))
    x = sweep_bp(n, f0, f1, 1.8)
    k = t / d; env = np.where(k < peak_at, (k / peak_at) ** 2.2, np.exp(-(k - peak_at) * 30))
    x = x * env; x /= np.abs(x).max() + 1e-9
    return panl(x, np.linspace(pan0, pan1, len(t)))
def click(f=2600):
    t = tt(.05)
    tone = np.sin(2 * np.pi * f * t) * np.exp(-t * 160)
    snap = hp(rng.standard_normal(len(t)), 4000) * np.exp(-t * 900) * .6
    thump = np.sin(2 * np.pi * 90 * t) * np.exp(-t * 60) * .8
    return tone * .5 + snap + thump
def pluck(f, d=1.6):
    t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (3 + m * 2.5)) for m, a in [(1, 1), (2, .35), (3, .12), (4.01, .06)])
    att = np.clip(t / .004, 0, 1)
    return x * att
def bell(f, d=3.0):
    t = tt(d)
    parts = [(1, 1, 1.4), (2.0, .5, 2.2), (2.76, .3, 3.0), (5.4, .12, 5), (8.93, .05, 7)]
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * dc) for m, a, dc in parts)
    return x * np.clip(t / .003, 0, 1)
def sub_hit(f0=62, f1=38, d=1.6):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 2.6) * np.clip(t / .002, 0, 1)
def air(d, lo=3000, hi=9000):
    t = tt(d); x = signal.sosfilt(sos_bp(lo, hi), rng.standard_normal(len(t)))
    return x / (np.abs(x).max() + 1e-9)
def pad(freqs, d, att=1.5, rel=1.5):
    t = tt(d); x = np.zeros(len(t))
    for f in freqs:
        for det in (-.0025, .0025):
            x += np.sin(2 * np.pi * f * (1 + det) * t + rng.random() * 6)
            x += .25 * np.sin(2 * np.pi * 2 * f * (1 + det) * t)
    x = lp(x, 1800)
    env = np.clip(t / att, 0, 1) * np.clip((d - t) / rel, 0, 1)
    return x / (np.abs(x).max() + 1e-9) * env

# ---------- arrangement ----------
# ambience: soft D-major-9 pad + airy noise bed
put(panl(pad([73.42, 110.0, 146.83, 164.81, 220.0], 7.9, 2.5, 1.2), 0) , 0.0, .10, .5)
bed = air(D, 2500, 8000) * .025 * np.clip(tt(D) / 1.5, 0, 1) * np.clip((D - tt(D)) / 1.0, 0, 1)
put(np.stack([bed, np.roll(bed, 900)], 1), 0, 1, .3)

for i in range(4):
    d = LAND[i] - (T0[i] - .05)
    put(swoosh(d, 350, 3800, PAN_FROM[i], PAN_FROM[i] * .15), T0[i] - .05, .32, .35)
    put(panl(click(2400 + i * 300), PAN_FROM[i] * .15), LAND[i], .55, .15)
    put(panl(pluck(NOTES[i]), PAN_FROM[i] * .2), LAND[i], .22, .55)

# completion: reverse swell -> clean sub + bell chord
done = LAND[3] + .02
rs = air(.8, 600, 6000) * (tt(.8) / .8) ** 3
put(panl(rs, 0), done - .8, .18, .3)
put(panl(sub_hit(), 0), done, .9, .05)
for f, p in [(587.33, -.3), (880.0, .3), (1174.66, 0), (1479.98, .15)]:
    put(panl(bell(f, 3.0), p), done + .01, .09, .8)

# first sheen sweep 4.05-5.0: airy shimmer L->R
sh = air(1.0, 5000, 12000) * np.sin(np.pi * tt(1.0) / 1.0) ** 2
put(panl(sh, np.linspace(-.7, .7, len(sh))), 4.05, .07, .6)
# slow heartbeat under hero
for b in [4.6, 5.6]:
    put(panl(sub_hit(55, 45, .6), 0), b, .22, 0)

# reveal riser 6.3 -> 7.85 into final sting
rd = 1.55; rt = tt(rd)
riser = sweep_bp(rng.standard_normal(len(rt)), 250, 7000, 2.0) * (rt / rd) ** 2.5
riser /= np.abs(riser).max()
glide = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (rt / rd * 2)) / SR) * (rt / rd) ** 3 * .25
put(np.stack([riser + glide, np.roll(riser, 600) + glide], 1), 6.3, .22, .5)
fin = 7.86
put(panl(sub_hit(70, 40, 2.2), 0), fin, 1.0, .05)
put(panl(click(1800), 0), fin, .45, .2)
put(panl(pad([146.83, 220.0, 293.66, 369.99, 440.0], 2.14, .01, 1.6), 0), fin, .32, .5)
for f, p in [(293.66, 0), (587.33, -.35), (880.0, .35), (1174.66, -.1), (1760.0, .2)]:
    put(panl(bell(f, 2.1), p), fin + .005, .08, .9)
# second sheen 8.3-9.2
sh2 = air(.9, 6000, 13000) * np.sin(np.pi * tt(.9) / .9) ** 2
put(panl(sh2, np.linspace(-.6, .6, len(sh2))), 8.3, .05, .7)

# ---------- reverb (stereo convolution, decorrelated exponential IR) ----------
L = int(2.4 * SR); ti = np.arange(L) / SR
ir = []
for ch in range(2):
    n = rng.standard_normal(L) * np.exp(-ti * 2.9)
    n = lp(hp(n, 250), 7000)
    n[:int(.015 * SR)] = 0  # pre-delay
    ir.append(n / np.sqrt((n ** 2).sum()))
wet = np.stack([signal.fftconvolve(send[:, c], ir[c])[:N] for c in range(2)], 1)
mix = dry + wet * .9
mix = np.stack([hp(mix[:, c], 25) for c in range(2)], 1)
# gentle fade out
mix *= np.clip((D - np.arange(N) / SR) / .35, 0, 1)[:, None]

# ---------- loudness to -14 LUFS, then true-peak safe ----------
meter = pyln.Meter(SR); lufs = meter.integrated_loudness(mix)
mix *= 10 ** ((-13.3 - lufs) / 20)
# soft-knee limiter on peaks above -1.5 dBFS (oversampled peak estimate)
ceil = 10 ** (-1.5 / 20)
up = signal.resample_poly(mix, 4, 1, axis=0)
pk = np.abs(up).max()
if pk > ceil:
    env = np.maximum(1, np.abs(up).max(1) / ceil)
    env = signal.resample_poly(env, 1, 4)[:N]
    env = np.maximum.accumulate(env[::-1])[::-1] if False else env
    # smooth gain (fast attack, 80 ms release)
    g = np.ones(N); cur = 1.0; rel = np.exp(-1 / (.08 * SR))
    for i in np.nonzero(env > 1.0001)[0]: pass
    gr = 1 / np.maximum(env, 1)
    sm = np.empty(N); cur = 1.0
    for i in range(N):
        cur = gr[i] if gr[i] < cur else 1 - (1 - cur) * rel if cur < 1 else 1.0
        cur = min(cur, 1.0); sm[i] = cur
    mix *= sm[:, None]
print('LUFS before', round(lufs, 1), 'after', round(meter.integrated_loudness(mix), 1),
      'peak dBFS', round(20 * np.log10(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max()), 2))
a = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
w = wave.open('sound3.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
