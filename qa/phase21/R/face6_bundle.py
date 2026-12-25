"""Multi-photo bundle for the gangway end (production cars). Photographs, all from Wikimedia Commons:
 a101 A101 at Kozoji 2025-06-28 (CC BY-SA 4.0)      a6  A6, 2025-01-18 (CC0)
 a205 Kumoha383-17 / A205 (CC BY-SA 3.0)             a7  A7 at Matsumoto 2018-03-11 (CC0)
Coordinates are in the 1920 px wide copies. Suffix L/R: mirrored points at -z/+z, M: centre line.
Points named with '!' belong to one side only. python face6_bundle.py shape.json seed.json out.json"""
import sys,json,re,numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
import face6_solve as F2
S=np.array(json.load(open(sys.argv[1])));Bz=lambda y:np.interp(y,S[:,0],S[:,1])
seed=json.load(open(sys.argv[2]));OBS={'a101':{},'a6':{},'a205':{},'a7':{}}
for n,q in F2.PAIR.items():
    for k,i in (('a101',0),('a6',2)):OBS[k][n+' L'],OBS[k][n+' R']=q[i],q[i+1]
for n,q in F2.MID.items():
    for k,i in (('a101',0),('a6',1)):
        if q[i]:OBS[k][n+' M']=q[i]
ONES={'sign tl':-1,'sign tr':-1,'sign br':-1,'sign bl':-1,'shield low L':-1,'frame low L':-1,'shield low R':1,'slot1 a':1,'slot1 b':1,'slot2 a':1,'rear up':1,'rear low':1,'glass rear up':1,'glass rear low':1}
for n in list(ONES):
    if n in F2.ONE:
        for k,i in (('a101',1),('a6',2)):
            if F2.ONE[n][i]:OBS[k][n+'!']=F2.ONE[n][i]
OBS['a6']['rear up!']=(739.6,477.9);OBS['a6']['rear low!']=(736.7,717.5)
def rd(s):return {m[0].strip():(float(m[1]),float(m[2])) for m in re.findall(r'([^;=]+)=([\d.]+),([\d.]+)',s)}
OBS['a205']=rd('''door cap line R=254.0,307.2;cap line M=193.8,320;glass in up R=197.9,342.1;glass out up R=243.8,333.8;glass in low R=181.3,587.9;glass out low R=222.9,590.8;glass in low L=161.3,587.5;glass out low L=129.2,585.8;
shield in up R=259.2,334.6;shield low R!=245.4,590.8;rear up!=556.3,315;rear low!=563.3,594.2;glass rear up!=541.7,325;glass rear low!=543.3,582.5;up in up R=291.7,245.2;up out up R=343.3,242.5;up in low R=285.8,292.1;up out low R=337.5,288.8;
lamp in up R=259.2,695;lamp out up R=368.3,696.3;lamp out low R=353.8,754.2;lamp in low R=260,750;door low R=235,795.4;door low M=172.5,784.6;door low L=125.4,777.5;step in R=240.5,842;step out R=257.5,844.2;fold R=261.2,869.2;lip R=275,891.2;
skirt in low R=302.5,980;blade joint up R=295,982.5;blade joint low R=278.8,1029.2;slot1 a!=323.8,924.2;slot1 b!=335.8,925.4;slot2 a!=348.3,926.3''')
OBS['a7']=rd('''door top L=1411,501.9;door top R=1649,501.9;door top M=1531,493.3;door cap line L=1415.7,588.1;cap line M=1536.7,586.7;door cap line R=1655.2,584.8;door frame low L=1430,902.9;frame low M=1551.9,901;door frame low R=1671.9,897.1;
glass out up L=1438.1,611.4;glass in up L=1518.1,611;glass in up R=1558.6,609.5;glass out up R=1638.1,608.6;glass out low L=1450,887.1;glass in low L=1529.5,886.7;glass in low R=1570.5,883.8;glass out low R=1648.6,883.3;
shield in up L=1398.1,613.3;shield low L!=1405.7,841;frame low L!=1428.6,857.1;shield in up R=1676.7,611.4;shield low R!=1686.7,879;up out up L=1285.2,521.9;up in up L=1354.8,521;up in low L=1358.1,570;up out low L=1288.1,571;up in up R=1698.1,517.6;up out up R=1751.9,518.1;up out low R=1755.2,564.3;up in low R=1701.4,564.8;
sign tl!=1231.7,918.3;sign tr!=1371.7,918.3;sign br!=1371.7,972.6;sign bl!=1231.7,972.6;band black L=1430.9,966.1;band black M=1552.6,963;band black R=1671.7,959.6;orange top L=1430.9,975.7;orange top M=1552.6,973;orange top R=1671.7,969.6;orange low L=1431,987;orange low M=1553,983.9;orange low R=1672,979.6;
lamp out up L=1246.5,999.1;lamp in up L=1387,998.7;lamp in low L=1387.4,1058.7;lamp out low L=1263.9,1058.7;lamp in up R=1713.5,987;lamp out up R=1817.4,983;lamp out low R=1809.6,1040.9;lamp in low R=1714.8,1047.8;door low L=1433,1107.4;door low M=1554.8,1103.9;door low R=1673,1100.4;
step in L=1433,1159.1;step in R=1673,1150.4;step out L=1401.7,1162.6;step out R=1701.7,1151.7;fold L=1400,1186.1;fold R=1702.6,1177.4;lip L=1398.3,1213;lip R=1700,1200.9;skirt in low L=1395.7,1314.8;skirt in low R=1686.5,1303;blade joint up L=1405.7,1316.1;blade joint up R=1684.3,1306.1;blade joint low L=1413.5,1362.6;
slot1 a!=1724.3,1230.9;slot1 b!=1739.1,1230.9;slot2 a!=1750,1230''')
PP={'a101':(960,640),'a6':(960,640),'a205':(960,596),'a7':(960,720)}
# side plane (z=+Bz): bar ends at +-.2685 m of the crew-door centre, step, paint lines; per photo
SIDE={'a6':[(.2685,2.541,758.3,551),(-.2685,2.541,789.7,565),(.2685,1.337,740.5,818.5),(-.2685,1.337,774,826),(0,1.123,741,872)],
'a205':[(.2685,2.541,615,398.8),(-.2685,2.541,717.5,403.3),(0,1.123,654.6,752.5)]}
LINE={'a6':[(2.905,780,485.3),(2.905,814.5,498.8),(1.724,800,744),(1.724,838,754),(1.571,786,773.5),(1.571,836,785.5),(1.724,1000,796),(1.724,1100,824),(1.724,1200,850)],
'a205':[(2.905,799.6,323.3),(2.905,600.8,305.4),(1.724,799.6,592.9)]}
PIL={'a6':F2.PIL}
K=list(OBS);names=sorted({n[:-2] for o in OBS.values() for n in o if n[-2:] in(' L',' R')});mids=sorted({n[:-2] for o in OBS.values() for n in o if n.endswith(' M')});ones=sorted({n[:-1] for o in OBS.values() for n in o if n[-1]=='!'})
A,B,C=len(names),len(mids),len(ones)
IDX={**{n+' L':2*i for i,n in enumerate(names)},**{n+' R':2*i+1 for i,n in enumerate(names)},**{n+' M':2*A+i for i,n in enumerate(mids)},**{n+'!':2*A+B+i for i,n in enumerate(ones)}}
IX={k:np.array([IDX[n] for n in OBS[k]]) for k in K};UV={k:np.array(list(OBS[k].values()),float) for k in K}
def cam(k,v,X):
    r=R.from_rotvec(v[:3]).as_matrix();c=(np.atleast_2d(X)-v[3:6])@r.T;f=np.exp(v[6]);return np.c_[PP[k][0]+f*c[:,0]/c[:,2],PP[k][1]+f*c[:,1]/c[:,2]]
