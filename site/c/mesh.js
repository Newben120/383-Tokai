// Agent C · 383 series interior. Coordinates in metres, Y from finished floor.
import * as T from 'three';
const box=new T.BoxGeometry(), cylinders=new Map(),tmp=new T.Vector3(),col=new T.Color();
const ex=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0),v=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),m=new T.Matrix4(),nm=new T.Matrix3();
const srgb=new Map(); // triangles share a linear-space tint
function color(c) {
 if(Array.isArray(c))return c;
 if(!srgb.has(c))srgb.set(c,col.set(c).toArray());
 return srgb.get(c);
}
function cyl(n){
 if(!cylinders.has(n))cylinders.set(n,new T.CylinderGeometry(1,1,1,n));
 return cylinders.get(n);
}
export function group(parent,id,x=0,y=0,z=0){const g=new T.Group();g.name='C.'+id;g.position.set(x,y,z);parent.add(g);return g}
const pi=Math.PI;
/** Heights above the floor at which the wall bends in towards the sill. */
export const HEM=[0,.05,.10,.16];
export class Batch {
 constructor(mat){this.mat=mat;this.groups=new Map()}
 use(key) {
  let b=this.groups.get(key);
  if(!b){b={p:[],n:[],uv:[],c:[],i:[]};this.groups.set(key,b)}
  return b
 }
 geo(key,c,geometry,matrix) {
  const b=this.use(key), a=geometry.attributes, base=b.p.length/3,tint=color(c);
  nm.getNormalMatrix(matrix);
  for(let j=0;j<a.position.count;j++) {
   tmp.fromBufferAttribute(a.position,j).applyMatrix4(matrix);
   b.p.push(tmp.x,tmp.y,tmp.z);
   tmp.fromBufferAttribute(a.normal,j).applyMatrix3(nm).normalize();
   b.n.push(tmp.x,tmp.y,tmp.z);
   if(a.color)b.c.push(tint[0]*a.color.getX(j),tint[1]*a.color.getY(j),tint[2]*a.color.getZ(j));else b.c.push(...tint);
   b.uv.push(a.uv.getX(j),a.uv.getY(j));
  }
  if(geometry.index){for(const id of geometry.index.array)b.i.push(base+id)}
  else for(let j=0;j<a.position.count;j++)b.i.push(base+j);
 }
 box(key,c,x,y,z,l,h,w,rx=0,ry=0,rz=0) {
  if(l<=0||h<=0||w<=0)return;
  // Along the foot of a side wall that draws in: enough stations to follow it.
  if(this.hem&&!rx&&!rz&&y-h/2<HEM.at(-1)-.02&&y+h/2>HEM.at(-1)+.02&&Math.abs(z)+w/2>1.25){const Y=[y-h/2,...HEM.filter(v=>v>y-h/2+.01),y+h/2];for(let i=1;i<Y.length;i++)this.box(key,c,x,(Y[i]+Y[i-1])/2,z,l,Y[i]-Y[i-1],w,rx,ry,rz);return;}
  this.geo(key,c,box,m.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),scale.set(l,h,w)));
 }
 rod(key,c,x0,y0,z0,x1,y1,z1,r,n=8){
  v.set(x1-x0,y1-y0,z1-z0);const h=v.length();
  if(h<.00001)return;
  q.setFromUnitVectors(up,v.normalize());
  this.geo(key,c,cyl(n),m.compose(v.set((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5),q,scale.set(r,h,r)));
 }
 wire(key,c,pts,r,n=6){for(let j=1;j<pts.length;j++)this.rod(key,c,...pts[j-1],...pts[j],r,n)}
 // quad vertices: bottom left, bottom right, top right, top left. uv bounds origin at lower left.
 quad(key,c,p0,p1,p2,p3,rect=[0,0,1,1]){
  const b=this.use(key),base=b.p.length/3,[u0,v0,u1,v1]=rect,tint=color(c);
  v.set(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]);
  tmp.set(p3[0]-p0[0],p3[1]-p0[1],p3[2]-p0[2]).crossVectors(v,tmp).normalize();
  b.p.push(...p0,...p1,...p2,...p3);
  for(let j=0;j<4;j++){b.c.push(...tint); b.n.push(tmp.x,tmp.y,tmp.z)}
  b.uv.push(u0,v0,u1,v0,u1,v1,u0,v1); b.i.push(base,base+1,base+2,base,base+2,base+3);
 }
 // vertical face. U = (nz,0,-nx), so decals stay legible on either side.
 face(key,c,x,y,z,width,height,nx,nz,rect) {
  const dx=nz*width*.5,dz=-nx*width*.5,h=height*.5;
  this.quad(key,c,[x-dx,y-h,z-dz],[x+dx,y-h,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],rect)
 }
 tag(id,x,y,z,w,h,nx,nz) {
  const uv=this.mat.rect?.[id];
  if(uv)this.face('tag',0xffffff,x,y,z,w,h,nx,nz,uv);
 }
 // Analogue scales are disks inside a turned bezel, not square printed tiles.
 tagdisc(id,x,y,z,r,nx,nz,seg=30){
  const uv=this.mat.rect?.[id];if(!uv)return;
  const b=this.use('tag'),start=b.p.length/3,u=(uv[0]+uv[2])*.5,v=(uv[1]+uv[3])*.5;
  function vertex(h,k){b.p.push(x+nx*0+nz*r*h,y+r*k,z-nx*r*h);b.n.push(nx,0,nz);b.c.push(1,1,1);b.uv.push(u+h*(uv[2]-uv[0])*.5,v+k*(uv[3]-uv[1])*.5)}
  vertex(0,0);for(let i=0;i<seg;i++){const a=i*Math.PI*2/seg;vertex(Math.cos(a),Math.sin(a))}
  for(let i=0;i<seg;i++)b.i.push(start,start+1+i,start+1+(i+1)%seg);
 }
 // roof or sloped surface along X; lower, upper cross-section coordinate pairs [y,z].
 rail(key,c,a,b,[y,z],[y2,z2],flip=false,uv) {
  if(flip)[a,b]=[b,a];
  this.quad(key,c,[a,y,z],[b,y,z],[b,y2,z2],[a,y2,z2],uv);
 }
 // rounded horizontal section loft. Input [Y,centre X,length,width,radius,offset Z,darkening].
 loft(key,c,z,rows,n=3,caps=true,uvs=1,cross=0) {
  const b=this.use(key),tint=color(c),N=(n+1)*4,base=b.p.length/3;
  const pts=rows.map(([y,x,l,w,r,d=0])=>{
    const out=[],R=Math.min(r,l/2,w/2);
    for(let s=0;s<4;s++)for(let k=0;k<=n;k++){
     const a=(s+k/n)*pi*.5;
     const xx=x+(s===0||s===3?1:-1)*(l/2-R)+Math.cos(a)*R, zz=z+d+(s<2?1:-1)*(w/2-R)+Math.sin(a)*R;
     out.push([xx,y,zz])
    }
    return out;
  });
  const accum=new Array(N+1).fill(0);const ref=pts[Math.floor(pts.length*.5)];
  for(let k=1;k<=N;k++)accum[k]=accum[k-1]+Math.hypot(ref[k%N][0]-ref[k-1][0],ref[k%N][2]-ref[k-1][2]);
  for(let j=0;j<pts.length;j++)for(let k=0;k<=N;k++){
   const ii=k%N, p=pts[j][ii],a=pts[j][(k+N-1)%N],d=pts[j][(k+1)%N],lo=pts[Math.max(j-1,0)][ii],hi=pts[Math.min(j+1,pts.length-1)][ii],shade=rows[j][6]??1;
   // Weight neighbouring azimuth directions equally to preserve smooth radii on asymmetric sections.
   const l1=Math.max(.00001,Math.hypot(p[0]-a[0],p[2]-a[2])),l2=Math.max(.00001,Math.hypot(d[0]-p[0],d[2]-p[2]));
   v.set(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]);
   tmp.set((p[0]-a[0])/l1+(d[0]-p[0])/l2,0,(p[2]-a[2])/l1+(d[2]-p[2])/l2);
   v.cross(tmp).normalize();
   b.p.push(...p);b.n.push(v.x,v.y,v.z);b.c.push(tint[0]*shade,tint[1]*shade,tint[2]*shade);
   b.uv.push((cross?p[2]:accum[k])*uvs,(cross?p[0]+p[1]*.4:p[1])*uvs);
   if(k!==N&&j!==pts.length-1){const i=base+j*(N+1)+k,r=i+N+1;b.i.push(i,r,r+1,i,r+1,i+1)}
  }
  if(caps) for(let top=0;top<=1;top++){
   const j=top?pts.length-1:0, ring=pts[j],start=b.p.length/3,shade=rows[j][6]??1;
   for(const p of ring){b.p.push(...p);b.n.push(0,top?1:-1,0);b.uv.push(p[2]*uvs,p[0]*uvs);b.c.push(tint[0]*shade,tint[1]*shade,tint[2]*shade)}
   for(let k=1;k<N-1;k++){b.i.push(start,start+k+top,start+k+1-top)}
  }
 }
 round(key,c,x,y,z,l,h,w,r=.018,n=2){
  const rr=Math.min(r,l*.45,h*.45,w*.45);
  this.loft(key,c,z,[[y-h/2,x,l-rr*1.25,w-rr*1.25,rr*.5],[y-h/2+rr,x,l,w,r],[y+h/2-rr,x,l,w,r],[y+h/2,x,l-rr*1.25,w-rr*1.25,rr*.5]],n)
 }
 geometries(id){
  const out=[];
  for(const [key,b] of this.groups){
   if(this.hem)for(let k=0;k<b.p.length;k+=3)b.p[k+2]=this.hem(b.p[k],b.p[k+1],b.p[k+2]);
   if(this.station)for(let k=0;k<b.p.length;k+=3)b.p[k]=this.station(b.p[k]);
   const g=new T.BufferGeometry(); g.name='C.'+id+'.'+key;
   for(const [a,data,N] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['color',b.c,3]])g.setAttribute(a,new T.Float32BufferAttribute(data,N));
   g.setIndex(b.i);
   g.computeBoundingBox();g.computeBoundingSphere();
   if(!this.mat[key])throw Error('Interior missing material: '+key);
   out.push({key,g,mat:this.mat[key]});
  }
  return out;
 }
 finish(parent,id) {
  const group0=group(parent,id);
  for(const {g,mat} of this.geometries(id)){
   const o=new T.Mesh(g,mat);o.name=g.name;group0.add(o);
  }
  return group0;
 }
}

