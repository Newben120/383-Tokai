"""Linear picture -> the photograph."""
import os,sys,json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../snow'))
from grade import *
if __name__=='__main__':
    p,o,g=sys.argv[1:4];im=Image.fromarray(grade(load(p+'.exr'),**json.load(open(g))));im.save(o,quality=97,subsampling=0) if o.endswith('jpg') else im.save(o)
