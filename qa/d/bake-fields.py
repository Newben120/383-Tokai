"""383 Phase 1 / Agent D. Offline synthesis, no photos or fetched materials processed here.
From train383-phase1: python3 -B qa/d/bake-fields.py
All fields are normalized data; RGB terrain and trees are in sRGB.
"""
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter,maximum_filter1d
from PIL import Image,ImageDraw
import math,sys
OUT=Path(__file__).resolve().parents[2]/'site'/'d'
rng=np.random.default_rng
def stretch(A):
    return (A-A.mean())/(A.std()+.0001)
def noise(random,shape,nx,ny=None):
    h,w=shape
    ny=ny or nx
    j,i=np.indices((h,w),dtype=np.float32)
    return map_coordinates(random.standard_normal((ny,nx)).astype(np.float32),
                [j*ny/h,i*nx/w],order=3,mode='grid-wrap')
def fract(random,shape,s=4,oct=7,d=.68):
    return stretch(sum(noise(random,shape,s<<a)*d**a for a in range(oct)))
def save(file,a,q=90):
    src=a if type(a)==Image.Image else Image.fromarray(np.clip(a+.5,0,255).astype('uint8'))
    path=OUT/(file+'.webp')
    src.save(path,quality=q,method=6)
    print(file,src.size,path.stat().st_size,flush=True)
def shift(a,n,m=0):
    return np.roll(a,(n,m),axis=(0,1))
def soft(a,n):
    return gaussian_filter(a,n,mode='wrap')
def field():
    r=rng(38301)
    S=(768,768)
    base=fract(r,S,3,7,.84)
    speck=fract(r,S,44,5,.93)
    low=fract(r,S,3,5,.63)
    cover=np.clip(.56+.28*base+.17*speck,.0,1.)[:,:,None]
    c1=np.array([124.,112.,73.]); c2=np.array([106.,126.,67.])
    shade=1+low*.069+speck*.155+.081*r.standard_normal(S)
    a=(c1+cover*(c2-c1))*shade[:,:,None]
    im=Image.fromarray(a.clip(0,255).astype('uint8')); d=ImageDraw.Draw(im)
    for n in range(36000):
        x,y=r.integers(0,S[0],2)
        b=r.uniform(.52,1.32);ang=r.uniform(0,6.28);l=r.uniform(1,13)
        pc=tuple(int(v*b) for v in (122,128,69))
        d.line([(x,y),(x+math.cos(ang)*l,y+math.sin(ang)*l)],pc,width=1)
    save('verge',im,85)
def grain():
    r=rng(81276)
    S=(512,512)
    # Lateral hairlines (R), vertical wash (G), cloud tarnish / micro pits (B).
    fine=r.standard_normal(S)
    a=noise(r,S,17,490)+noise(r,S,45,265)*.6+fine*.36
    b=noise(r,S,162,6)+noise(r,S,31,6)*.62+noise(r,S,301,3)*.19
    c=fract(r,S,5,7,.82)+.19*fine
    save('grain',127.5+np.stack((stretch(a)*42,stretch(b)*46,stretch(c)*43),2),96)
def clouds():
    r=rng(62213)
    S=(768,768)
    g=fract(r,S,4,8,.63)
    j,i=np.indices(S,dtype=np.float32)
    x=i+13*fract(r,S,6,7,.62)
    y=j+13*fract(r,S,6,7,.62)
    h=map_coordinates(g,[y,x],order=1,mode='grid-wrap')
    w=fract(r,S,10,7,.76)
    h+=w*.17
    slope=h-shift(soft(h,5),-12,-10)
    save('clouds',127.5+np.stack((h*45,stretch(slope)*47,w*45),2),93)
