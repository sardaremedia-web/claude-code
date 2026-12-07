import numpy as np, wave
SR = 48000; DUR = 75.5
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

for t in [0.1, 2.75, 5.3, 9.85, 29.4, 34.1, 54.2, 64.7, 72.7]:
    add(whoosh(), t, .3)
for t in [9.96, 12.98, 17.36, 19.24, 26.96, 23.8, 24.56, 25.38, 35.66, 37.14, 40.86, 41.94, 42.58, 44.84, 45.76, 48.62, 49.84, 53.32, 55.4, 57.2, 60.38, 62.8, 67.6, 68.4, 69.5, 70.45]:
    add(pop(880), t, .3)
for t in [55.9, 60.9, 63.3]:
    add(pop(1250, .07), t, .25)
add(pop(420, .12), 57.6, .35)
add(chime(), 17.5, .16); add(chime(1567.98), 29.6, .2)
add(chime(1046.5, 2.5), 73.0, .18); add(chime(1567.98, 2.5), 73.12, .1)
out /= max(1, np.abs(out).max() / .9)
w = wave.open('sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
