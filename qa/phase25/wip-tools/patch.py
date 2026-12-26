# patch.py img x,y,r[:name] ... linear mean of patches
import sys,numpy as np
from PIL import Image
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
a=lin(np.asarray(Image.open(sys.argv[1]).convert('RGB'))/255.)
for q in sys.argv[2:]:
    p,_,n=q.partition(':');x,y,r=map(int,p.split(','));c=a[y-r:y+r+1,x-r:x+r+1].reshape(-1,3).mean(0);L=c@[.2126,.7152,.0722]
    print(f'{n:14s} L {L:.3f} rgb/L',(c/L).round(2),f'r/b {c[0]/c[2]:.2f}')
