"""photo | model | photo with model edges (cyan). python blend.py renderdir outdir name:x0,y0,x1,y1:zoom ..."""
import sys,cv2,numpy as np
from pathlib import Path
root=Path(__file__).resolve().parents[3]
rd,od=map(Path,sys.argv[1:3])
for a in sys.argv[3:]:
    k,box,z=a.split(':');x0,y0,x1,y1=map(int,box.split(','));z=int(z)
    p=cv2.imread(str(root/f'site/compare/{k}-photo.webp'));m=cv2.imread(str(rd/f'{k}.png'))
    P,M=[cv2.resize(i[y0:y1,x0:x1],None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC) for i in (p,m)]
    e=cv2.Canny(cv2.GaussianBlur(M,(5,5),0),24,60);o=P.copy();o[e>0]=(255,255,0)
    cv2.imwrite(str(od/f'ov-{k}.png'),np.hstack([o,M]))
