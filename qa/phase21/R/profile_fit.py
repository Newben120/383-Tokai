"""Joint solution of the two licensed Nagano-end photographs.
Side datum = printed lines already registered to A4's broadside scans
(white pin line 2.764 m, stripe edges) + axle; centre-line points are free (x,y).
Readings are in zoomed-crop pixels (nose x3 from 100,80; end x4 from 490,150)."""
import json,sys,numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
W,H=960,720
N=lambda x,y:(100+x/3,80+y/3)
E=lambda x,y:(490+x/4,150+y/4)
Z=1.42
# name, xyz, reading, (wx,wy)
nose=[('pin',(7.24,2.764,-1.41),N(1950,370),(0,1)),('stripe top',(7.35,1.701,-Z),N(1900,897),(0,1)),('stripe mid',(7.35,1.571,-Z),N(1900,957),(0,1)),
 ('thin low',(7.35,1.522,-Z),N(1900,983),(0,1)),('stripe top f',(8.75,1.701,-Z),N(1200,899),(0,1)),('thin low f',(8.75,1.522,-Z),N(1200,984),(0,1)),
 ('door f',(8.605,2.0,-Z),N(1277,800),(1,0)),('door r',(8.095,2.0,-Z),N(1523,800),(1,0)),('axle',(7.7925,.43,-.98),N(1658,1550),(1,.6))]
end=[('pin',(7.35,2.764,1.41),(40+1838/4,220+272/4),(1,1)),('white top',(7.35,1.724,Z),(40+1838/4,220+797/4),(1,1)),
 ('lamp L',(None,None,.578),E(575,1238),(1,0)),('lamp R',(None,None,-.578),E(1218,1236),(1,0))]
# centre-line features: nose reading, end reading (y only). None = not visible
C={'white/black edge':(N(690,330),E(880,470)),'glass top':(None,E(880,508)),'glass foot':(N(243,868),E(880,1037)),
 'sign centre':(None,E(903,1233)),'stripe white top':(N(62,1118),E(885,1358)),'orange top':(N(47,1131),E(885,1366)),'orange low':(N(36,1150),E(885,1388)),
 'hull edge':(N(265,1410),E(885,1660)),'skirt knee':(N(372,1580),E(885,1852)),'skirt foot':(N(335,1670),E(880,1946)),'roof .3':(N(900,190),None),'roof .6':(N(1100,95),None),'roof crest':(N(1420,56),None),
 'chin a':(N(33,1200),None),'chin b':(N(60,1270),None),'chin c':(N(140,1350),None),'brow':(N(560,500),None),'nose a':(N(120,1000),None)}
keys=list(C)
def cam(v):return R.from_rotvec(v[:3]).as_matrix(),v[3:6],np.exp(v[6])
def pj(v,X):
    r,e,f=cam(v);c=r@(np.asarray(X)-e);return np.array([W/2+f*c[0]/c[2],H/2+f*c[1]/c[2]])
def look(eye,t):
    z=np.subtract(t,eye);z/=np.linalg.norm(z);x=np.cross(z,[0,1,0]);x/=np.linalg.norm(x);return np.array([x,np.cross(z,x),z])
guess={'white/black edge':(9.7,2.92),'glass top':(9.8,2.85),'glass foot':(10.55,1.9),'sign centre':(10.75,1.55),'stripe white top':(11,1.3),'orange top':(11.02,1.29),'orange low':(11.05,1.25),'hull edge':(10.6,.7),'skirt knee':(10.4,.4),'skirt foot':(10.45,.15),'roof .3':(9.4,3.2),'roof .6':(9,3.35),'roof crest':(8.4,3.44),'chin a':(11.05,1.1),'chin b':(11,1),'chin c':(10.8,.8),'brow':(10,2.6),'nose a':(10.9,1.6)}
def unpack(p):return p[:7],p[7:14],p[14:].reshape(-1,2)
def res(p):
    a,b,q=unpack(p);r=[]
    for _,X,m,w in nose:r+=list((pj(a,X)-m)*w)
    s=q[keys.index('sign centre')]
    for _,X,m,w in end:
        if X[0] is None:X=(s[0],s[1],X[2])
        r+=list((pj(b,X)-m)*w)
    for (n,(m1,m2)),(x,y) in zip(C.items(),q):
        if m1:r+=list(pj(a,(x,y,0))-m1)
        if m2:r+=[pj(b,(x,y,0))[1]-m2[1]]
    # datum: overall length (nose tip), horizon height of the telephoto, roll
    r+=[(max(q[:,0])-11.0575)/.04,(b[4]-2.72)/.06,(a[4]-1.6)/.4,(a[3]-8.9)/.5,(np.log(-a[5])-np.log(40))/.35]
    for v in (a,b):r.append(np.degrees(np.arcsin(cam(v)[0][0][1]))/1.5)
    # glass top and sign are not on the side silhouette: tie them to the slope weakly
    g=q[keys.index('glass top')];r.append((g[0]-(q[0][0]+.07))/.02);r.append((s[0]-10.75)/.03)
    return np.array(r)
best=None
for dn in (30,45):
  for de in (30,):
    ea=(8.6,1.75,-dn);eb=(10+de,2.72,2.5)
    p=np.r_[R.from_matrix(look(ea,(9,1.9,0))).as_rotvec(),ea,np.log(165*(dn-1.4)),R.from_matrix(look(eb,(10,1.8,0))).as_rotvec(),eb,np.log(138*de),np.array([guess[k] for k in keys]).ravel()]
    s=least_squares(res,p,loss='soft_l1',f_scale=1.5,x_scale='jac',max_nfev=150)
    if best is None or s.cost<best.cost:best=s
a,b,q=unpack(best.x);r=res(best.x)
print('cost',round(best.cost,2),'nose eye',a[3:6].round(2),'f',round(np.exp(a[6])),'| end eye',b[3:6].round(2),'f',round(np.exp(b[6])))
for n,X,m,w in nose:print('  nose %-13s'%n,((pj(a,X)-m)*np.sign(w)).round(1))
for n,X,m,w in end[:2]:print('  end  %-13s'%n,(pj(b,X)-m).round(1))
for k,(x,y) in zip(keys,q):
    m1,m2=C[k];print('  %-17s x %.3f y %.3f'%(k,x,y),'nose',(pj(a,(x,y,0))-m1).round(1) if m1 else '-','end',round(pj(b,(x,y,0))[1]-m2[1],1) if m2 else '-')
def pack(v,no,t='day'):
    r,e,f=cam(v);return dict(no=no,eye=e.tolist(),right=r[0].tolist(),down=r[1].tolist(),ahead=r[2].tolist(),f=float(f),vfov=float(2*np.degrees(np.arctan(H/2/f))),time=t)
json.dump(dict(nose=pack(a,1),end=pack(b,1),profile={k:list(map(float,v)) for k,v in zip(keys,q)}),open(sys.argv[1],'w'),indent=1)
