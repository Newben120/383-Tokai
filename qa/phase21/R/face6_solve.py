"""Two-photo bundle for the gangway end: cameras and 3-D points together.
 A = A101 leading at Kozoji, 2025-06-28 ("JR 383-100 ... (20250628)", CC BY-SA 4.0, 1920 px copy)
 B = A6 leading, 2025-01-18 ("JRC Series383-A6 Shinano-8", CC0, 1920 px copy)
Every point of the face is used as a mirrored pair (+z / -z), so one photograph
already constrains it; two give x, y and z. Scale and the position along the car
come from the crew door, the paint bands and the 2.00 m window pitch on the side.
python face6_solve.py shape.json out.json"""
import sys,json,numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
S=np.array(json.load(open(sys.argv[1])));Bz=lambda y:np.interp(y,S[:,0],S[:,1])
C=(960,640);N=None
# name: (A left, A right, B left, B right) image points; viewer's left is z<0.
PAIR={
'door top':((1232.2,560),(1368.9,560),(294.8,382),(489.4,380)),
'door cap line':((1233.3,603.9),(1369.4,603.1),(289.2,450),(482.9,449.6)),
'door frame low':((1236.7,774.4),(1372.5,773.3),(272.1,699.2),(467.5,700.8)),
'band black':((1235.6,808.9),(1373.1,807.8),(267.1,753.3),(463.3,754.6)),
'orange top':((1235.6,813.9),(1373.1,813.1),(267.1,760.8),(463.3,762.1)),
'orange low':((1235.8,820),(1373.2,819.4),(266.7,771.3),(463.0,772.1)),
'door low':((1236.7,886.4),(1373.1,885.6),(263.3,867.9),(458.3,870.4)),
'step in':((1236.7,913.9),(1373.1,913.3),(263.3,910),(456.3,913.8)),
'step out':((1217.5,915),(1389.7,914),(238.8,913),(484.2,916.5)),
'fold':((1216.7,926.7),(1390.6,926.1),(237.5,930.8),(486.7,935)),
'lip':((1216.9,943.9),(1390.6,942.8),(240,954.6),(488.3,957.5)),
'glass out up':((1245.8,617.2),(1358.9,616.4),(301.3,471.7),(461.7,470.8)),
'glass out low':((1248.3,766.7),(1360.3,764.2),(285.4,689.6),(449.2,689.6)),
'glass in up':((1290.8,616.7),(1313.9,616.4),(365,471.7),(397.9,470.8)),
'glass in low':((1292.8,765.8),(1316.7,765),(350.8,689.6),(383.3,689.6)),
'lamp in up':((1211.1,826.1),(1396.4,824.4),(231.7,778.8),(499.2,780.4)),
'lamp out up':((1137.2,825.8),(1463.9,824.4),(145.8,779.6),(615.4,783.8)),
'lamp in low':((1211.4,858.9),(1397.2,857.5),(230,827.5),(499.2,830.4)),
'lamp out low':((1145.8,858.9),(1458.3,857.2),(151.7,828.3),(602.1,832.1)),
'head':((1190,842.5),(1412.5,841.7),(217.9,804.6),(537.1,807.5)),
'up in up':((1201.7,566.7),(1398.6,565.3),(255,395.8),(531.7,396.3)),
'up out up':((1164.2,566.1),(1433.6,565.6),(211.7,396.7),(588.3,399.6)),
'up in low':((1201.7,592.2),(1398.3,592.2),(252.5,435.4),(529.2,434.2)),
'up out low':((1164.2,593.3),(1433.1,591.9),(207.1,436.3),(586.7,436.3)),
'skirt in up':((1216.1,946.5),(1386.7,945.5),(248.3,960.8),(494.2,970)),
'skirt in low':((1216.1,999.4),(1386.7,999.4),(248.3,1050),(492,1048)),
'blade joint up':((1222.2,1001.7),(1380.6,1001.1),(250.8,1050.4),(482.5,1049.2)),
'blade joint low':((1223.6,1024.4),(1381.7,1021.7),(250.8,1079.6),(475,1084.6)),
'shield in up':((1220.3,620),(1381.7,616.7),(270.8,471.7),(500,472.5)),
}
# centre-line points: A, B
MID={'door top':((1300.8,551.7),(392.5,375)),'cap line':((1302.2,603.9),(384.2,449.6)),'frame low':((1304.4,773.9),(366.7,699.2)),
'band black':((1305.3,808.9),(364.6,753.8)),'orange top':((1305.3,813.9),(364.3,761.3)),'orange low':((1305.3,820),(363.8,770.8)),'door low':((1305.3,886.4),(359.6,868.8)),'blade up':((1305,1003.6),None),'blade low':((1305,1029.2),(366.7,1088.8))}
# single points on one side: name,(side, A, B)
ONE={'sign tl':(-1,(1127.2,782.2),(138.3,714.2)),'sign tr':(-1,(1200,782.2),(217.5,714.2)),'sign br':(-1,(1200,811.7),(214.6,756.7)),'sign bl':(-1,(1127.2,811.7),(135.8,756.7)),
'shield low L':(-1,(1222.2,740.3),(257.1,651.7)),'frame low L':(-1,(1234.2,749.4),(270,663.3)),'shield low R':(1,(1384.7,763.6),(482.5,691.7)),
'tail L':(-1,(1154.7,842.2),None),'tail R':(1,(1445.6,840),None),'hole':(1,(1400.6,963.9),(515.4,991.7)),'slot1 a':(1,(1408.3,960.6),(529.2,986.7)),'slot1 b':(1,(1418.6,960.6),(543.8,986.7)),'slot2 a':(1,(1425.6,960),(559.6,985.8)),
'pin up':(0,(1302.5,899.4),(343.8,887.5)),'pin low':(0,(1302.5,938.6),(342.9,946.3))}
# B, body side z=+Bz(y): distance from door centre toward the nose, height, px, py
D=9.366
SIDE=[(.306,2.541,758,549),(-.306,2.541,793.5,563),(.306,1.337,740,818.5),(-.306,1.337,774.5,826),(0,1.123,741,872),
(None,2.905,740,470),(None,2.905,780,485.3),(None,2.905,814.5,498.8),(None,1.724,785,740.5),(None,1.724,800,744),(None,1.724,838,754),(None,1.701,786,745.5),(None,1.701,820,754),(None,1.571,786,773.5),(None,1.571,820,781.5),(None,1.571,836,785.5),
(None,1.724,1000,796),(None,1.724,1100,824),(None,1.724,1200,850)]
PIL=[(-4.75,987.9,690),(-2.75,1062.9,720),(-.75,1128.9,740),(1.25,1184.3,760),(3.25,1234.3,775),(5.25,1277.9,790),(7.25,1316.4,800)]
names=list(PAIR);mids=list(MID);ones=list(ONE)
def cam(v,X):
    r=R.from_rotvec(v[:3]).as_matrix();c=(np.atleast_2d(X)-v[3:6])@r.T;f=np.exp(v[6]);return np.c_[C[0]+f*c[:,0]/c[:,2],C[1]+f*c[:,1]/c[:,2]]
