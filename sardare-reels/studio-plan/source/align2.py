import re,subprocess,json,sys
sys.path.insert(0,'.')
from script import CH
from split import sents
def info(f):
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    log=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=noise=-36dB:d=0.06','-f','null','-'],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
    return d,list(zip(st,en))
def align(i):
    d,sil=info(f'vo/c{i}.mp3')
    s0=sil[0][1] if sil and sil[0][0]<0.05 else 0.0
    s1=sil[-1][0] if sil and sil[-1][1]>=d-0.06 else d
    P=[(a,b) for a,b in sil if a>0.2 and b<d-0.2]
    S=sents(CH[i]); n=len(S)-1
    # char weights; punctuation adds pause weight
    def w(s): return len(s)+4*len(re.findall(r'[,:;—]',s))+6
    W=[w(s) for s in S]; cum=[0]
    for x in W: cum.append(cum[-1]+x)
    tot=cum[-1]
    anchors={}  # boundary k -> time
    for it in range(3):
        # expected times via interpolation between anchors
        pts=[(0,s0)]+sorted((cum[k+1],t) for k,t in anchors.items())+[(tot,s1)]
        def interp(c):
            for (c0,t0),(c1,t1) in zip(pts,pts[1:]):
                if c0<=c<=c1: return t0+(t1-t0)*(c-c0)/max(c1-c0,1e-9)
            return s1
        exp=[interp(cum[k+1])-(0.45 if re.search(r'^\S+(\s\S+)?\s—',S[k+1]) else 0) for k in range(n)]
        m=len(P); INF=1e18; MISS=0.5
        dp=[[INF]*(m+1) for _ in range(n+1)]; bk=[[None]*(m+1) for _ in range(n+1)]
        for j in range(m+1): dp[0][j]=0
        for k in range(1,n+1):
            for j in range(0,m+1):
                best=dp[k-1][j]+MISS; b=('m',)
                if j>0:
                    if dp[k][j-1]<best: best=dp[k][j-1]; b=('s',)
                    mid=(P[j-1][0]+P[j-1][1])/2; wd=P[j-1][1]-P[j-1][0]
                    c=dp[k-1][j-1]+((mid-exp[k-1])/0.7)**2-0.9*min(wd,.5)/.5
                    if c<best: best=c; b=('t',)
                dp[k][j]=best; bk[k][j]=b
        k,j=n,m; anchors={}
        while k>0:
            b=bk[k][j][0]
            if b=='t': anchors[k-1]=P[j-1][1]-0.03; k-=1; j-=1
            elif b=='s': j-=1
            else: k-=1
    pts=[(0,s0)]+sorted((cum[k+1],t) for k,t in anchors.items())+[(tot,s1)]
    def interp(c):
        for (c0,t0),(c1,t1) in zip(pts,pts[1:]):
            if c0<=c<=c1: return t0+(t1-t0)*(c-c0)/max(c1-c0,1e-9)
        return s1
    starts=[s0]+[anchors.get(k,interp(cum[k+1])) for k in range(n)]
    ends=[x-0.05 for x in starts[1:]]+[s1]
    return d,S,starts,ends,len(anchors)
if __name__=='__main__':
    out={'chapters':[]};T=0.0
    for i in range(len(CH)):
        d,S,st,en,na=align(i)
        lead=2.2 if i==0 else 3.0
        out['chapters'].append({'i':i,'t0':T,'vo':T+lead,'dur':d,'sents':[{'t':round(T+lead+a,3),'e':round(T+lead+b,3),'x':s} for s,a,b in zip(S,st,en)]})
        print(i,'anchored',na,'/',len(S)-1, [round(x,2) for x in st] if i in (1,3) else '')
        T+=lead+d+0.6
    out['total']=T+3.5
    json.dump(out,open('timing.json','w'),ensure_ascii=False,indent=0); print('total',out['total'])
