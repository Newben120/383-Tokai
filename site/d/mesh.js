/** Agent D · Compact procedural batching, metres, +X Nagano, +Z right. */
import * as T from 'three';
export const V=(...args)=>new T.Vector3(...args);
export function rng(seed=3834){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}
export function station(s,k=0,bank=0){
  const th=s*k,c=Math.cos(th),t=Math.sin(th),u=Math.cos(bank),v=Math.sin(bank);
  return {s,k,bank,c,t,u,v,x:k?t/k:s,z:k?(2*Math.sin(th*.5)**2)/k:0};
}
export function point(r,y=0,z=0){
  const w=r.v*y+r.u*z;
  return V(r.x-r.t*w,r.u*y-r.v*z,r.z+r.c*w);
}
export function tangent(r,out=new T.Matrix4()){
  // Columns are tangent, track normal and gauge axis; no negative scale.
  return out.set(r.c,-r.t*r.v,-r.t*r.u,r.x,
                 0,  r.u,    -r.v,     0,
                 r.t,r.c*r.v,r.c*r.u,  r.z, 0,0,0,1);
}
export function mesh(root,name,g,m,cast=false,receive=true){
  const obj=new T.Mesh(g,m);
  obj.name='D / '+name;obj.castShadow=cast;obj.receiveShadow=receive;
  root.add(obj);return obj;
}
const ct=new T.Color(),VY=V(0,1,0);
export class Batch{
  constructor(){
    this.P=[];this.C=[];this.I=[];this.N=[];this.U=[];
  }
  add(g,color,x=0,y=0,z=0,q=null){
    let off=this.P.length/3;
    ct.set(color);
    const {position:p,normal:n,uv}=g.attributes;
    const v=V();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      if(q)v.applyQuaternion(q);
      this.P.push(v.x+x,v.y+y,v.z+z);
      v.fromBufferAttribute(n,i);
      if(q)v.applyQuaternion(q);
      this.N.push(v.x,v.y,v.z);
      this.C.push(ct.r,ct.g,ct.b);
      this.U.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
    }
    if(g.index){for(const n of g.index.array)this.I.push(n+off);}
    else for(let n=0;n<p.count;n++)this.I.push(n+off);
    g.dispose();
    return this;
  }
  box(color,x,y,z,l,h,w,roll=0){
    const q=roll?new T.Quaternion().setFromAxisAngle(V(1,0,0),roll):null;
    return this.add(new T.BoxGeometry(l,h,w),color,x,y,z,q);
  }
  tube(color,from,to,r=0.022,count=8,rt=r,open=false){
    const vec=V().subVectors(to,from);
    const mid=V().addVectors(from,to).multiplyScalar(.5);
    return this.add(new T.CylinderGeometry(rt,r,vec.length(),count,1,open),color,mid.x,mid.y,mid.z,
       new T.Quaternion().setFromUnitVectors(VY,vec.normalize()));
  }
  face(a,b,c,d,color){
    let o=this.P.length/3;
    const n=V().crossVectors(V().subVectors(b,a),V().subVectors(d||c,a)).normalize();
    ct.set(color);
    for(const p of d?[a,b,c,d]:[a,b,c]){
      this.P.push(p.x,p.y,p.z);this.N.push(n.x,n.y,n.z);this.C.push(ct.r,ct.g,ct.b);
    }
    this.I.push(o,o+1,o+2);this.U.push(0,0,1,0,1,1);
    if(d){this.I.push(o,o+2,o+3);this.U.push(0,1);}
    return this;
  }
  build(){
    return geometry(this.P,this.I,this.U,this.C,this.N);
  }
}
export function instances(root,name,g,m,n,cast=false,receive=true){
  const a=new T.InstancedMesh(g,m,n);a.name='D / '+name;
  a.castShadow=cast;a.receiveShadow=receive;
  a.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(a);return a;
}
export function finalInstances(a){
  a.instanceMatrix.needsUpdate=true;
  if(a.instanceColor)a.instanceColor.needsUpdate=true;
  a.computeBoundingSphere();
}
export function geometry(p,i,uv=[],color=[],n=[]){
  const g=new T.BufferGeometry();
  for(const [key,arr,len] of [['position',p,3],['color',color,3],['normal',n,3],['uv',uv,2]])
    if(arr.length)g.setAttribute(key,new T.Float32BufferAttribute(arr,len));
  g.setIndex(i);
  if(!n.length)g.computeVertexNormals();
  return g;
}
