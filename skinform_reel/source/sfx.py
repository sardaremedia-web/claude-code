import numpy as np, wave
SR = 48000; DUR = 42.0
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

for t in [2.6, 6.38, 8.22, 10.83, 17.58, 21.38, 24.82, 31.62, 33.88, 37.15]:
    add(whoosh(), t, .35)
for t in [11.5, 13.44, 15.18, 18.7, 22.98, 26.02, 35.2]:
    add(pop(880), t, .35)
for t in [22.3, 24.6, 28.4]:
    add(pop(1250, .07), t, .3)
tick(8.35, 9.35, 18); tick(31.85, 32.85, 18)
add(chime(), 9.32, .22); add(chime(1567.98), 32.85, .2)
add(chime(1046.5, 2.5), 37.5, .2); add(chime(1567.98, 2.5), 37.62, .12)
# sparkle shimmer for "фея"
for k in range(10):
    add(chime(2093 + 220 * k, .5), 6.5 + k * .05, .05)
out /= max(1, np.abs(out).max() / .9)
w = wave.open('sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
