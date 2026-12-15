import re,subprocess,json
from script import S
log=subprocess.run(['ffmpeg','-i','vo.mp3','-af','silencedetect=noise=-38dB:d=0.15','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
P=[(a,b) for a,b in zip(st,en) if a>0.3]
D=186.28; end=P[-1][0] if P[-1][1]>D-0.1 else D
P=[p for p in P if p[1]<D-0.1]
T=[a for a,b in S]; W=[len(x)+8 for x in T]; cum=[0]
for x in W: cum.append(cum[-1]+x)
tot=cum[-1]; n=len(T)-1; m=len(P)
exp=[end*cum[k+1]/tot for k in range(n)]
INF=1e18
# dp[k][j]: boundary k assigned pause j
dp=[[INF]*m for _ in range(n)]; bk=[[-1]*m for _ in range(n)]
def c(k,j):
    a,b=P[j]; mid=(a+b)/2; return ((mid-exp[k])/2.5)**2 - 6*(b-a)
for j in range(m): dp[0][j]=c(0,j)
for k in range(1,n):
    best=INF;bj=-1
    for j in range(m):
        if j-1>=0 and dp[k-1][j-1]<best: best=dp[k-1][j-1]; bj=j-1
        if best<INF: dp[k][j]=best+c(k,j); bk[k][j]=bj
j=min(range(m),key=lambda j:dp[n-1][j]); sel=[0]*n
for k in range(n-1,-1,-1): sel[k]=j; j=bk[k][j]
starts=[0.0]+[P[j][1]-0.05 for j in sel]; ends=[P[j][0]+0.05 for j in sel]+[end]
for i,(a,b) in enumerate(zip(starts,ends)): print(i,round(a,2),round(b,2),round(exp[i-1] if i else 0,1),T[i][:40])
json.dump({'starts':starts,'ends':ends},open('al.json','w'))