def world(q):
    P=q[:3*A].reshape(-1,3);M=q[3*A:3*A+2*B].reshape(-1,2);O=q[3*A+2*B:].reshape(-1,3)
    return np.concatenate([np.stack([P*[-1,1,-1],P*[-1,1,1]],1).reshape(-1,3),np.c_[-M[:,0],M[:,1],0*M[:,0]],O*[-1,1,1]])
XS=np.linspace(-9.7,9,60);YS=np.linspace(1.9,2.7,9)
SEC=[1.0,1.337,1.70,2.2,2.6,2.92]  # correction of the half section of the cab at these heights
def dB(y,h):return np.interp(y,SEC,h)
def side(k,v,D,h=np.zeros(6)):
    o=[]
    if k in SIDE:
        d=np.array(SIDE[k],float);o.append((cam(k,v,np.c_[-(D+d[:,0]),d[:,1],Bz(d[:,1])+dB(d[:,1],h)])-d[:,2:]).ravel())
        for y,px,py in LINE[k]:w=cam(k,v,np.c_[XS,0*XS+y,0*XS+Bz(y)+dB(y,h)*(XS<-8.3)]);w=w[np.argsort(w[:,0])];o.append([np.interp(px,w[:,0],w[:,1])-py])
    for x,px,py in PIL.get(k,[]):w=cam(k,v,np.c_[0*YS+x,YS,Bz(YS)]);w=w[np.argsort(w[:,1])];o.append([(np.interp(py,w[:,1],w[:,0])-px)*.7])
    return np.concatenate(o) if o else np.zeros(0)
