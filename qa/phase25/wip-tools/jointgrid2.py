from fit383 import *
from scipy.ndimage import map_coordinates
Z0=float(sys.argv[1]) if len(sys.argv)>1 else 1.22
J=[('2',36,10.4),('3',38,10.4),('4',35,10.4),('5',37,10.4),('6',33,10.475)]
W,H=1.9,.72;K=480;o=Image.new('RGB',(2*int(W*K)+8,3*(int(H*K)+4)));
for i,(c,n,e) in enumerate(J):
    im=np.asarray(Image.open(S+f'refs/t/{n}.jpg').convert('RGB')).astype(float);A=[];B=[]
    for x in (e+.25,e+1.2,e+2.15):
        for y in (.1,.45,.8):
            u,v=pr(c,(x,y,Z0));A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];B+=[u,v]
    h=np.append(np.linalg.lstsq(np.array(A),np.array(B),rcond=None)[0],1).reshape(3,3);gx,gy=np.meshgrid(e+.25+np.arange(int(W*K))/K,.80-np.arange(int(H*K))/K);w=h[2,0]*gx+h[2,1]*gy+1;u=(h[0,0]*gx+h[0,1]*gy+h[0,2])/w-.5;v=(h[1,0]*gx+h[1,1]*gy+h[1,2])/w-.5
    t=np.stack([map_coordinates(im[...,k],[v,u],order=3,mode='constant') for k in range(3)],-1)/255;t=np.clip(t,0,1)**.62*1.25;I=Image.fromarray(np.uint8(np.clip(t*255,0,255)));d=ImageDraw.Draw(I)
    for k in range(20):
        x=k*.1;d.line([(x*K,0),(x*K,6 if k%5 else 14)],fill='yellow');
        if k%2:d.text((x*K+2,0),f'{x+.25:+.2f}',fill='yellow',font_size=11)
    for k in range(8):
        y=.80-k*.1;d.line([(0,(.80-y)*K),(8,(.80-y)*K)],fill='cyan');d.text((10,(.80-y)*K-6),f'{y:.1f}',fill='cyan',font_size=11)
    d.text((400,H*K-18),f'car {c} Nagano end / car {int(c)-1} Nagoya end  photo {n}',fill='white',font_size=14);o.paste(I,((i%2)*(int(W*K)+8),(i//2)*(int(H*K)+4)))
o.save(S+'shots/x2.png');print(o.size)
