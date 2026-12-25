// A / 383. Indexed loft builder. Charts use metres; w points out of the
// vehicle. No mirrored object transforms; orientation is baked in the index.
import * as T from 'three';
export const mix=(a,b,s)=>a+(b-a)*s,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=(lo,hi,x)=>{let v=clamp((x-lo)/(hi-lo));return v*v*(3-2*v)};
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],scale=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>scale(a,1/(Math.sqrt(dot(a,a))||1));
export const interpolate=(a,b,t)=>add(a,scale(sub(b,a),t)),axis=(i,s=1)=>[i===0?s:0,i===1?s:0,i===2?s:0];
export const frame=(o,u,v,w=cross(u,v))=>(x,y,z=0)=>add(add(add(o,scale(u,x)),scale(v,y)),scale(w,z));
export const tangent=(f,u,v,r,s)=>sub(f(u+r,v+s),f(u-r,v-s));
export const surfNormal=(f,u,v)=>unit(cross(tangent(f,u,v,.0001,0),tangent(f,u,v,0,.0001)));
export const TAU=2*Math.PI,lin=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n));
export function spline(p){
 const d=p.slice(1).map(([x,y],i)=>(y-p[i][1])/(x-p[i][0]));
 const m=p.map(([x,y,s],i)=>s??(i===0?d[0]:i===p.length-1?d[i-1]:d[i-1]*d[i]<=0?0:2*d[i]*d[i-1]/(d[i]+d[i-1])));
 return x=>{let i=0;while(i<p.length-2&&x>p[i+1][0])i++;
 let [u,v]=p[i],[a,b]=p[i+1],l=a-u,t=clamp((x-u)/l);
 return v+(b-v)*t*t*(3-2*t)+l*t*(1-t)*((1-t)*m[i]-t*m[i+1]);};
}
export const mk=(name,color,roughness=.5,metalness=.12,extra={})=>new T.MeshStandardMaterial({name:'A/'+name,color,roughness,metalness,...extra});
export const node=(parent,name)=>{const n=new T.Group();n.name=name;parent.add(n);return n};
export const label=(car,part,x=0,z=0,i=1)=>'rail_'+car.id+'__'+part+'__'+(x>0?'A':x<0?'B':'C')+'__'+(z>0?'R':z<0?'L':'C')+'__'+String(i).padStart(2,'0');
export function ringXY(cx,cy,w,h,r=.02,n=5){
 const a=[],hw=w*.5,hh=h*.5,rad=clamp(r,.000001,Math.min(hw,hh)-.000001);
 for(let k=0;k<4;k++){
  let ox=k===0||k===3?hw-rad:rad-hw,oy=k<2?hh-rad:rad-hh;
  for(let j=0;j<=n;j++){let t=(k+j/n)*TAU/4;a.push([cx+ox+rad*Math.cos(t),cy+oy+rad*Math.sin(t)])}
 }
 return a;
}
export const oval=(cx,cy,w,h,n=24)=>lin(0,TAU,n).slice(0,-1).map(t=>[cx+w*.5*Math.cos(t),cy+h*.5*Math.sin(t)]);
export class Form{
 constructor(parent,name='outer'){this.outer=parent;this.name=name;this.parts=new Map();this.triangles=0}
 bucket(mat){if(!mat)throw new Error('Missing material for '+this.name);let b=this.parts.get(mat);if(!b){b={p:[],n:[],t:[],i:[]};this.parts.set(mat,b)}return b}
 grid(mat,us,vs,f,sign=1,tex=null,normal=null){
  if(us.length<2||vs.length<2)return;
  let b=this.bucket(mat),base=b.p.length/3,n=us.length;
  const coord=vs.map(v=>us.map(u=>f(u,v)));
  for(let j=0;j<vs.length;j++)for(let i=0;i<us.length;i++){
   let u=us[i],v=vs[j],p=coord[j][i];
   let norm=normal?normal(u,v):unit(cross(sub(coord[j][Math.min(i+1,n-1)],coord[j][Math.max(0,i-1)]),sub(coord[Math.min(j+1,vs.length-1)][i],coord[Math.max(0,j-1)][i])));
   if(!(dot(norm,norm)>.1))norm=[0,1,0];
   b.p.push(...p);b.n.push(...scale(norm,sign));b.t.push(...(tex?tex(u,v):[u,v]));
   if(i&&j){let c=base+j*n+i,bb=c-n,a=bb-1,d=c-1;if(sign>0)b.i.push(a,bb,d,bb,c,d);else b.i.push(a,d,bb,bb,d,c)}
  }
 }
 patch(mat,f,u0,u1,v0,v1,w=0,sign=1,nu=1,nv=1,tex=null){if(u1-u0<1e-6||v1-v0<1e-6)return;this.grid(mat,lin(u0,u1,nu),lin(v0,v1,nv),(u,v)=>f(u,v,w),sign,tex)}
 link(mat,left,right,sign=1,smoothSide=false){
  const b=this.bucket(mat),base=b.p.length/3,n=left.length;
  const ns=left.map((pt,i)=>unit(cross(sub(left[(i+1)%n],pt),sub(right[i],pt))));
  for(let i=0;i<n;i++){
    let j=(i+1)%n,ni=smoothSide?unit(add(ns[(i+n-1)%n],ns[i])):ns[i],nj=smoothSide?unit(add(ns[i],ns[j])):ns[i],a=base+i*4;
    b.p.push(...left[i],...left[j],...right[j],...right[i]);
    for(let v of [ni,nj,nj,ni])b.n.push(...scale(v,sign));
    b.t.push(i/n,0,(i+1)/n,0,(i+1)/n,1,i/n,1);
    if(sign>0)b.i.push(a,a+1,a+2,a,a+2,a+3);else b.i.push(a,a+2,a+1,a,a+3,a+2);
  }
 }
 fill(mat,loop,sign=1,uv=null){
  let b=this.bucket(mat),base=b.p.length/3,n=loop.length;
  const p=scale(loop.reduce(add,[0,0,0]),1/n);
  const ns=loop.map((pt,i)=>unit(cross(sub(pt,p),sub(loop[(i+1)%n],p))));
  b.p.push(...p);b.n.push(...scale(unit(ns.reduce(add,[0,0,0])),sign));
  b.t.push(...(uv?uv.reduce((t,v)=>[t[0]+v[0]/n,t[1]+v[1]/n],[0,0]):[.5,.5]));
  for(let i=0;i<n;i++){
   let a=base+i+1,c=base+(i+1)%n+1;b.p.push(...loop[i]);b.n.push(...scale(unit(add(ns[(i+n-1)%n],ns[i])),sign));
   b.t.push(...(uv?uv[i]:[.5+.5*Math.cos(TAU*i/n),.5+.5*Math.sin(TAU*i/n)]));
   if(sign>0)b.i.push(base,a,c);else b.i.push(base,c,a);
  }
 }
 slab(mat,f,cx,cy,w,h,r,z0,z1,bevel=.002,n=4,sign=1,back=false){
  const size=clamp(bevel,0,Math.min(w,h)*.4),b=clamp(size,0,Math.abs(z1-z0)*.7);
  const rf=(inset,z)=>ringXY(cx,cy,w-inset*2,h-inset*2,r-inset,n).map(([x,y])=>f(x,y,z));
  let L=rf(0,z0),M=rf(0,z1-b),R=rf(size,z1);
  if(z1-b>z0)this.link(mat,L,M,sign);if(size>0)this.link(mat,M,R,sign);
  this.fill(mat,R,sign);if(back)this.fill(mat,L,-sign);
 }
 pipe(mat,pts,radius,sides=7,caps=true){
  if(pts.length<2)return;let loops=[],prev=null;
  for(let i=0;i<pts.length;i++){
   const p=pts[i],z=unit(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]));
   const y=unit(cross(z,prev||((Math.abs(z[1])<.91)?[0,1,0]:[1,0,0]))),x=cross(y,z);prev=x;
   const r=Array.isArray(radius)?radius[i]:radius;
   const loop=oval(0,0,2*r,2*r,sides).map(([a,b])=>add(p,add(scale(x,a),scale(y,b))));
   // Side indices are stitched once across every ring below.
   if(caps&&(i===0||i===pts.length-1))this.fill(mat,loop,i===0?-1:1);
   loops.push(loop);
  }
  // One shared seam-ring, rather than four new vertices for every quad of a
  // smooth round pipe. Continuous angle/arc UVs; caps retain their hard edge.
  const b=this.bucket(mat),base=b.p.length/3,stride=sides+1;
  let run=0;
  for(let i=0;i<loops.length;i++){
    if(i)run+=Math.hypot(...sub(pts[i],pts[i-1]));
    const last=loops[Math.max(i-1,0)],next=loops[Math.min(i+1,loops.length-1)],ring=loops[i];
    for(let j=0;j<=sides;j++){
      const k=j%sides,radial=unit(sub(ring[k],pts[i]));
      const tangent=sub(ring[(k+1)%sides],ring[(k+sides-1)%sides]),along=sub(next[k],last[k]);
      let n=unit(cross(tangent,along));if(dot(n,n)<.5)n=radial;
      b.p.push(...ring[k]);b.n.push(...n);b.t.push(j/sides,run);
      if(i&&j){const c=base+i*stride+j,d=c-1,h=c-stride,a=h-1;b.i.push(a,h,c,a,c,d);}
    }
  }
 }
 box(mat,x,y,z,w,h,d){
  const F=frame([x,y,z],[1,0,0],[0,1,0]);
  const p=a=>[F(-w/2,-h/2,a),F(w/2,-h/2,a),F(w/2,h/2,a),F(-w/2,h/2,a)];
  let A=p(-d/2),B=p(d/2);this.fill(mat,A,-1);this.fill(mat,B);this.link(mat,A,B);
 }
 flush(){
  const objs=[];
  for(let [mat,b] of this.parts){
   if(!b.i.length)continue;
   if(this.station)for(let k=0;k<b.p.length;k+=3)b.p[k]=this.station(b.p[k]);
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.t,2));
   g.setIndex(b.i);g.computeBoundingBox();g.computeBoundingSphere();
   const o=new T.Mesh(g,mat);o.name=this.name+'_'+(mat.name||mat.type);
   o.receiveShadow=!mat.transparent;o.castShadow=!mat.transparent&&(!mat.isMeshBasicMaterial)&&mat.userData.outerShadow!==false;
   if(mat.transparent)o.renderOrder=mat.userData?.exitPupil?7:mat.userData?.lens?6:3;
   this.outer.add(o);objs.push(o);this.triangles+=b.i.length/3;
  }
  this.parts.clear();return objs;
 }
}

