import sys
from PIL import Image
import numpy as np
def m(f,b):
    im=Image.open(f).convert('RGB');W,H=im.size;a=np.asarray(im.crop((int(b[0]*W),int(b[1]*H),int(b[2]*W),int(b[3]*H)))).reshape(-1,3).astype(float);l=a.mean(1);return a.mean(0).round().astype(int).tolist(),round(l.std(),1),round((a.max(1)-a.min(1)).mean(),1)
R={'72':[('seatL',(.14,.62,.32,.86)),('seatR',(.73,.62,.86,.86)),('wingL',(.07,.42,.11,.50)),('carpet',(.45,.60,.56,.95)),('cover',(.14,.40,.28,.52)),('cap',(.35,.84,.38,.95)),('duct',(.80,.05,.95,.07)),('post',(.115,.26,.12,.31))],
'73':[('seatL',(.13,.67,.33,.95)),('seatR',(.72,.67,.90,.95)),('aisle',(.44,.75,.57,.98)),('floor',(.365,.90,.40,.98)),('cover',(.13,.48,.27,.60)),('ceil',(.40,.03,.43,.06)),('rackL',(.05,.055,.10,.07)),('curt',(.222,.19,.24,.27))]}
for t,rs in R.items():
    for n,b in rs:print(t,n,'photo',*m(f'ref/cm/{t}.jpg',b),'| model',*m(f'w/side/t{t}.png',b))
