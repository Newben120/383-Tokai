import sys,numpy as np,json
sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
from prj import cam
def ray(c,U,V):
    d=cam(c);W,H=d['size'];ex,ey,ez,yaw,pit,rol,f=d['p'][:7];s=d['side']
    fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
    return np.array([ex,ey,ez]),fw*f+r*(U-W/2)-u*(V-H/2)
def at(c,U,V,ax,val):
    o,d=ray(c,U,V);t=(val-o[ax])/d[ax];return (o+t*d).round(3)
if __name__=='__main__':
    c,u,v=sys.argv[1],float(sys.argv[2]),float(sys.argv[3])
    for a in sys.argv[4:]:
        k,w=a[0],float(a[1:]);print(c,u,v,a,at(c,u,v,'xyz'.index(k),w))
