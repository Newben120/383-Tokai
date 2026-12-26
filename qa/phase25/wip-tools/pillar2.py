from fit383 import *
from scipy.ndimage import map_coordinates
W=json.load(open(S+'refs/w/wins2.json'));P=json.load(open(S+'refs/w/pos383.json'));N={c:n for c,n,_ in PH};no={'f43':6,'f47':1,'f48':2,'f49':4,'f50':2,'f51':5,'f52':3}
K=90;xs=np.arange(-10.4,10.4,1/K);tiles=[]
for c in sys.argv[1:]:
    s,q=P[c];im=np.asarray(Image.open(S+f'refs/t/{N[c]}.jpg').convert('L')).astype(float);key=str(no.get(c,c))+('R' if s>0 else 'L')
    ys=np.linspace(2.85,1.1,120);A=[];B=[]
    # per column homography is exact only for a plane: go row by row instead
    t=[]
    for y in ys:
        a=[];b=[]
        for x in (-10.4,-5,0,5,10.4):
            u,v=pr(c,(x,y,s*zf(y)));a+=[[x,1,0,0,-u*x],[0,0,x,1,-v*x]];b+=[u,v]
        h=np.linalg.lstsq(np.array(a),np.array(b),rcond=None)[0];w=h[4]*xs+1;t.append(map_coordinates(im,[(h[2]*xs+h[3])/w-.5,(h[0]*xs+h[1])/w-.5],order=1,mode='nearest'))
    t=np.array(t);t=(t-np.percentile(t,1))/(np.percentile(t,96)-np.percentile(t,1))*255
    if s<0:t=t[:,::-1]
    I=Image.fromarray(np.uint8(np.clip(t,0,255))).convert('RGB').resize((1872,200));d=ImageDraw.Draw(I);px=lambda x:(s*x+10.4)*90
    for x,w,k in W[key]['w']:
        for e in (x-w/2,x+w/2):d.line([(px(e),70),(px(e),125)],fill=(255,0,0))
    for x,w in W[key]['d']:
        for e in (x-w/2,x+w/2):d.line([(px(e),0),(px(e),200)],fill=(0,255,255))
    d.text((4,4),f'{c} {N[c]} {key}',fill=(255,255,0),font_size=15);tiles.append(I)
o=Image.new('RGB',(1872,len(tiles)*204))
for i,t in enumerate(tiles):o.paste(t,(0,i*204))
o.save(S+'shots/x.png')
