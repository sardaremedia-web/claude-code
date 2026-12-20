import numpy as np, wave
SR = 48000; DUR = 61.46
out = np.zeros(int(SR * DUR))
rng = np.random.default_rng(7)

def add(sig, t, g):
    i = int(t * SR); n = min(len(sig), len(out) - i); out[i:i + n] += sig[:n] * g

def whoosh(d=.45):
    n = int(d * SR); x = rng.standard_normal(n)
    # sweeping low-pass via one-pole with moving coefficient
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    y = np.zeros(n); s = 0
    cs = np.linspace(.02, .35, n) ** 1.5
    for k in range(n):
        s += cs[k] * (x[k] - s); y[k] = s
    return y * env / (np.abs(y).max() + 1e-9)

def pop(f=900, d=.09):
    tt = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * f * tt * (1 - tt * 3)) * np.exp(-tt * 45)

def chime(f=1318.5, d=1.6):
    tt = np.arange(int(d * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * tt) for m, a in [(1, 1), (2.01, .4), (3.02, .18), (4.2, .08)])
    return s * np.exp(-tt * 3.2) * (1 - np.exp(-tt * 300))


def boom(d=1.2):
    tt = np.arange(int(d * SR)) / SR
    f = 38 + 90 * np.exp(-tt * 9)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4.5)
    n = rng.standard_normal(len(tt)); y = np.zeros_like(n); a = 0
    for k in range(len(n)):
        a += .08 * (n[k] - a); y[k] = a
    s += y / (np.abs(y).max() + 1e-9) * .5 * np.exp(-tt * 9)
    return s / np.abs(s).max()

def tick(t0, t1, n):
    for k in range(n):
        add(pop(1500 + 400 * (k % 3), .03), t0 + (t1 - t0) * (1 - (1 - k / n) ** 2), .12)

for t in [4.05, 22.85, 36.6, 40.05, 57.3]:
    add(whoosh(), max(0,t-.2), .3)
for t in [8.96, 10.1, 11.5, 12.9, 17.55, 20.2, 25.3, 27.75, 30.6, 32.7, 47.3, 47.9, 49.15, 52.25]:
    add(pop(880), t, .3)
add(whoosh(), 19.45, .18)
add(chime(1046.5, 2.5), 57.55, .2); add(chime(1567.98, 2.5), 57.67, .12)
tick(40.30, 41.80, 16)
add(pop(2093, .05), 41.80, .22)
add(chime(2093.0, 1.4), 41.82, .2); add(chime(2637.0, 1.4), 41.90, .16); add(chime(3136.0, 1.2), 41.98, .12)
out /= max(1, np.abs(out).max() / .9)
w = wave.open('sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
