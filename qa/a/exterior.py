"""Repeatable in-simulator views + orthographic exterior rig for contour comparison.
Analytical pass includes no scenery by design, separately labelled from playable views."""
from physical import *
import base64
from collections import Counter
def exportGeometry(b):
 data=b.page.evaluate("""()=>unit.cars.map(({a,car})=>{const r={vertices:0,triangles:0,geometries:0,parts:[],no:car.no,box:[],buckets:[]};a.outer.updateMatrixWorld();
 a.outer.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,n=g.getAttribute('position').count,t=(g.index?g.index.count:g.attributes.position.count)/3;r.vertices+=n;r.triangles+=t;r.geometries++;r.parts.push([o.name,n,t]);});r.parts.sort((a,b)=>b[2]-a[2]);return r;})""")
 dump(b.out/'geo.json',data)
def orthographic(b):
 # Keep full original scene-build and real materials. Re-use the same car subtree
 # via clone preserving geometry and material references without reparenting gameplay.
 result=b.page.evaluate("""async()=>{const T=await import('three'),a=unit,sc=new T.Scene(),width=960,height=720;
 sc.background=new T.Color(0x9ea8af);sc.environment=a.scene.environment;
 const sun=new T.DirectionalLight(0xfff5e5,3);sun.position.set(8,20,-11);sc.add(sun,new T.HemisphereLight(0xd2e8ff,0xaaa095,2));
 const c=a.cars[0],g=c.root.clone(true);g.visible=true;g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.set(1,1,1);sc.add(g);
 // Registration from apparent cab door 0.511 x 1.828 m (nominal, not surveyed).
 // Scale 161 px/m, local crew door axis X=8.35, pixel centre (566,325).
 const rate=161,cx=8.35+(566-width/2)/rate,cy=2.07+(325-height/2)/rate;
 const h=height/rate,w=width/rate,cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,180);
 cam.position.set(cx,cy,-75);cam.lookAt(cx,cy,0);cam.updateMatrixWorld();
 const rend=a.renderer;const dpr=rend.getPixelRatio(),size=rend.getSize(new T.Vector2());rend.setPixelRatio(1);rend.setSize(width,height,false);
 // Neutral isolated CAD-style image: never delivered as a travel screenshot.
 rend.render(sc,cam);
 const im=rend.domElement.toDataURL('image/png').split(',')[1];
 rend.setPixelRatio(dpr);rend.setSize(size.x,size.y,false);a.render();return {im,cx,cy,rate};}""")
 p=b.out/'silhouette-orthographic.png';p.write_bytes(base64.b64decode(result.pop('im')));dump(b.out/'registration.json',{'jst':now(),'registration':'approximate via mid-height cab door, no photogrammetric pose claim','credit':'A render; A–F model','ref':'../../../qa/f/real-photos/nose.json','projection':result})
def technical(b):
 exportGeometry(b)
 for tag,no,eye,target,fov,lights,tm in [
 ('outboard-pan',1,[14.15,1.8,-7.45],[9.4,1.83,0],29,True,'day'),
 ('outboard-gang',6,[-14.6,2.1,6.45],[-9.69,1.78,0],28,True,'day'),
 ('front-pan',1,[20.95,1.79,0],[9.92,1.82,0],22,True,'day'),
 ('front-gang',6,[-20.95,1.79,0],[-9.92,1.82,0],22,True,'day'),
 ('optics-pan-dark',1,[15.6,1.7,-1.8],[10.72,1.66,0],23,False,'overcast'),
 ('optics-pan-lit',1,[15.6,1.7,-1.8],[10.72,1.66,0],23,True,'night'),
 ('optics-gang-lit',6,[-14.6,1.48,1.95],[-10.2,1.52,0],23,True,'night'),
 ('front-mount',6,[-11.68,1.22,1.02],[-10.27,1.33,.77],23,True,'day')
 ]:
  b.shoot(tag,{'view':'front','no':no,'time':tm,'eye':eye,'target':target,'fov':fov,'ticks':18,'dt':1/30,'opt':{'head':lights,'tail':lights,'reverse':no==6,'solo':True,'forceDetail':True}})
 orthographic(b)
 b.check('All shots error-free',all(f['gl']==0 for f in b.meta['captures']) and not b.meta['errors'])
if __name__=='__main__':
 with A(sys.argv[1],800,590) as b:technical(b)
