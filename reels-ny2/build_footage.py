import subprocess,os
SEG=[(0,3.92,1.0),(3.92,7.7,1.2),(7.7,9.9,1.0),(9.9,12.2,1.2),(12.2,17.48,1.0),(17.48,21.8,1.2),(21.8,24.3,1.0),(24.3,27.05,1.2),(27.05,31.0,1.0),(31.0,35.1,1.2),(35.1,40.2,1.0),(40.2,45.7,1.15)]
os.makedirs('shots',exist_ok=True);lst=[]
for i,(a,b,z) in enumerate(SEG):
    d=b-a;n=round(d*30)
    W=int(round(1080*z/2)*2);H=int(round(1920*z/2)*2);x=(W-1080)//2;y=int((H-1920)*0.47)
    vf=f"fps=30,scale={W}:{H}:flags=lanczos,crop=1080:1920:{x}:{y},setsar=1,eq=contrast=1.06:saturation=1.08,colorbalance=rh=0.03:bh=-0.02"
    out=f"shots/{i:02d}.mp4"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{a:.3f}","-t",f"{d+0.1:.3f}","-i","src/src.mov","-an","-vf",vf,"-frames:v",str(n),"-c:v","libx264","-preset","medium","-crf","15","-pix_fmt","yuv420p","-r","30",out],check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open('shots/list.txt','w').write("\n".join(lst))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","shots/list.txt","-c","copy","footage.mp4"],check=True)
