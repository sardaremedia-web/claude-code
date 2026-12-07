import sys, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
opts = vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path='seg.tflite'),
                                    output_confidence_masks=True, running_mode=vision.RunningMode.IMAGE)
seg = vision.ImageSegmenter.create_from_options(opts)
for t in sys.argv[1:]:
    cap = cv2.VideoCapture('src/raw.mp4'); cap.set(cv2.CAP_PROP_POS_MSEC, float(t) * 1000)
    ok, fr = cap.read()
    rgb = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
    r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb))
    bg = r.confidence_masks[0].numpy_view()
    m = 1 - bg
    m = cv2.resize(m, (fr.shape[1], fr.shape[0]))
    vis = fr.copy(); vis[m < .5] = (vis[m < .5] * .25).astype(np.uint8)
    cv2.imwrite(f'look/seg_{t}.jpg', cv2.resize(vis, (360, 640)))
