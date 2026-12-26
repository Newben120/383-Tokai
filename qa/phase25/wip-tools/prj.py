import json,sys,numpy as np
S='/tmp/claude-0/s/801663201691/scratchpad'
def cam(c):
    d=json.load(open(f'/home/user/383-Tokai/qa/phase25/F/cameras/a5-2026-car{c}.json' if len(c)==1 else f'{S}/refs/{c}'+('.json' if c.endswith('.k') else '.cam.json')));return d
def pr(c,P):
    d=cam(c);W,H=d['size'];ex,ey,ez,yaw,pit,rol,f=d['p'][:7];s=d['side']
    fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
    q=np.array(P,float)-[ex,ey,ez];return W/2+f*(q@r)/(q@fw),H/2-f*(q@u)/(q@fw)
if __name__=='__main__':
    for a in sys.argv[2:]:print(a,[round(v,1) for v in pr(sys.argv[1],[float(q) for q in a.split(',')])])
