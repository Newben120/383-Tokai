# rect.py CAM PHOTO Z x0,x1,y0,y1 SCALE OUT [GAMMA] [dx] : photograph rectified onto the vertical plane |z|=Z, with metre grid (x grows to the Nagano end)
import json,sys,numpy as np
from PIL import Image,ImageDraw
cam,ph,Z,box,sc,out=sys.argv[1:7];gam=float(sys.argv[7]) if len(sys.argv)>7 else .62;dx=[float(v) for v in (sys.argv[8] if len(sys.argv)>8 else '0').split(',')]
S='/tmp/claude-0/s/801663201691/scratchpad'
d=json.load(open(f'/home/user/383-Tokai/qa/phase25/F/cameras/a5-2026-car{cam}.json' if len(cam)==1 else f'{S}/refs/{cam}'+('.json' if cam.endswith('.k') else '.cam.json')));W,H=d['size'];ex,ey,ez,yaw,pit,rol,f=d['p'][:7];kd=d['p'][7] if len(d['p'])>7 else 0;s=d['side'];Z=float(Z);sc=float(sc)
dy=float(sys.argv[9]) if len(sys.argv)>9 else 0
x0,x1,y0,y1=map(float,box.split(','))
fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
im=Image.open(f'{S}/refs/{"hi" if ph[0]=="h" else "t"}/{ph.lstrip("h")}.jpg').convert('RGB');k=im.width/W;a=np.asarray(im,float)
n,m=int((x1-x0)*sc),int((y1-y0)*sc);X=np.linspace(x0,x1,n) if s>0 else np.linspace(x1,x0,n);Y=np.linspace(y1,y0,m)-dy
X_=X-np.interp(X,[-7.2,7.2],[dx[-1],dx[0]]);gx,gy=np.meshgrid(X_,Y);q=np.stack([gx-ex,gy-ey,np.full_like(gx,Z*s-ez)],-1);den=q@fw
qx,qy=f*(q@r)/den,-f*(q@u)/den;mm=1+kd*(qx*qx+qy*qy)/(W/2)**2;U=(W/2+qx*mm)*k-.5;V=(H/2+qy*mm)*k-.5
bad=(U<0)|(V<0)|(U>im.width-2)|(V>im.height-2)|(den<=0);U=np.clip(U,0,im.width-2);V=np.clip(V,0,im.height-2);i,j=U.astype(int),V.astype(int);p,t=(U-i)[...,None],(V-j)[...,None]
o=(a[j,i]*(1-p)+a[j,i+1]*p)*(1-t)+(a[j+1,i]*(1-p)+a[j+1,i+1]*p)*t;o[bad]=0
o=Image.fromarray((255*(np.clip(o,0,255)/255)**gam).astype('uint8'));D=ImageDraw.Draw(o,'RGBA')
for v in np.arange(np.ceil(x0*10)/10,x1+1e-6,.1):
    c=(v-x0)*sc if s>0 else (x1-v)*sc;big=abs(v*2-round(v*2))<1e-6;D.line([c,0,c,m],fill=(255,255,0,120 if big else 45));
    if big or sc>200:D.text((c+2,1),f'{v:.1f}',fill=(0,255,255,255))
for v in np.arange(np.ceil(y0*10)/10,y1+1e-6,.1):
    c=(y1-v)*sc;D.line([0,c,n,c],fill=(255,255,0,60));D.text((2,c-10),f'{v:.1f}',fill=(0,255,255,255))
o.save(out);print(out,o.size)
