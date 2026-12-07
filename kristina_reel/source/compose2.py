import subprocess, numpy as np, cv2, sys, math
W, H, FPS, DUR = 1080, 1920, 30, 75.5
N = int(DUR * FPS)
SRC, OVL, OUT = sys.argv[1], sys.argv[2], sys.argv[3]

def sm(x):
    x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def win(t, a, b, f=0.3):
    return min(sm((t - a) / f), 1 - sm((t - (b - f)) / f))

PUNCH = [(5.4, 8.9, .05), (17.3, 18.75, .06), (57.2, 59.4, .05)]
FOCUS = [(29.5, 34.0)]  # desat + blur + darken behind infographic

def fx(t):
    z = 1.0 + sum(a * win(t, s, e, .25) for s, e, a in PUNCH)
    f = max([win(t, s, e, .3) for s, e in FOCUS] + [0])
    end = sm((t - 72.8) / .6)
    z += end * (0.03 + 0.012 * (t - 72.8))
    return z, f * .85, f * 16 + end * 20, f * .35 + end * .3

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', f'eq=contrast=1.06:saturation=1.15:gamma=0.97,fps={FPS},tpad=stop_mode=clone:stop_duration=3',
                        '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                        '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
last = None
for i in range(N):
    t = i / FPS
    buf = dec.stdout.read(W * H * 3)
    if len(buf) == W * H * 3:
        last = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    fr = last.astype(np.float32)
    z, desat, blur, dark = fx(t)
    if z > 1.001:
        M = cv2.getRotationMatrix2D((W / 2, H * .42), 0, z)
        fr = cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    if blur > .3:
        k = int(blur) * 2 + 1
        fr = cv2.GaussianBlur(fr, (k, k), blur / 2)
    if desat > .01:
        g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)[..., None]
        fr = fr * (1 - desat) + g * desat
    if dark > .01:
        fr *= (1 - dark)
    # gentle vignette
    if i == 0:
        yy, xx = np.mgrid[0:H, 0:W]
        vig = 1 - 0.28 * np.clip(((xx - W / 2) / (W * .75)) ** 2 + ((yy - H / 2) / (H * .7)) ** 2, 0, 1)
        vig = vig[..., None].astype(np.float32)
    fr *= vig
    o = cv2.imread(f'{OVL}/{i:05d}.png', cv2.IMREAD_UNCHANGED)
    if o is not None:
        a = o[..., 3:4].astype(np.float32) / 255
        fr = fr * (1 - a) + o[..., :3].astype(np.float32) * a
    enc.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait(); dec.kill()
print('done', N)
