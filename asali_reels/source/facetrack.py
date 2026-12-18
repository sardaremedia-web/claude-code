import cv2,sys,numpy as np,json
src,out,dur=sys.argv[1],sys.argv[2],float(sys.argv[3])
cas=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
cap=cv2.VideoCapture(src);sf=cap.get(5);N=int(dur*50)
H=np.full(N,np.nan);C=np.full(N,np.nan);prev=None
fi=-1;frame=None
for i in range(N):
  want=int(round(i/50*sf))
  while fi<want:
    ok,frame=cap.read();fi+=1
    if not ok:break
  if frame is None:break
  g=cv2.cvtColor(cv2.resize(frame,(540,960)),cv2.COLOR_BGR2GRAY)
  fs=[r*2 for r in cas.detectMultiScale(g,1.1,5,minSize=(60,60))]
  fs=[r for r in fs if 130<=r[2]<=330 and 150<r[0]+r[2]/2<930 and 300<r[1]+r[3]/2<1050]
  if not fs:continue
  if prev is not None: r=min(fs,key=lambda r:abs(r[0]+r[2]/2-prev[0])+abs(r[1]+r[3]/2-prev[1])-0.5*r[2])
  else: r=max(fs,key=lambda r:r[2])
  x,y,w,h=r;prev=(x+w/2,y+h/2)
  H[i]=y-0.42*h; C[i]=y+1.22*h
def fill(a):
  idx=np.arange(len(a));m=~np.isnan(a)
  return np.interp(idx,idx[m],a[m])
H=fill(H);C=fill(C)
# robust smoothing: min/max envelope over 0.4s then gaussian
def _win(a,k,f):
  p=k//2;b=np.pad(a,p,mode='edge');return np.array([f(b[i:i+k]) for i in range(len(a))])
minimum_filter1d=lambda a,k:_win(a,k,np.min)
maximum_filter1d=lambda a,k:_win(a,k,np.max)
def gaussian_filter1d(a,s):
  r=int(3*s);x=np.arange(-r,r+1);k=np.exp(-x*x/(2*s*s));k/=k.sum();return np.convolve(np.pad(a,r,mode='edge'),k,'valid')
med=lambda a,k:_win(a,k,np.median)
H=med(H,51);C=med(C,51)
H=gaussian_filter1d(minimum_filter1d(H,31),8)-25;C=gaussian_filter1d(maximum_filter1d(C,31),8)+25
json.dump([[int(a),int(b)] for a,b in zip(H,C)],open(out,'w'))
print('ok',N,int(H.min()),int(H.max()),int(C.min()),int(C.max()))
