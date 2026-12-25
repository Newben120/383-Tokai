"""Reciprocal head/tail night indications, actual model optics and E drive state.
No frame is produced by modifying exposure, relighting in an image editor or
adding a red glow in the screenshot."""
from exterior import *
import numpy as np
from itertools import product
with A('signal-aspects',660,440) as b:
 records=[]
 for no,rev in product([1,6],[False,True]):
  lead=(no==1)!=rev;key=f'car{no}-'+('headlights' if lead else 'red-tail')
  b.shoot(key,{'view':'front','no':no,'time':'night','quality':'standard','eye':[19 if no==1 else -19,1.79,0],'target':[9.92 if no==1 else -9.92,1.82,0],'fov':24,'ticks':50,'dt':1/30,'opt':{'solo':True,'forceDetail':True,'reverse':rev,'head':True,'tail':True}})
  js=b.page.evaluate("""async no=>{const a=unit,c=a.cars[no-1],T=await import('three'),{chart}=await import('./a/head-loft.js'),f=chart(no),x={};
   c.a.outer.traverse(o=>{if(o.isMesh&&/headLit|redLit|upperLit/.test(o.material.name))x[o.material.name]=o.material.emissiveIntensity});
   let points=[];for(const s of [-1,1])for(const [name,u,q,z]of(no===1?[['whiteLow',s*.567,1.833,.012],['red',s*.812,1.834,.012],['whiteTop',s*.796,3.135,.026]]:[['whiteLow',s*.702,1.326,.027],['red',s*.922,1.326,.027],['whiteTop',s*.761,3.176,.026]])){const v=c.body.localToWorld(new T.Vector3(...f(u,q,z))).project(a.camera);points.push({name,side:s,px:Math.round(330*(1+v.x)),py:Math.round(220*(1-v.y))})}
   return {x,points,lead:!!(!a.state.reverse&&no===1||a.state.reverse&&no===6),time:a.state.time,reverse:a.state.reverse}
  }""",no);img=np.array(Image.open(b.out/(key+'.png')).convert('RGB'));js['car']=no;js['name']=key
  for p in js['points']:
   x,y=p['px'],p['py'];p['median_sRGB_5px']=np.median(img[y-2:y+3,x-2:x+3],axis=(0,1)).tolist()
  assert js['lead']==lead
  assert (js['x']['A/headLit']>0)==lead and (js['x']['A/redLit']>0)!=lead
  records.append(js)
 dump(b.out/'aspects.json',records);b.check('4 night aspects swap the relevant front/rear hardware',len(records)==4 and not b.meta['errors'] and all(not i['gl']for i in b.meta['captures']))
