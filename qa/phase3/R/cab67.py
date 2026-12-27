"""Camera of Commons 67 (Series_383_Cab.jpg, 快速踊り子, CC BY-SA 4.0), solved against the exterior model.
   node --import ./qa/phase25/F/three.mjs qa/phase3/R/cab67-lines.mjs lines.json && python3 qa/phase3/R/cab67.py lines.json
Pixels are those of the 1920 x 1440 copy; the photograph itself is not in the repository.
Frame: x along car 1 towards Nagano, y above the rail, z to the right facing Nagano (metres)."""
import json,math,sys
import numpy as np
W,H0=1920,1440;C=json.load(open(sys.argv[1]))
def proj(p,q):
    f,pit,yaw,roll,xc,H,z0=q;d=np.asarray(p,float)-np.array([xc,H,z0]);F,U,R=d[:,0],d[:,1],d[:,2]
    c,s=np.cos(yaw),np.sin(yaw);F,R=c*F+s*R,-s*F+c*R      # yaw, + to the right
    c,s=np.cos(pit),np.sin(pit);F,U=c*F-s*U,s*F+c*U       # pitch, + down
    x,y=f*R/F,-f*U/F;c,s=np.cos(roll),np.sin(roll);return np.stack([W/2+c*x-s*y,H0/2+s*x+c*y],1)
rail=lambda z:[[x,0,z] for x in range(12,60)]
# name, picked points on the line, weight
SEEN=[('railL',[(938.6,89),(941.5,200),(948.2,421)],1),('railR',[(948.2,89),(995,200),(1078.6,403.6)],1),
 ('pin',[(650,128),(680,280),(707,423)],.5),('pout',[(552,0),(600,200),(652,422)],.5),
 ('rear',[(346,60),(341,200),(350,350),(362,560)],.5),('winF',[(195,145),(240,400),(285,640)],.25)]
line=lambda n:rail(-.566) if n=='railL' else rail(.566) if n=='railR' else C[n]
def residual(q):
    r=[]
    for n,pts,w in SEEN:
        P=proj(line(n),q);o=np.argsort(P[:,1])
        for x,y in pts:
            xx=np.interp(y,P[o,1],P[o,0])
            if y<P[o[0],1] or y>P[o[-1],1]:
                a,b=(o[0],o[1]) if y<P[o[0],1] else (o[-2],o[-1]);xx=P[a,0]+(y-P[a,1])/(P[b,1]-P[a,1]+1e-9)*(P[b,0]-P[a,0])
            r.append(w*(xx-x))
    v=proj([[1e6,0,0]],q)[0];return np.array(r+[v[0]-938,v[1]-64])     # vanishing point of the track
best=None
for f0 in (900,1200,1450,1700):
  for x0 in (7.9,8.3,8.6):
    q=np.array([f0,np.arctan(656/f0),0,0,x0,2.6,-.65]);lam=1;e=residual(q)@residual(q)
    for _ in range(300):
        r=residual(q);J=np.zeros((len(r),7))
        for i,h in enumerate([1,1e-4,1e-4,1e-4,1e-3,1e-3,1e-3]):d=q.copy();d[i]+=h;J[:,i]=(residual(d)-r)/h
        A=J.T@J;q2=q+np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),-J.T@r);e2=residual(q2)@residual(q2)
        if e2<e:q,e,lam=q2,e2,lam*.5
        else:lam*=3
        if lam>1e9:break
    if best is None or e<best[0]:best=(e,q)
f,pit,yaw,roll,x,y,z=best[1]
print('vertical angle %.2f, camera x %.4f y %.4f (%.3f above the floor) z %.4f, pitch %.2f yaw %.2f roll %.2f deg'%(2*math.degrees(math.atan(H0/2/f)),x,y,y-1.12,z,*map(math.degrees,(pit,yaw,roll))))
print('residuals, weighted px:',np.round(residual(best[1]),1).tolist())
