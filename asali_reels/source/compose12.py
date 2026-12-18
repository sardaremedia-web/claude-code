import subprocess, numpy as np, cv2, sys, os
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

import json
W, H, FPS, DUR = 1080, 1920, 50, 48.08
CUTS = [[0, 48.08]]
SEGT = []
_t = 0
for a, b in CUTS: SEGT.append(_t); _t += b - a
END = 999
N = int(DUR * FPS)
SRC, BACK, FRONT, OUT = sys.argv[1:5]
ONLY = [int(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else None

seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=mpt.BaseOptions(model_asset_path='seg.tflite'), output_confidence_masks=True,
    running_mode=vision.RunningMode.IMAGE))

def sm(x):
    x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def win(t, a, b, f=0.3):
    return min(sm((t - a) / f), 1 - sm((t - (b - f)) / f))

PUNCH = []
FOCUS = []
def segz(t):
    k = max([i for i, s in enumerate(SEGT) if s <= t + 1e-6] + [0])
    return 1.0

def fx(t):
    z = segz(t) * (1.0 + sum(a * win(t, s, e, .25) for s, e, a in PUNCH))
    f = max([win(t, s, e, .3) for s, e in FOCUS] + [0])
    end = sm((t - END) / .6)
    z += end * (0.03 + 0.012 * max(0, t - END))
    return z, f * .85, f * 14, f * .35, end

def load(path):
    o = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if o is None: return None
    if o.ndim == 2: o = cv2.cvtColor(o, cv2.COLOR_GRAY2BGR)
    if o.shape[2] == 3: return o.astype(np.float32), np.ones(o.shape[:2] + (1,), np.float32)
    if o[..., 3].max() == 0: return None
    a = o[..., 3:4].astype(np.float32) / 255
    return o[..., :3].astype(np.float32), a

yy, xx = np.mgrid[0:H, 0:W]
vig = (1 - 0.22 * np.clip(((xx - W / 2) / (W * .75)) ** 2 + ((yy - H / 2) / (H * .7)) ** 2, 0, 1))[..., None].astype(np.float32)

SEL = "fps=50,select='" + '+'.join(f'between(t\\,{a}\\,{b-0.001})' for a, b in CUTS) + "',setpts=N/(50*TB),fps=50"
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-vf',
                        SEL + f',scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709:in_range=tv:out_range=full',
                        '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
if ONLY is None:
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-vf', 'scale=flags=accurate_rnd+full_chroma_int:in_range=full:out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', OUT], stdin=subprocess.PIPE)
last = None; prev_m = None; prev_small = None
for i in range(N):
    t = i / FPS
    buf = dec.stdout.read(W * H * 3)
    if len(buf) == W * H * 3:
        last = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    if ONLY is not None and i not in ONLY:
        if i > max(ONLY): break
        continue
    z, desat, blur, dark, end = fx(t)
    fr = last
    if z > 1.001:
        M = cv2.getRotationMatrix2D((W / 2, H * .42), 0, z)
        fr = cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    sharp = fr.astype(np.float32)
    back = load(f'{BACK}/{i:05d}.png')
    bt = load(f'{os.environ["BTDIR"]}/{i:05d}.png')
    need_mask = bt is not None
    # person mask (temporal smoothing, reset on cuts)
    small = cv2.resize(fr, (64, 112)).astype(np.float32)
    cut = prev_small is None or np.abs(small - prev_small).mean() > 18
    prev_small = small
    m = None
    if need_mask:
        r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))))
        m = 1 - r.confidence_masks[0].numpy_view().astype(np.float32)
        m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
        if prev_m is not None and not cut: m = .65 * m + .35 * prev_m
        prev_m = m
        m = np.clip((m - .35) / .4, 0, 1)
        m = cv2.GaussianBlur(m, (7, 7), 2)[..., None]
    else:
        prev_m = None
    bg = sharp
    if blur > .3:
        k = int(blur) * 2 + 1; bg = cv2.GaussianBlur(bg, (k, k), blur / 2)
    if desat > .01:
        g = cv2.cvtColor(bg, cv2.COLOR_BGR2GRAY)[..., None]; bg = bg * (1 - desat) + g * desat
    if dark > .01: bg = bg * (1 - dark)
    out = bg
    if bt is not None:
        out = out * (1 - bt[1]) + bt[0] * bt[1]
        out = out * (1 - m) + sharp * m
    if back is not None:
        sm4 = cv2.resize(bg, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        sm4 = cv2.GaussianBlur(sm4, (0, 0), 7)
        gb = cv2.resize(sm4, (W, H), interpolation=cv2.INTER_LINEAR)
        ga = back[0][..., :1] / 255 * back[1]
        out = out * (1 - ga) + gb * ga
    front = load(f'{FRONT}/{i:05d}.png')
    if front is not None:
        out = out * (1 - front[1]) + front[0] * front[1]
    out = np.clip(out, 0, 255).astype(np.uint8)
    if ONLY is not None:
        cv2.imwrite(f'{OUT}/c_{i:05d}.jpg', cv2.resize(out, (432, 768)))
    else:
        enc.stdin.write(out.tobytes())
if ONLY is None:
    enc.stdin.close(); enc.wait()
dec.kill(); print('done', N)
