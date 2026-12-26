from fit383 import *
from scipy.ndimage import map_coordinates
W=json.load(open(S+'refs/w/wins.json'));P=json.load(open(S+'refs/w/pos383.json'));N={c:n for c,n,_ in PH};no={'f43':6,'f47':1,'f48':2,'f49':4,'f50':2,'f51':5,'f52':3}
K=500;xs=np.arange(-2.2,2.2,1/K);tiles=[]
for c,(s,q) in P.items():
    im=np.asarray(Image.open(S+f'refs/t/{N[c]}.jpg').convert('L')).astype(float);key=str(no.get(c,c))+('R' if s>0 else 'L')
    def strip(ys):
        A=[];B=[]
        for x in (-2.2,-1,0,1,2.2):
            for y in (ys[0],ys[len(ys)//2],ys[-1]):
                u,v=pr(c,(x,y,s*zf(y)));A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];B+=[u,v]
        h=np.append(np.linalg.lstsq(np.array(A),np.array(B),rcond=None)[0],1).reshape(3,3);gx,gy=np.meshgrid(xs,ys);w=h[2,0]*gx+h[2,1]*gy+1
        return map_coordinates(im,[(h[1,0]*gx+h[1,1]*gy+h[1,2])/w-.5,(h[0,0]*gx+h[0,1]*gy+h[0,2])/w-.5],order=1,mode='nearest')
    a=strip(np.linspace(2.45,1.55,90));b=strip(np.linspace(1.30,1.11,60));t=np.vstack([a,b]);t=(t-np.percentile(t,1))/(np.percentile(t,97)-np.percentile(t,1))*255
    if s<0:t=t[:,::-1]
    I=Image.fromarray(np.uint8(np.clip(t,0,255))).convert('RGB').resize((920,150));d=ImageDraw.Draw(I);px=lambda x:(s*x+2.2)*920/4.4
    for x,w,y,h in W[key]:
        for e in (x-w/2,x+w/2):d.line([(px(e),0),(px(e),88)],fill=(255,0,0))
    d.line([(px(q[0]),88),(px(q[0]),150)],fill=(0,255,0));d.text((4,4),f'{c} {N[c]} {key} x383={q[0]:.3f}',fill=(255,255,0),font_size=15);tiles.append(I)
o=Image.new('RGB',(1850,((len(tiles)+1)//2)*156))
for i,t in enumerate(tiles):o.paste(t,((i%2)*926,i//2*156))
o.save(S+'shots/x.png')
