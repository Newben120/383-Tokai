import math,sys
# zoomcam.py car ex,ey,ez tx,ty,tz fov W H px py  -> cameras aimed at one pixel
car=sys.argv[1];E=[float(v) for v in sys.argv[2].split(',')];T=[float(v) for v in sys.argv[3].split(',')];fov,W,H,px,py=map(float,sys.argv[4:9])
f=[T[i]-E[i] for i in range(3)];n=math.hypot(*f);f=[v/n for v in f]
r=[-f[2],0,f[0]];m=math.hypot(*r);r=[v/m for v in r]
u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]
k=math.tan(math.radians(fov/2))/(H/2);a,b=(px-W/2)*k,(H/2-py)*k
d=[f[i]+r[i]*a+u[i]*b for i in range(3)]
print(';'.join('q%d|%s|%s|%s|%s|day|in'%(j,car,sys.argv[2],','.join('%.4f'%(E[i]+d[i]*1.8) for i in range(3)),z) for j,z in ((1,2.2),(2,.5))))
