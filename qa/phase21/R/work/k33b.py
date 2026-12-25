import numpy as np,json
from scipy.optimize import least_squares
P='/tmp/claude-0/s/271313613283/scratchpad/'
# X centre of dark pillars on the window belt (z=+1.426), at the third rib (Y0 free)
u=np.array([342,425.5,521.3,632.2,761.2,914,1098.7]);X=np.array([-4.75,-2.75,-.75,1.25,3.25,5.25,7.206])
def rot(r):
    th=np.linalg.norm(r)+1e-12;k=r/th;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(th)*K+(1-np.cos(th))*K@K
R0=np.array([[1,0,0],[0,-1,0],[0,0,-1.]]) # rows right,down,ahead
def cam(q):
    f,e,r=np.exp(q[0])*1000,q[1:4],q[4:7];R=R0@rot(r);return f,e,R
def pr(q,Xw,body=True):
    f,e,R=cam(q);Xw=np.asarray(Xw,float)
    if body:
        c,s_=np.cos(q[8]),np.sin(q[8]);y,z=Xw[:,1]-.6,Xw[:,2];Xw=np.c_[Xw[:,0],.6+c*y-s_*z,s_*y+c*z]
    d=(Xw-e)@R.T;return np.stack([960+f*d[:,0]/d[:,2],640+f*d[:,1]/d[:,2]],1)
L=lambda x:np.interp(x,[272,1210],[770,660.6])
W=1.426
pts=[([x,2.224,W],[a,None]) for x,a in zip(X,u)]
# white line above windows (top edge y?) and band edges: heights taken from the model paint
from collections import namedtuple
H={'line':2.735,'orangeTop':1.785}
def res(q,full=False):
    r=[];Xw=np.array([p[0] for p in pts]);uv=pr(q,Xw);r+=list((uv[:,0]-u))
    # rib 3 passes through (x,L(x)); height unknown => q[7]
    a=pr(q,np.c_[X,np.full(7,q[7]),np.full(7,W)]);r+=list((a[:,1]-L(a[:,0]))*.5)
    # rail contact line for near rail y=0,z=.5335 : photo points on the near rail head
    # orange band top (Y=1.80): photo (330,827),(1210,769.5),(1480,755.5)  sole Y=.842: (400,937),(1050,957),(1495,963)
    for (x,y),h,w,zz in RP:
        # vertical distance to the projected 3D line
        A=pr(q,np.array([[-9,h,zz],[10,h,zz]]));yy=A[0,1]+(x-A[0,0])*(A[1,1]-A[0,1])/(A[1,0]-A[0,0]);r.append((y-yy)*w)
    w=pr(q,np.array([[-6.075,0,.62],[6.075,0,.62],[8.325,0,.62]]),False);r+=list(((w-np.array([[398,1042],[1152,1123],[1399,1150]]))*[.5,.5]).ravel())
    r+=list(pr(q,[[10.475,2.224,1.426]])[:,0]-1492);r+=[pr(q,[[9.685,2.224,1.40]])[0,0]-1396]
    r.append((q[7]-2.224)/.02);r.append(q[8]/.05)
    return np.array(r)
import sys
RP=[]
# horizontal paint lines on the belt: (photo x,y), height, weight, z
RP=[((330,825),1.724,.5,W),((1212,767),1.724,.5,W),((1480,756),1.724,.5,W),((272,703),2.763,.5,W),((1210,546),2.763,.5,W),((1480,497),2.763,.5,W)]
best=None
for f in (1.5,2.5,4,7):
  for d in (12,20,30,45):
    for yaw in (-.9,-.6,-.3,.3,.6,.9):
      q0=np.r_[np.log(f),3,1.6,d,0,yaw,0,2.224,0]
      # aim so that the car centre is in frame
      e=np.array([10+ (d*np.tan(abs(yaw)))*.5,1.6,d*.6+2]);q0[1:4]=e
      try:s=least_squares(res,q0,x_scale=[.1,1,1,1,.1,.1,  .1,.05,.05],max_nfev=400)
      except Exception:continue
      f_,e_,R_=cam(s.x)
      if e_[2]<4:continue
      if best is None or s.cost<best.cost:best=s
q=best.x;f,e,R=cam(q);print('cost',best.cost,'f',f,'eye',e,'rib',q[7],'roll deg',np.degrees(q[8]));print(np.round(res(q),2))
def solveX(px,z,y=2.224):
    a=pr(q,np.c_[np.linspace(-11.5,11,4501),np.full(4501,y),np.full(4501,z)]);return np.interp(px,a[:,0],np.linspace(-11.5,11,4501))
for n,px,z,m in [('rear frame outer',1209,1.43,None),('rear pax door win L',1364,1.40,None),('body rear end',1494,1.426,10.475),('front frame outer',272.5,1.43,None),('pax door win L',242,1.40,None),('pax door win R',253.5,1.40,None),('paint/steel',212.5,1.426,None),('handrail rear',198.3,1.49,None),('handrail front',183.5,1.47,None),('crew win L',186.5,1.405,None),('crew win R',194.8,1.405,None)]:print(n,round(float(solveX(px,z)),3),m)
c=dict(no=6,eye=e.tolist(),right=R[0].tolist(),down=R[1].tolist(),ahead=R[2].tolist(),f=f,c=[960,640],size=[1920,1280],photo=33,vfov=float(np.degrees(2*np.arctan(640/f))))
json.dump({'k33':c},open(P+'cam33.json','w'))

for k in range(7):print(X[k],round(float(solveX(u[k],W)),3),end=' | ')
w=pr(q,np.array([[-8.325,0,.62],[-6.075,0,.62],[6.075,0,.62],[8.325,0,.62]]),False);print(w.round(1).tolist())
for n,px,y in [('louvre L',215.5,2.4),('louvre R',225.5,2.4),('pax frame L',228,2.224),('pax frame R(near)',255.5,2.224)]:print(n,round(float(solveX(px,1.426,y)),3))
