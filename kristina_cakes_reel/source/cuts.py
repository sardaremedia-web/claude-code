import numpy as np, wave, json, sys
wf = wave.open(sys.argv[1]); sr = wf.getframerate()
a = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
hop = sr // 100
env = np.sqrt(np.convolve(a**2, np.ones(hop*3)/(hop*3), 'same')[::hop])
def lo(t0, t1):
    i0, i1 = int(t0*100), int(t1*100)
    return (i0 + int(np.argmin(env[i0:i1]))) / 100
# (in_target, out_target) — snap to quietest point nearby
SEG = [(10.45,15.45),(26.30,33.0),(33.40,37.9),(40.10,42.45),(42.55,47.55),(65.45,70.95),(75.05,85.25),
       (86.6,93.6),(103.2,108.75),(108.85,114.95),(123.0,125.45),(134.1,139.95),(140.4,146.95),
       (147.1,151.0),(151.8,153.4),(157.8,160.5),(161.75,166.55),(170.05,176.2),(180.6,183.65)]
out = []
for i, o in SEG:
    out.append((lo(i-.18, i+.04), lo(o-.06, o+.22)))
json.dump(out, open(sys.argv[2], 'w'))
tot = sum(b-a for a, b in out); print(len(out), 'segs', round(tot, 2), 's')
for a_, b_ in out: print(a_, b_, round(b_-a_, 2))