def pose(k,X0,known,starts,D):
    best=None;ix=[i for i,n in enumerate(OBS[k]) if n in known];Xk=np.array([known[n] for n in OBS[k] if n in known]);uv=UV[k][ix]
    for e,f in starts:
        m=F2.look(np.array(e,float),[-10.4,1.8,0]);v0=np.r_[R.from_matrix(m).as_rotvec(),e,np.log(f)];tgt=uv.mean(0);cen=Xk.mean(0)
        def g(r):v=v0.copy();v[:3]=r;return np.r_[cam(k,v,cen)[0]-tgt,(cam(k,v,cen+[0,1,0])[0][0]-tgt[0])*.2]
        v0[:3]=least_squares(g,v0[:3]).x
        r=least_squares(lambda v:np.r_[(cam(k,v,Xk)-uv).ravel(),side(k,v,D)],v0,loss='soft_l1',f_scale=2,x_scale=[.01,.01,.01,.5,.3,.5,.05],max_nfev=200)
        if best is None or r.cost<best.cost:best=r
    print(k,'pose cost %.1f eye'%best.cost,best.x[3:6].round(2),'f',round(np.exp(best.x[6])));return best.x
if __name__=='__main__':
    known={}
    for n,p in seed['pairs'].items():known[n+' L']=[-p[0],p[1],-p[2]];known[n+' R']=[-p[0],p[1],p[2]]
    for n,p in seed['mid'].items():known[n+' M']=[-p[0],p[1],0]
    for n,p in seed['one'].items():known[n+'!']=[-p[0],p[1],p[2]]
    D=9.30;V=[]
    for k in ('a101','a6'):c=seed['cams'][k];V.append(np.r_[R.from_matrix([c['right'],c['down'],c['ahead']]).as_rotvec(),c['eye'],np.log(c['f'])])
    V.append(pose('a205',None,known,[([-19,2.6,8],1500),([-16,2.6,8],1200),([-17,3,11],1800),([-22,2.6,9],2200)],D))
    V.append(pose('a7',None,known,[([-28,3,-7],3500),([-22,3.2,-6],2600),([-40,3.5,-10],5000)],D))
    q0=[]
    for n in names:q0+=seed['pairs'].get(n,[10.4,1.5,.5])
    for n in mids:q0+=seed['mid'].get(n,[10.4,1.5])
    for n in ones:q0+=seed['one'].get(n,[9.93,2.8 if 'up' in n else 1.95,1.40])
    v0=np.r_[np.concatenate(V),q0,np.zeros(6),D];n7=7*len(K);ax=np.r_[np.arange(A)*3,3*A+np.arange(B)*2,3*A+2*B+np.arange(C)*3]
    def res(v):
        X=world(v[n7:-7]);return np.r_[np.concatenate([(cam(k,v[7*i:7*i+7],X[IX[k]])-UV[k]).ravel() for i,k in enumerate(K)]),np.concatenate([side(k,v[7*i:7*i+7],v[-1],v[-7:-1]) for i,k in enumerate(K)]),(v[n7:-7][ax]-np.array(q0)[ax])/.12,(v[-1]-9.3)/.3,v[-7:-1]/.02]
    r=least_squares(res,v0,loss='soft_l1',f_scale=1.5,x_scale='jac',max_nfev=60);v=r.x;X=world(v[n7:-7]);print('joint cost',round(r.cost,1),'D',v[-1].round(3),'section',dict(zip(SEC,v[-7:-1].round(3).tolist())))
    for i,k in enumerate(K):
        c=v[7*i:7*i+7];e=cam(k,c,X[IX[k]])-UV[k];bad=np.argsort(-np.abs(e).max(1))[:6]
        print(k,'eye',c[3:6].round(2),'f',round(np.exp(c[6])),'rms %.2f'%np.sqrt((e**2).mean()),'worst',[(list(OBS[k])[j],*e[j].round(1)) for j in bad]);s=side(k,c,v[-1],v[-7:-1]);print('   side',s.round(1))
    q=v[n7:-7];out=dict(D=v[-1],section=dict(y=SEC,dz=v[-7:-1].tolist()),cams={},pairs={n:q[3*i:3*i+3].tolist() for i,n in enumerate(names)},mid={n:q[3*A+2*i:3*A+2*i+2].tolist() for i,n in enumerate(mids)},one={n:q[3*A+2*B+3*i:3*A+2*B+3*i+3].tolist() for i,n in enumerate(ones)})
    for g in ('pairs','mid','one'):
        for n,p in out[g].items():print('%-5s %-15s'%(g,n),*['%.3f'%t for t in p])
    for i,k in enumerate(K):
        c=v[7*i:7*i+7];m=R.from_rotvec(c[:3]).as_matrix();out['cams'][k]=dict(no=6,eye=c[3:6].tolist(),right=m[0].tolist(),down=m[1].tolist(),ahead=m[2].tolist(),f=float(np.exp(c[6])),c=list(PP[k]),size=[1920,{'a205':1192,'a7':1440}.get(k,1280)],time='day')
    json.dump(out,open(sys.argv[3],'w'),indent=1)
