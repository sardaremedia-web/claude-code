import numpy as np, wave
SR = 48000; DUR = 187.0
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


for t in [0.05,10.45,15.6,26.3,42.55,51.25,56.35,65.4,71.05,86.8,96.9,103.0,131.9,137.45,147.1,153.5,169.5,183.7]:
    add(whoosh(), max(0,t-.2), .33)
for t in [20.36,21.46,23.54,29.9,33.4,47.6,63.1,69.3,77.4,83.74,85.7,88.2,89.6,95.4,109.98,111.34,112.4,114.14,115.56,118.3,119.34,122.22,123.15,127.0,138.6,142.95,145.6,158.92,162.98,164.9,174.14,175.98,177.2,182.22]:
    add(pop(880), t, .32)
for t in [30.14,41.58,88.36,89.8,124.78,143.22,145.78]:
    tick(t, t+.7, 9)
tick(42.75, 43.75, 18); add(chime(), 43.75, .2)
add(chime(1567.98), 147.5, .2)
add(chime(1046.5, 2.5), 183.95, .2); add(chime(1567.98, 2.5), 184.07, .12)
out /= max(1, np.abs(out).max() / .9)
w = wave.open('sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
