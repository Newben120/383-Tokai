from exterior import *
from importlib.machinery import SourceFileLoader
import json,sys,os,time,hashlib
R=ROOT
def hashes():return {str(p.relative_to(R)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted((R/'site/a').glob('*.js'))}
with A('heads-final',700,495) as b:
 b.meta['sourceA']=hashes();b.store()
 SourceFileLoader('lamp_test',str(R/'qa/a/lamp-test.py')).load_module().test(b)
 exportGeometry(b)
 orthographic(b)
 # Independently sized screens, same camera contract as the actual product.
 b.shoot('three-quarter',{'view':'front','no':1,'time':'day','quality':'standard','eye':[21.18,2.70,5.84],'target':[6.43,1.74,0],'fov':21,'opt':{'head':True,'reverse':False,'solo':False},'ticks':18,'dt':1/30})
 for name,no,coords in [('lead-oblique',1,([14.15,1.8,-7.45],[9.4,1.83,0])),('gang-oblique',6,([-14.6,2.1,6.45],[-9.69,1.78,0]))]:
  b.shoot(name,{'view':'front','no':no,'time':'day','eye':coords[0],'target':coords[1],'fov':28,'opt':{'head':True,'reverse':no==6,'solo':True,'forceDetail':True},'ticks':18,'dt':1/30})
 b.check('All final captures without GL or script or missing-asset errors',all(q['gl']==0 for q in b.meta['captures']) and not (b.meta['errors'] or b.meta['missing'] or b.meta['failed']))
 # One renderer; capture the production display and housing for all 49 states.
 # Separating albums retains the raw originals from the previous 49-state run.
 previousOut=b.out;previousMeta=b.meta
 b.page.set_viewport_size({'width':620,'height':360});b.page.evaluate("()=>window.dispatchEvent(new Event('resize'))")
 b.out=R/'qa/a/physical-release';b.out.mkdir(exist_ok=True,parents=True)
 b.meta={**previousMeta,'jst':now(),'viewport':{'width':620,'height':360},'captures':[],'checks':[],'console':[],'errors':[],'missing':[],'failed':[],'sourceA':hashes()};b.store();plates(b);b.meta['end']=now();b.store()
 b.out=previousOut;b.meta=previousMeta
