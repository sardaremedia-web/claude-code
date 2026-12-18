import cv2,sys,numpy as np,os
src,ofd,fps=sys.argv[1],sys.argv[2],50
cas=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
cap=cv2.VideoCapture(src);sf=cap.get(5);n=int(cap.get(7));hits=[];last=None
step=5
for i in range(0,int(n/sf*fps),step):
  t=i/fps;cap.set(1,int(t*sf));ok,f=cap.read()
  if not ok:break
  g=cv2.cvtColor(cv2.resize(f,(540,960)),cv2.COLOR_BGR2GRAY)
  fs=cas.detectMultiScale(g,1.1,6,minSize=(50,50))
  if len(fs): x,y,w,h=max(fs,key=lambda r:r[2]*r[3])*2;last=(x,y,w,h)
  elif last is None: continue
  x,y,w,h=last
  x0,y0,x1,y1=max(0,x-int(.1*w)),max(0,y-int(.35*h)),x+int(1.1*w),y+int(1.3*h)
  p=f'{ofd}/{i:05d}.png'
  if not os.path.exists(p):continue
  o=cv2.imread(p,-1)
  a=o[y0:y1,x0:x1,3]
  cov=(a>60).mean()
  if cov>0.005: hits.append((round(t,1),round(cov,3),(x0,y0,x1,y1)))
for h in hits:print(h)
print('n',len(hits))
