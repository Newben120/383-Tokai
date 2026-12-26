from fit383 import *
im=np.asarray(Image.open(S+'refs/t/36.jpg').convert('RGB')).astype(float);sh=10.4+.5+10.8575
for x in (-10.31,-9.9,-9.4):
  for y in (1.60,1.64,1.67):
    u,v=pr('2',(x+sh,y,zf(y)));print(x,y,np.round([u,v]),np.round(im[int(v),int(u)-4:int(u)+5].mean(0)))
