# mk.py NAME Z u,v ... : like meas.py for the cameras with distortion; mk.py NAME p x,y,z ... projects
import json,sys,numpy as np
R='/tmp/claude-0/s/801663201691/scratchpad/refs/'
ys=[.882,1.03,1.06,1.12,1.2,1.3,1.4,1.5,1.6,1.7,2.0,2.4,2.6,2.8,2.92,3.0,3.045,3.112];zs=[1.284,1.284,1.291,1.309,1.334,1.365,1.391,1.409,1.419,1.4235,1.426,1.4205,1.4115,1.398,1.385,1.367,1.354,1.331]
d=json.load(open(R+sys.argv[1]+'.k.json'));Z=sys.argv[2];W,H=d['size'];ex,ey,ez,yaw,pit,rol,f,k=d['p'];s=d['side'];e=np.array([ex,ey,ez])
fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
for a in sys.argv[3:]:
    t=[float(v) for v in a.split(',')]
    if Z=='p':
        q=np.array(t)*[1,1,s if t[2]>0 else 1]-e;z=q@fw;x=f*(q@r)/z;y=-f*(q@u)/z;m=1+k*(x*x+y*y)/(W/2)**2;print(a,'->',round(W/2+x*m,1),round(H/2+y*m,1));continue
    X,Y=t[0]-W/2,t[1]-H/2;x,y=X,Y
    for _ in range(12):m=1+k*(x*x+y*y)/(W/2)**2;x,y=X/m,Y/m
    q=fw+r*x/f-u*y/f
    if Z[0]=='x':g=(float(Z[1:])-ex)/q[0]
    elif Z[0]=='y':g=(float(Z[1:])-ey)/q[1]
    elif Z=='s':
        z=1.42*s
        for _ in range(20):g=(z-ez)/q[2];z=s*np.interp((e+q*g)[1],ys,zs)
    else:g=(float(Z)*s-ez)/q[2]
    print(a,'->',(e+q*g).round(3))