np_,nm,no=len(names),len(mids),len(ones)
def unpack(v):
    a,b=v[:7],v[7:14];q=v[14:];P=q[:3*np_].reshape(-1,3);M=q[3*np_:3*np_+2*nm].reshape(-1,2);O=q[3*np_+2*nm:3*np_+2*nm+3*no].reshape(-1,3);return a,b,P,M,O,v[-1]
# image observations of the free points, flattened once so that one residual call is two projections
OBS={0:[],1:[]};TAG={0:[],1:[]}
def _add(t,i,cs):
    for k,m in enumerate(cs):
        if m is not None:OBS[k].append((i,*m));TAG[k]+=[t+' AB'[k+1]+' u',t+' AB'[k+1]+' v']
for i,n in enumerate(names):
    q=PAIR[n];_add(n+' L',2*i,(q[0],q[2]));_add(n+' R',2*i+1,(q[1],q[3]))
for i,n in enumerate(mids):_add(n+' M',2*np_+i,MID[n])
for i,n in enumerate(ones):_add(n+' 1',2*np_+nm+i,ONE[n][1:])
IX=[np.array([o[0] for o in OBS[k]]) for k in (0,1)];UV=[np.array([o[1:] for o in OBS[k]],float) for k in (0,1)]
DOOR=np.array([q for q in SIDE if q[0] is not None],float);LINE=[q for q in SIDE if q[0] is None]
XS=np.linspace(-9.7,9,60);YS=np.linspace(1.9,2.7,9)
LX=np.concatenate([np.c_[XS,0*XS+y,0*XS+Bz(y)] for _,y,_,_ in LINE]);PXL=np.concatenate([np.c_[0*YS+x,YS,Bz(YS)] for x,_,_ in PIL])
def res(v,full=False):
    a,b,P,M,O,D=unpack(v);F=[-1,1,1]
    X=np.concatenate([np.stack([P*[-1,1,-1],P*[-1,1,1]],1).reshape(-1,3),np.c_[-M[:,0],M[:,1],0*M[:,0]],O*F])
    out=[(cam(c,X[IX[k]])-UV[k]).ravel() for k,c in ((0,a),(1,b))]
    out.append((cam(b,np.c_[-(D+DOOR[:,0]),DOOR[:,1],Bz(DOOR[:,1])])-DOOR[:,2:]).ravel())
    q=cam(b,LX).reshape(len(LINE),-1,2);ln=[]
    for w,(_,y,px,py) in zip(q,LINE):o=np.argsort(w[:,0]);ln.append(np.interp(px,w[o,0],w[o,1])-py)
    q=cam(b,PXL).reshape(len(PIL),-1,2)
    for w,(x,px,py) in zip(q,PIL):o=np.argsort(w[:,1]);ln.append((np.interp(py,w[o,1],w[o,0])-px)*.7)
    out.append(np.array(ln))
    if full:return np.concatenate(out),TAG[0]+TAG[1]+['door %s'%k for k in range(2*len(DOOR))]+['line y=%.3f@%d'%(y,x) for _,y,x,_ in LINE]+['pillar %.2f'%x for x,_,_ in PIL]
    z0=np.array([ONE[n][0]==0 for n in ones])
    return np.r_[np.concatenate(out),(P[:,0]-PX)/.25,(O[:,0]-10.4)/.25,(M[:,0]-10.45)/.25,(D-9.366)/.07,O[z0,2]/.05]
