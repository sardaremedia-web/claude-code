import numpy as np, wave
SR = 48000; DUR = 104.0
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

def tick(t0, t1, n):
    for k in range(n):
        add(pop(1500 + 400 * (k % 3), .03), t0 + (t1 - t0) * (1 - (1 - k / n) ** 2), .12)


for t in [0.05,5.45,20.1,25.0,30.55,33.4,41.05,50.95,53.9,66.0,66.9,77.4,82.5,90.6,100.05]:
    add(whoosh(), max(0,t-.2), .33)
for t in [9.3,12.6,28.7,33.46,40.14,42.9,44.1,54.96,56.28,57.26,59.24,60.66,61.2,61.6,62.0,63.2,68.1,72.95,75.5,83.74,86.9,88.9,93.92,96.12,98.52]:
    add(pop(880), t, .32)
for t in [9.36,18.9,43.0,44.22,63.24,73.08,75.66]:
    tick(t, t+.7, 9)
tick(20.25, 21.25, 18); add(chime(), 21.25, .2)
add(chime(1567.98), 77.6, .2)
add(chime(1046.5, 2.5), 100.3, .2); add(chime(1567.98, 2.5), 100.42, .12)
out /= max(1, np.abs(out).max() / .9)
w = wave.open('sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