def ridges():
    # Periodic panoramic relief. Dense samples aligned across the wrap seam.
    r=rng(714)
    W,H=4096,300
    az=np.arange(W)/W*math.tau
    vals=np.zeros((H,W,3),dtype=np.float32)
    yy,xx=np.indices((H,W),dtype=np.float32)
    for n,(scale,base,height,fog) in enumerate(((4,.196,.067,.08),(5,.159,.059,.18),(7,.125,.044,.34),(9,.072,.037,.54),(13,.051,.023,.71),(21,.024,.009,.91))):
        ridge=fract(r,(8,W),scale,9,.55)[0]
        ridge=base+.46*height*ridge+.70*height*np.cos(az*2+.84+n*.25)+r.standard_normal(W)*.00026*(n+1)
        g=fract(r,(H,W),6,7,.67)
        sub=noise(r,(H,W),218,97)
        valleys=fract(r,(H,W),18,6,.68)
        needles=fract(r,(H,W),123,4,.79)
        shade=noise(r,(H,W),28,5)
        incl=1.-yy/H-.19
        mask=incl<ridge[None,:]/.46
        wav=(np.sin(az*13)[None,:]+np.sin(az*11+n)[None,:]*.55)*(yy-H)*.25
        offset=xx+wav+14*g+7*valleys
        terrain=map_coordinates(ridge,[offset],order=1,mode='grid-wrap')
        topo=stretch(terrain+.021*valleys+.008*g+.006*sub)
        steep=stretch(soft(topo,2)-shift(soft(topo,3),4,12))
        treeMask=stretch(.23*shade+.52*sub+.65*needles+.60*valleys+.8*g)
        light=.48+.117*treeMask+.066*topo+.05*r.standard_normal((H,W))
        vals[mask,0]=fog
        vals[mask,1]=light[mask]
        vals[mask,2]=.5+.17*steep[mask]
    save('ridges',255*vals,94)
def trees():
    # Each cell is clipped before packing. Local leaf light helps dim the lower hemisphere.
    r=rng(383046)
    N=768; out=Image.new('RGBA',(N*4,N*2),(62,78,48,0))
    for n in range(8):
        im=Image.new('RGBA',(N,N),(58,72,45,0)); d=ImageDraw.Draw(im)
        def leaf(x,y,radius,light,col):
            for _ in range(28):
                u,v=r.standard_normal(2)*.39
                a,b=x+u*radius,y+v*radius
                br=max(.27,min(1.67,light*(1-.32*u-.18*v)+r.uniform(-.18,.24)))
                leafcol=tuple(int(t*br) for t in col)+(255,)
                sz=radius*r.uniform(.049,.29)
                d.ellipse([a-sz,b-sz*.81,a+sz,b+sz*.81],leafcol)
        def branch(x,y,l,a,tint,depth):
            x1=x+math.cos(a)*l
            y1=y+math.sin(a)*l
            if depth>=1:
                d.line([(x,y),(x1,y1)],fill=(73,66,56,255),width=max(1,int(l*.061)))
                for s in [-1,0,1]:
                    branch(x1,y1,l*r.uniform(.54,.82),a+s*r.uniform(.25,.91)+r.uniform(-.17,.18),
                        tint*r.uniform(.74,1.29),depth-1)
            else:
                leaf(x1,y1,l*r.uniform(.53,1.27),tint,(84,108,54) if n>2 else (99,119,59))
        cx=384; oy=744
        if n in (0,1,4,5):
            for j in range(10):
                a=r.uniform(-2.13,-1.04)
                branch(cx+r.uniform(-13,13),oy,r.uniform(140,205),a,.78 if j<6 else .94,4)
        else:
            h=r.uniform(611,690)
            d.line([(cx,oy),(cx,oy-h)],fill=(58,50,46,255),width=13)
            for j in range(128):
                f=j/128; y=oy-h*(.08+.91*f)
                x=cx+math.sin(f*3.6)*30+r.uniform(-8,8)
                span=((1.07-f)**.74)*r.uniform(.47,1)*[192,153,243,202][n%4]
                for s in (-1,1):
                    dx,dy=span*s,r.uniform(.16,.61)*span
                    d.line([(x,y),(x+dx,y+dy)],fill=(48,54,36,255),width=3)
                    for _ in range(10):
                        k=r.random()
                        leaf(x+k*dx,y+k*dy,13+(1-f)*r.uniform(5,21),
                            r.uniform(.55,1.12)*(1-.19*s),[71,94,57])
        box=im.getbbox()
        if box:
            # Fill most of a cell; preserve a gutter to avoid atlas edge leakage.
            src=im.crop(box).resize((722,742),Image.Resampling.LANCZOS)
            out.paste(src,((n%4)*N+23,(n//4)*N+13))
    save('trees',out.resize((1536,768),Image.Resampling.LANCZOS),82)
if __name__=='__main__':
    for fn in (grain,field,clouds,ridges,trees):
        if len(sys.argv)==1 or fn.__name__ in sys.argv:fn()
