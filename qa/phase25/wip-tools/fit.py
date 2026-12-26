# fit.py JSON : {"size":[w,h],"pts":[[u,v,x,y,z],...],"guess":[ex,ey,ez,yaw,pitch,roll,f]} -> camera; yaw 0 looks along -z (towards +z side), + turns right
import json,sys,numpy as np
from scipy.optimize import least_squares
d=json.load(open(sys.argv[1]));W,H=d['size'];P=np.array(d['pts'],float)
def cam(p):
    ex,ey,ez,yaw,pit,rol,f=p;s=d.get('side',1)
    fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw)
    return np.array([ex,ey,ez]),fw,r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol),f
def proj(p,X):
    e,fw,r,u,f=cam(p);q=X-e;z=q@fw;return np.c_[W/2+f*(q@r)/z,H/2-f*(q@u)/z]
def res(p):return (proj(p,P[:,2:5])-P[:,:2]).ravel()
best=min((least_squares(res,np.array(g,float),loss='soft_l1',f_scale=2,x_scale=[10,2,10,.3,.1,.02,3000],max_nfev=4000) for g in d['guess']),key=lambda r:r.cost)
p=best.x;e=(proj(p,P[:,2:5])-P[:,:2]);print('eye',p[:3].round(3),'yaw,pitch,roll deg',np.degrees(p[3:6]).round(3),'f',p[6].round(1),'fovV',np.degrees(2*np.arctan(H/2/p[6])).round(3),'rms',np.sqrt((e**2).mean()).round(2))
for a,b in zip(P,e):print(a[2:].round(3),b.round(1))
json.dump({'p':p.tolist(),'size':[W,H],'side':d.get('side',1)},open(sys.argv[1].replace('.json','.cam.json'),'w'))
