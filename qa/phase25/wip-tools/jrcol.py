import numpy as np,json
from PIL import Image
from fit383 import *
from glyf import path as gp
R=json.load(open(S+'refs/w/jr.json'))
def bz(p,n=24):
    t=np.linspace(0,1,n)[:,None];p=np.array(p);return (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]
J=np.vstack([[[0,831],[522,831]],bz(R['Ji_l']),bz(R['Ji_r'])[::-1],[[1491,0]],bz(R['Ro_t'])[::-1],bz(R['Ro_b']),[[3258,1288],[3840,2021],[3187,2021],[2240,832]],bz(R['Ri_b'])[::-1],bz(R['Ri_t']),[[2006,471]],bz(R['Jo_r']),bz(R['Jo_l'])[::-1]])
g=Polygon(J).buffer(0);print(g.is_valid,g.bounds,g.area)
im=np.asarray(Image.open(S+'refs/t/36.jpg').convert('RGB')).astype(float)
cam=[c for c in ['1b','1r','j1'] if 0]
