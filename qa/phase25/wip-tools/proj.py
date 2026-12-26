# proj.py CAR x,y,z ... -> picture point.  CROP mode: proj.py crop OUT W "car|x,y,z|halfw,halfh" ...
import json,sys,numpy as np
D='/home/user/383-Tokai/qa/phase25/F/cameras/a5-2026-car%s.json';PH={'6':33,'5':37,'4':35,'3':38,'2':36,'1':34}
def P(car,X):
    d=json.load(open(D%car));W,H=d['size'];ex,ey,ez,yaw,pit,rol,f=d['p'];s=d['side']
    fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
    q=np.array(X)-[ex,ey,ez];return W/2+f*(q@r)/(q@fw),H/2-f*(q@u)/(q@fw)
if sys.argv[1]=='crop':
    from PIL import Image,ImageDraw
    out,w=sys.argv[2],int(sys.argv[3]);ims=[]
    for a in sys.argv[4:]:
        c,x,h=a.split('|');u,v=P(c,[float(t) for t in x.split(',')]);hw,hh=[float(t) for t in h.split(',')]
        im=Image.open(f'/tmp/claude-0/s/801663201691/scratchpad/refs/t/{PH[c]}x.jpg').convert('RGB').crop((int(u-hw),int(v-hh),int(u+hw),int(v+hh)));im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);ImageDraw.Draw(im).text((4,4),f'c{c} {x}  u{u:.0f} v{v:.0f}',fill=(255,255,0));ims.append(im)
    n=min(len(ims),6);rows=[ims[i:i+n] for i in range(0,len(ims),n)];hs=[max(i.height for i in r) for r in rows]
    o=Image.new('RGB',((w+6)*n,sum(hs)+6*len(hs)));y=0
    for r,h in zip(rows,hs):
        for k,i in enumerate(r):o.paste(i,(k*(w+6),y))
        y+=h+6
    o.save(out);print(o.size)
else:
    for a in sys.argv[2:]:print(a,'->',np.round(P(sys.argv[1],[float(t) for t in a.split(',')]),1))
