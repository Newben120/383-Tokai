"""Camera-registered exterior occlusion, material and face-orientation probes."""
from exterior import *
def samples(b):
 source=json.load(open(ROOT/'qa/a/heads-v3/session.json'))
 cam=next(v for v in source['captures'] if v['file']=='front-gang.png')
 pix=[[x,y] for x,y in [(246,370),(247,376),(248,378),(250,379),(245,383),(248,383),(554,379),(556,378),(552,379),(568,342),(567,345),(560,344),(570,345),(244,370),(254,378),(556,367),(265,375),(565,350)]]
 data=b.page.evaluate("""async cfg=>{
 const T=await import('three'),c=unit.cars[5],cam=new T.PerspectiveCamera(cfg.c.fov,800/590,.016,600);
 cam.position.fromArray(cfg.c.position);cam.quaternion.fromArray(cfg.c.quaternion);cam.updateMatrixWorld();c.root.updateMatrixWorld(true);
 const tests={};
 for(const [x,y] of cfg.pix){
 const r=new T.Raycaster();r.setFromCamera({x:2*(x+.5)/800-1,y:1-2*(y+.5)/590},cam);
 const hits=r.intersectObject(c.root,true).slice(0,6);tests[x+','+y]=hits.map(h=>{let o=h.object,m=o.material;
 if(Array.isArray(m))m=m[h.face.materialIndex];return [o.name,m.name,c.root.worldToLocal(h.point.clone()).toArray().map(q=>+q.toFixed(4))]});
 }return tests;
}""",{'c':cam,'pix':pix})
 dump(b.out/'screen-rays.json',data)
def model(b):
 data=b.page.evaluate("""async()=>{
 const out=[];
 for(const c of unit.cars){const mats=new Map(),r={no:c.car.no,vertices:0,faces:0,badCoordinates:0,nearZeroNormals:0,trianglesOpposingNormals:0,degenerateTriangles:0,rates:{},major:[]};
 c.a.outer.traverse(o=>{
 if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,i=g.index;if(!p||!n)return;
 const a=p.array,b=n.array,ix=i&&i.array;
 for(const x of a)if(!isFinite(x))r.badCoordinates++;
 for(let k=0;k<n.count;k++){const l=Math.hypot(b[3*k],b[3*k+1],b[3*k+2]);if(!isFinite(l)||l<.1)r.nearZeroNormals++;}
 let opp=0,deg=0,total=(ix?ix.length:p.count)/3;
 for(let j=0;j<total;j++){
 const v=(k)=>ix?ix[j*3+k]:j*3+k,t0=v(0)*3,t1=v(1)*3,t2=v(2)*3;
 const x1=a[t1]-a[t0],y1=a[t1+1]-a[t0+1],z1=a[t1+2]-a[t0+2],x2=a[t2]-a[t0],y2=a[t2+1]-a[t0+1],z2=a[t2+2]-a[t0+2];
 const x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2,l=Math.hypot(x,y,z);
 if(l<1e-11){deg++;continue;}
 const nx=b[t0]+b[t1]+b[t2],ny=b[t0+1]+b[t1+1]+b[t2+1],nz=b[t0+2]+b[t1+2]+b[t2+2],nl=Math.hypot(nx,ny,nz);
 if(nl>.1&&(x*nx+y*ny+z*nz)/(l*nl)<-.35)opp++;
 }
 r.vertices+=p.count;r.faces+=total;r.trianglesOpposingNormals+=opp;r.degenerateTriangles+=deg;
 if(opp||deg)r.major.push({name:o.name,mat:o.material.name,deg,opp,total});
 });r.major.sort((a,b)=>b.opp-a.opp||b.deg-a.deg);out.push(r);
 }return out;
 }""")
 dump(b.out/'face-orientation.json',data)
if __name__=='__main__':
 with A('surface-diagnostics',650,480) as b:samples(b);model(b)
