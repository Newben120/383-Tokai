"""F | calibrated viewpoints for independent paired photo-model comparison.
Not perspective matching from calibration targets: label as similar-angle framing.
"""
from rig import *
import argparse
with Bench(os.getenv('OUT','refviews24'),864,576) as b:
 cfgs=[
 ('green','aisles',1,[4.22,2.24,.006],[-3.8,1.48,0],60),
 ('regular','aisles',2,[6.47,2.40,0],[-5.9,1.56,0],65),
 ('blind','sideRoll',2,None,None,39),
 ('end','hero',1,[35.2,3.26,7.85],[3.87,1.91,0],12.3),
 ('nose','hero',1,[8.16,2.49,-8.7],[8.16,2.17,0],35),
 ('tail','rear',6,[-15.8,2.35,-8.95],[-2.55,1.81,0],36),
 ('cab','cabCompare',1,None,None,70),
 ('wc','toilet',5,None,None,77)]
 for name,view,no,eye,target,fov in cfgs:
  if len(sys.argv)>1 and name not in sys.argv[1:]:continue
  if name=='blind':
   b.page.evaluate("""()=>{unit.lab.setBlind('side',11,0);for(let i=0;i<130;i++)unit.update(.16)}""")
  opts={'view':view,'no':no,'time':'day','quality':'high','opt':{'wc':True},'ticks':10,'dt':.2,'fov':fov}
  if eye:opts.update(eye=eye,target=target)
  b.shoot(name,opts)
 b.check('All GL views without errors',not any(c['gl'] for c in b.meta['captures']));b.check('No missing resources or exceptions',not b.meta['errors'] and not b.meta['missing'])
