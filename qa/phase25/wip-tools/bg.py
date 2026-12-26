import sys
from PIL import Image
S='/tmp/claude-0/s/801663201691/scratchpad/'
g=lambda k:(lambda v:min(255,int((v/255)**k*255)))
# bg.py OUT K COLW COLS n:u0,v0,u1,v1 ...
out,k,W,C=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);t=[]
for a in sys.argv[5:]:
    n,b=a.split(':');b=tuple(map(int,b.split(',')))
    i=Image.open(n if '/' in n else f'{S}refs/t/{n}.jpg').convert('RGB').crop(b);t.append(i.resize((W,round(W*i.height/i.width)),3).point(g(k)))
R=[t[i:i+C] for i in range(0,len(t),C)];H=[max(i.height for i in r) for r in R]
o=Image.new('RGB',(W*C+4*(C-1),sum(H)+4*len(H)),(255,255,0));y=0
for r,h in zip(R,H):
    for j,i in enumerate(r):o.paste(i,(j*(W+4),y))
    y+=h+4
o.save(S+'shots/'+out);print(o.size)
