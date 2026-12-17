set -e
cd /tmp/claude-0/s/297517376904/scratchpad/p12
BTDIR=ob python3 compose12.py src/raw.mp4 empty empty video_nosub.mp4 > c3.log 2>&1
ffmpeg -v error -y -i video_nosub.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart AsyldynEti_giveaway_reel_v2_nosub_ORIGINAL.mp4
X="-c:v libx264 -preset slow -b:v 9000k -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
ffmpeg -v error -y -i video_nosub.mp4 $X -pass 1 -passlogfile p3 -an -f mp4 /dev/null
ffmpeg -v error -y -i video_nosub.mp4 -i mix.wav -map 0:v -map 1:a $X -pass 2 -passlogfile p3 -c:a aac -b:a 320k -shortest -movflags +faststart final_nosub_gh.mp4
echo ALLDONE
