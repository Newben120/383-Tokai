# pj.py CAMFILE x,y,z ... -> pixel
import json,sys,numpy as np
d=json.load(open(sys.argv[1]));W,H=d['size'];ex,ey,ez,yaw,pit,rol,f=d['p'];s=d['side']
fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
for a in sys.argv[2:]:
    q=np.array([float(t) for t in a.split(',')])-[ex,ey,ez];print(a,'->',round(W/2+f*(q@r)/(q@fw),1),round(H/2-f*(q@u)/(q@fw),1))
