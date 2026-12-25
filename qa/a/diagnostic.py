"""A exterior verification: rays on two lead vehicles, geometric cross section, true Three.js screenshots."""
from exterior import *
AUDIT="""async()=>{
 const T=await import('three'),u=unit;
 return u.cars.filter(c=>[1,6].includes(c.car.no)).map(c=>{
  c.root.updateMatrixWorld(true); const s=c.car.no===1?1:-1, rows=[];
  for(let y of [.80,.86,.92,.95,.99,1.02,1.05,1.10,1.15,1.2])for(let z of [.72,.82,.92,1.02,1.12,1.22]){
   const p0=new T.Vector3(s*19,y,z);c.root.localToWorld(p0);
   const d=new T.Vector3(s*-1,0,0).transformDirection(c.root.matrixWorld);
   const r=new T.Raycaster(p0,d,0,14);let p=r.intersectObject(c.root,true).find(k=>{let n=k.object;while(n!==c.root&&n.visible)n=n.parent;return n===c.root});
   if(p){let o=p.object,mt=o.material;if(Array.isArray(mt))mt=mt[p.face.materialIndex];
    rows.push({y,z,x:c.root.worldToLocal(p.point.clone()).x,instance:o.name,material:mt.name})}
  }
  return {no:c.car.no,rows}
 });
}"""
def run(b):
 dump(b.out/'lead-front-collision.json',b.page.evaluate(AUDIT))
 technical(b)
if __name__=='__main__':
 with A(sys.argv[1],800,590) as b:run(b)
