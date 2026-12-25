from exterior import *
from copy import deepcopy
import numpy as np
def test(b):
 for no in [1,6]:
  cfg={'view':'front','no':no,'time':'day','quality':'standard','eye':[19.00 if no==1 else -19.00,1.79,0],'target':[9.92 if no==1 else -9.92,1.82,0],'fov':24,'opt':{'head':False,'tail':False,'reverse':no==6,'solo':True,'forceDetail':True},'ticks':18,'dt':1/30}
  frames={}
  for on in [False,True]:
   cfg['opt']['head']=on
   tag='car'+str(no)+('-on' if on else '-off')
   b.shoot(tag,deepcopy(cfg));frames[on]=np.asarray(Image.open(b.out/(tag+'.png')).convert('RGB'))
  rr=b.page.evaluate("""async no=>{
   const {chart}=await import('./a/head-loft.js'),f=chart(no),a=unit,c=a.cars[no-1],T=await import('three');
   const pt=(u,q,depth)=>{const p=c.body.localToWorld(new T.Vector3(...f(u,q,depth))).project(a.camera);return [Math.round(350*(1+p.x)),Math.round(247.5*(1-p.y))]};
   const ro={head:a.state.motion.head,reverse:a.state.reverse,measured:{},points:[]};
   c.a.outer.traverse(o=>{if(o.isMesh&&/Lit|Field/.test(o.material.name))ro.measured[o.material.name]=o.material.emissiveIntensity});
   for(const s of [-1,1])for(const [label,u,q,z] of no===1?[['lower',s*.567,1.833,.012],['upper',s*.796,3.135,.026],['tail',s*.812,1.834,.012]]:[['lower',s*.702,1.326,.027],['upper',s*.761,3.176,.026],['tail',s*.922,1.326,.027]])ro.points.push({label,s,p:pt(u,q,z)});
   return ro;
  }""",no)
  for rec in rr['points']:
   x,y=rec['p'];a,bx=[im[y-3:y+4,x-3:x+4] for im in frames.values()]
   rec['off']=np.median(a,axis=(0,1)).astype(int).tolist();rec['on']=np.median(bx,axis=(0,1)).astype(int).tolist()
  dump(b.out/('sample'+str(no)+'.json'),rr)

if __name__=='__main__':
 with A(sys.argv[1],700,495) as b:test(b)
