"""Paint boundaries read automatically from the seven registered (undistorted) photographs."""
import cv2,json,numpy as np
from scipy.ndimage import gaussian_filter1d
R=dict(a5=(1165,1845,620,1000),a9=(560,1590,600,1435),a7=(1165,1752,690,960),s7=(103,650,740,1040),a8=(520,1640,860,1230),h9=(878,1342,740,940),s2=(222,1040,740,1130))
OUT={}
for k,(x0,x1,y0,y1) in R.items():
    im=cv2.imread('u1-%s.png'%k).astype(np.float32);b,g,r=cv2.split(im);o=np.clip(r-b,0,None)-.0*g;lum=im.mean(2)
    step=max(1,(x1-x0)//110);E={'top':[],'low':[],'black':[],'hull':[]};last=None
    for x in range(x0,x1,step):
        c=gaussian_filter1d(o[:,max(0,x-1):x+2].mean(1),.8);L=gaussian_filter1d(lum[:,max(0,x-1):x+2].mean(1),.8)
        seg=c[y0:y1];pk=seg.max()
        if pk<70:continue
        yp=y0+int(seg.argmax())
        if last is not None and abs(yp-last)>45:
            w=c[max(y0,int(last)-30):int(last)+30]
            if w.max()<70:continue
            yp=max(y0,int(last)-30)+int(w.argmax())
        pk=c[yp];h=pk*.5;a=yp
        while a>y0 and c[a]>h:a-=1
        d=yp
        while d<y1 and c[d]>h:d+=1
        top=a+(h-c[a])/(c[a+1]-c[a]+1e-6);low=d-(h-c[d])/(c[d-1]-c[d]+1e-6);last=yp
        if low-top>90:continue
        E['top'].append((x,round(float(top),2)));E['low'].append((x,round(float(low),2)))
        # white line above the band, then black
        i=int(top)-1;W=L[max(0,i-12):i+1].max();j=i-12+int(L[i-12:i+1].argmax())
        while j>i-60 and L[j]>(W+L[max(0,j-14):j+1].min())/2:j-=1
        if W-L[max(0,j-10):j+1].min()>40:E['black'].append((x,j+.5))
    OUT[k]=E
    v=cv2.imread('u1-%s.png'%k)
    for n,col in (('top',(255,0,255)),('low',(255,255,0)),('black',(0,255,0))):
        for x,y in E[n]:cv2.circle(v,(int(x),int(round(y))),1,col,-1)
    v=v[y0-60:y1,x0-20:x1+20];z=900/v.shape[1];OUT[k]['_v']=cv2.resize(v,None,fx=z,fy=z)
I=[OUT[k].pop('_v') for k in R];h=[i.shape[0] for i in I]
def st(l):
    H=sum(i.shape[0] for i in l);return np.vstack(l)
A,B=st(I[:3]+[I[6]]),st(I[3:6]);H=max(A.shape[0],B.shape[0]);A,B=[cv2.copyMakeBorder(q,0,H-q.shape[0],0,0,cv2.BORDER_CONSTANT) for q in(A,B)]
cv2.imwrite('edges1.png',np.hstack([A,B]));json.dump(OUT,open('edges1.json','w'));print({k:{n:len(v) for n,v in e.items()} for k,e in OUT.items()})