PX=np.full(np_,10.42)
def look(e,t):
    z=np.subtract(t,e);z=z/np.linalg.norm(z);x=np.cross(z,[0,1,0]);x/=np.linalg.norm(x);return np.array([x,np.cross(z,x),z])
def run(eA,eB,fA,fB):
    ya=lambda py,p0,s:1.52-(py-p0)*s
    P0=np.array([[10.42,1.52-(PAIR[n][0][1]-815)/167,abs(PAIR[n][1][0]-PAIR[n][0][0])/334] for n in names]);M0=np.array([[10.45,1.52-(MID[n][0][1]-815)/167] for n in mids])
    O0=np.array([[10.4,1.52-(ONE[n][1][1]-815)/167,(ONE[n][1][0]-1304)/167] for n in ones])
    v0=np.r_[R.from_matrix(look(eA,[-10.4,1.9,0])).as_rotvec(),eA,np.log(fA),R.from_matrix(look(eB,[-10.4,1.9,0])).as_rotvec(),eB,np.log(fB),P0.ravel(),M0.ravel(),O0.ravel(),9.366]
    # shift principal-ray guesses: aim so that the face lands where it is in the frame
    for k,(u,w) in ((0,(1304,815)),(7,(364,765))):
        def g(r):v=v0[k:k+7].copy();v[:3]=r;return np.r_[cam(v,[-10.45,1.52,0])[0]-(u,w),(cam(v,[-10.45,2.52,0])[0][0]-u)*.3]
        v0[k:k+3]=least_squares(g,v0[k:k+3]).x
    return least_squares(res,v0,loss='soft_l1',f_scale=1.0,max_nfev=400,x_scale='jac')
if __name__=='__main__':
    best=None
    for eA,eB,fA,fB in (([-75,4,-14],[-25,1.3,8],12000,3300),([-55,4,-10],[-22,1.0,7],8500,2700),([-110,6,-20],[-32,1.5,11],17000,4300)):
        r=run(np.array(eA,float),np.array(eB,float),fA,fB);a,b,*_=unpack(r.x);print('start',eA,eB,'-> cost %.1f'%r.cost,'A',a[3:6].round(2),round(np.exp(a[6])),'B',b[3:6].round(2),round(np.exp(b[6])),'D',round(r.x[-1],3))
        if best is None or r.cost<best.cost:best=r
    v=best.x;e,t=res(v,True);print('rms px',np.sqrt((e**2).mean()).round(2),'max',np.abs(e).max().round(2))
    for i in np.argsort(-np.abs(e))[:16]:print('   %-24s %6.2f'%(t[i],e[i]))
    a,b,P,M,O,D=unpack(v);J=best.jac;cov=np.linalg.pinv(J.T@J)*max(2*best.cost/max(1,len(e)-len(v)+40),.05);sg=np.sqrt(np.diag(cov))[14:]
    for i,(n,p) in enumerate(zip(names,P)):print('%-16s ax %.3f y %.3f z %.3f  ±%.3f %.3f %.3f'%(n,*p,*sg[3*i:3*i+3]))
    for i,(n,p) in enumerate(zip(mids,M)):print('M %-14s ax %.3f y %.3f  ±%.3f %.3f'%(n,*p,*sg[3*np_+2*i:3*np_+2*i+2]))
    for i,(n,p) in enumerate(zip(ones,O)):print('1 %-14s ax %.3f y %.3f z %.3f  ±%.3f'%(n,*p,sg[3*np_+2*nm+3*i]))
    cams={}
    for n,c in (('a101',a),('a6',b)):
        r=R.from_rotvec(c[:3]).as_matrix();cams[n]=dict(no=6,eye=c[3:6].tolist(),right=r[0].tolist(),down=r[1].tolist(),ahead=r[2].tolist(),f=float(np.exp(c[6])),c=list(C),size=[1920,1280],time='day')
    json.dump(dict(cams=cams,pairs={n:p.tolist() for n,p in zip(names,P)},mid={n:p.tolist() for n,p in zip(mids,M)},one={n:p.tolist() for n,p in zip(ones,O)},D=D),open(sys.argv[2],'w'),indent=1)
