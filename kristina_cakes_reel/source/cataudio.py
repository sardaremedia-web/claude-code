import json, subprocess, sys
cuts = json.load(open(sys.argv[2])); src = sys.argv[1]; out = sys.argv[3]
f = []; 
for k, (a, b) in enumerate(cuts):
    f.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={b-a-0.015}:d=0.015[a{k}]")
f.append(''.join(f'[a{k}]' for k in range(len(cuts))) + f'concat=n={len(cuts)}:v=0:a=1[o]')
subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-filter_complex',';'.join(f),'-map','[o]',out], check=True)
