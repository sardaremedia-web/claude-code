import numpy as np, wave
SR = 48000; DUR = 157.0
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

for t in [0.05, 3.9, 13.26, 23.38, 34.62, 47.34, 59.18, 71.06, 89.08, 104.78, 119.64, 134.96, 143.7, 146.74, 153.9]:
    add(whoosh(), max(0,t-.2), .33)
for t in [0.0, 0.0, 9.06, 10.42, 11.22, 11.84, 12.36, 14.52, 15.76, 16.78, 18.56, 19.38, 19.96, 20.6, 23.6, 29.68, 30.44, 31.64, 33.08, 34.0, 37.4, 41.76, 43.6, 45.1, 45.96, 50.94, 51.66, 52.64, 53.5, 54.88, 57.6, 62.64, 65.0, 66.86, 68.3, 69.8, 73.28, 80.7, 82.48, 83.6, 84.86, 87.8, 93.08, 95.06, 97.94, 99.24, 100.6, 101.22, 103.52, 107.58, 108.96, 110.74, 113.04, 113.58, 113.86, 117.94, 122.6, 126.7, 127.26, 128.3, 129.16, 130.46, 133.3]:
    add(pop(880), t, .32)
add(chime(1046.5, 2.5), 154.15, .2); add(chime(1567.98, 2.5), 154.27, .12)
out /= max(1, np.abs(out).max() / .9)
w = wave.open('sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
