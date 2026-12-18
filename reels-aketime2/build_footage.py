# Shot list for the voiceover (no zoom, native 50 fps, last shot held with a short freeze)
import subprocess,os
SHOTS=[(53.08,2.9),(40.86,2.3),(82.24,2.6),(65.6,2.0),(85.14,2.3),(43.18,2.85),   # organizer card over the screen/backs shot, never a face
       (24.54,3.25),(21.06,3.0),(33.24,2.55),          # speaker intro: Qanat Maratuly (confirmed by the user)
       (37.18,3.0),(30.26,2.9),(7.4,2.6),(49.72,2.4),   # the four goals
       (59.16,2.4),(91.08,2.2),
       (71.42,2.5),(76.52,3.2)]
HOLD=1.05
os.makedirs('shots',exist_ok=True);lst=[]
for i,(s,d) in enumerate(SHOTS):
    last=i==len(SHOTS)-1
    vf="fps=50,setsar=1,eq=contrast=1.05:saturation=1.08:gamma=0.98,colorbalance=rm=0.03:bm=-0.03:rh=0.02:bh=-0.02"
    if last: vf+=f",tpad=stop_mode=clone:stop_duration={HOLD}"
    n=round((d+(HOLD if last else 0))*50)
    out=f"shots/{i:02d}.mp4"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{s:.3f}","-t",f"{d:.3f}","-i","src/src.mp4","-an","-vf",vf,"-frames:v",str(n),"-c:v","libx264","-preset","medium","-crf","15","-pix_fmt","yuv420p","-r","50",out],check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open('shots/list.txt','w').write("\n".join(lst))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","shots/list.txt","-c","copy","footage.mp4"],check=True)
print('total',sum(d for _,d in SHOTS)+HOLD)
