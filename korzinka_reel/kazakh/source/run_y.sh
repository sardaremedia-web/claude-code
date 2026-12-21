set -e
cd /tmp/claude-0/s/297517376904/scratchpad/p19
rm -rf of om; mkdir -p of om
H=$PWD/reel/overlay_y2.html
for a in "0 15" "15 30" "30 45" "45 59.8"; do node render3.js $H all of 50 $a & node render3.js $H mask om 50 $a & done; wait
echo frames $(ls of | wc -l) $(ls om | wc -l)
python3 compose10.py src/raw.mp4 om of video.mp4 > c.log 2>&1
X="-c:v libx264 -preset slow -b:v 7800k -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
ffmpeg -v error -y -i video.mp4 $X -pass 1 -passlogfile p2 -an -f mp4 /dev/null
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a $X -pass 2 -passlogfile p2 -c:a aac -b:a 320k -t 59.8 -movflags +faststart final_gh_glow.mp4
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -t 59.8 -movflags +faststart Korzinka_kaz_glow_reel_ORIGINAL.mp4
ffprobe -v error -show_entries stream=r_frame_rate,color_space:format=duration -of csv=p=0 final_gh_glow.mp4; ls -la final_gh_glow.mp4; echo ALLDONE
