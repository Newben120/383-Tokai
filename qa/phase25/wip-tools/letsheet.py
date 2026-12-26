from fit383 import *
from scipy.ndimage import map_coordinates
def rc(c,n,x0,y0,hw,hh,side,W,H,off=0):
    im=np.asarray(Image.open(S+f'refs/t/{n}.jpg').convert('RGB')).astype(float);A=[];B=[]
    for i in np.linspace(-1,1,4):
        for j in (-1,0,1):
            x=x0+side*i*hw+off;y=y0+j*hh;u,v=pr(c,(x,y,side*zf(y)));A+=[[i,j,1,0,0,0,-u*i,-u*j],[0,0,0,i,j,1,-v*i,-v*j]];B+=[u,v]
    h=np.append(np.linalg.lstsq(np.array(A),np.array(B),rcond=None)[0],1).reshape(3,3);gx,gy=np.meshgrid(np.linspace(-1,1,W),np.linspace(1,-1,H));w=h[2,0]*gx+h[2,1]*gy+1;u=(h[0,0]*gx+h[0,1]*gy+h[0,2])/w-.5;v=(h[1,0]*gx+h[1,1]*gy+h[1,2])/w-.5
    return Image.fromarray(np.stack([map_coordinates(im[...,k],[v,u],order=3) for k in range(3)],-1).clip(0,255).astype('uint8'))
import math
d=2.0;hh=lambda f,d:math.tan(math.radians(f/2))*d
A=hh(15,3.4-float(zf(1.209)));B=hh(13,2.6-float(zf(1.204)));asp=1100/300
ph=[rc('6',33,.153-.09,1.2175,A*asp,A,1,1100,300),rc('4',35,.098+.02,1.2185,A*asp,A,1,1100,300),rc('2',36,-10.31,1.204,B*asp,B,1,1100,300,10.4+.5+10.8575)]
o=Image.new('RGB',(3*640,40+3*(175+34)),(24,24,24));d=ImageDraw.Draw(o);from PIL import ImageFont
F=[f for f in __import__('glob').glob('/usr/share/fonts/**/*.ttc',recursive=True)+__import__('glob').glob('/usr/share/fonts/**/*CJK*',recursive=True)];ft=ImageFont.truetype(F[0],22) if F else None;print(F[:2])
for i,t in enumerate(['実写 A5編成 2026-02-05（CC0）','変更前（Phase 2.5 審査版）','変更後']):d.text((i*640+10,6),t,fill='white',font=ft)
for r,(p,k,t) in enumerate(zip(ph,['n6','n4','j1'],['6号車（実写は A5 編成の車番）','4号車','1号車右 JRマーク'])):
    y=40+r*209
    for i,im in enumerate([p,Image.open(S+f'shots/letold/{k}.png').convert('RGB'),Image.open(S+f'shots/letnew/{k}.png').convert('RGB')]):o.paste(im.resize((636,173),3),(i*640+2,y))
    d.text((10,y+175),t,fill=(200,200,200),font=ft)
o.save(S+'shots/x.png')
