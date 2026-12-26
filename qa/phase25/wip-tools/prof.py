"""prof.py "cam|photo|x|y0|y1|n;..." colour along a vertical line of the body, median over 5 columns"""
import json,sys,numpy as np
from PIL import Image
sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
S='/tmp/claude-0/s/801663201691/scratchpad'
Q=[(.882,1.284),(1.024,1.284),(1.05,1.293),(1.12,1.309),(1.3,1.357),(1.45,1.392),(1.6,1.412),(1.8,1.423),(2.0,1.426),(2.4,1.421),(2.6,1.411),(2.75,1.401),(2.9,1.387),(3.045,1.354),(3.1,1.33),(3.2,1.27)]
def P(d,X):
    W,H=d['size'];p=d['p'];ex,ey,ez,yaw,pit,rol,f=p[:7];s=d['side']
    fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
    q=np.array(X)-[ex,ey,ez];return W/2+f*(q@r)/(q@fw),H/2-f*(q@u)/(q@fw)
for t in sys.argv[1].split(';'):
    c,ph,x,y0,y1,n=t.split('|');x,y0,y1=map(float,(x,y0,y1));n=int(n)
    d=json.load(open(f'/home/user/383-Tokai/qa/phase25/F/cameras/a5-2026-car{c}.json' if c.isdigit() else f'{S}/refs/{c}.json'));a=np.asarray(Image.open(ph if '/' in ph else f'{S}/refs/t/{ph}.jpg').convert('RGB')).astype(float)
    k=a.shape[1]/1920;print(t)
    for y in np.linspace(y0,y1,n):
        z=np.interp(y,[q[0] for q in Q],[q[1] for q in Q])*d['side'];u,v=P(d,[x,y,z]);u*=k;v*=k;i=int(v);w=v-i;L=(1-w)*a[i,int(u)-2:int(u)+3]+w*a[i+1,int(u)-2:int(u)+3];print('  %.3f'%y,*np.median(L,0).round().astype(int))
