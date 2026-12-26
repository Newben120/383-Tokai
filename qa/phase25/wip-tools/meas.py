# meas.py CAR Z u,v u,v ... : picture point -> (x,y) on the vertical plane z=Z ("s" = body skin); r:u,v on plane y=Z when Z like y1.12
import json,sys,numpy as np
car,Z=sys.argv[1],sys.argv[2];d=json.load(open(f'/home/user/383-Tokai/qa/phase25/F/cameras/a5-2026-car{car}.json' if len(car)==1 else f'/tmp/claude-0/s/801663201691/scratchpad/refs/{car}.cam.json'));W,H=d['size'];ex,ey,ez,yaw,pit,rol,f=d['p'];s=d['side']
ys=[.882,1.03,1.06,1.12,1.2,1.3,1.4,1.5,1.6,1.7,2.0,2.4,2.6,2.8,2.92,3.0,3.045,3.112];zs=[1.284,1.284,1.291,1.309,1.334,1.365,1.391,1.409,1.419,1.4235,1.426,1.4205,1.4115,1.398,1.385,1.367,1.354,1.331]
fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol);e=np.array([ex,ey,ez])
for a in sys.argv[3:]:
    U,V=map(float,a.split(','));q=fw+r*(U-W/2)/f-u*(V-H/2)/f
    if Z[0]=='x': t=(float(Z[1:])-ex)/q[0]
    elif Z[0]=='y': t=(float(Z[1:])-ey)/q[1]
    elif Z=='s':
        z=1.42*s
        for _ in range(20): t=(z-ez)/q[2];z=s*np.interp((e+q*t)[1],ys,zs)
    else: t=(float(Z)*s-ez)/q[2]
    p=e+q*t;print(a,'->',p.round(3))
