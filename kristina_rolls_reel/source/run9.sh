set -e
cd /tmp/claude-0/s/297517376904/scratchpad/p9
rm -rf of; mkdir -p of
H=$PWD/reel/overlay.html
for a in "0 16" "16 32" "32 48" "48 64" "64 80" "80 96" "96 112" "112 127.36"; do node render3.js $H all of 50 $a & done; wait
echo frames $(ls of | wc -l)
python3 compose9.py src2/raw.mp4 ob of video.mp4 > c.log 2>&1
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart final.mp4
ffprobe -v error -show_entries stream=width,height,r_frame_rate,color_space,color_transfer:format=duration -of csv=p=0 final.mp4; ls -la final.mp4; echo ALLDONE
