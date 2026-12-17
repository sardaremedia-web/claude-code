set -e
cd /tmp/claude-0/s/297517376904/scratchpad/p12
rm -rf of om ob; mkdir -p of om ob
H=$PWD/reel/overlay.html
for a in "0 9" "9 18" "18 27" "27 34.86"; do node render3.js $H all of 50 $a & node render3.js $H mask om 50 $a & done; wait
node render3.js $H back ob 50 6.9 9.7 & node render3.js $H back ob 50 26.5 29.7 & wait
python3 - <<'P'
import cv2,glob,os
for f in glob.glob('ob/*.png'):
    if cv2.imread(f,-1)[...,3].max()==0: os.remove(f)
P
echo frames $(ls of | wc -l) $(ls ob | wc -l)
BTDIR=ob python3 compose12.py src/raw.mp4 om of video.mp4 > c.log 2>&1
X="-c:v libx264 -preset slow -b:v 9000k -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
ffmpeg -v error -y -i video.mp4 $X -pass 1 -passlogfile p2 -an -f mp4 /dev/null
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a $X -pass 2 -passlogfile p2 -c:a aac -b:a 320k -shortest -movflags +faststart final_gh.mp4
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart AsyldynEti_giveaway_reel_v3_ORIGINAL.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 AsyldynEti_giveaway_reel_v3_ORIGINAL.mp4; echo ALLDONE
