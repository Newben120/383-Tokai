// Agent C · 383 series interior. Coordinates in metres, Y from finished floor.
import * as T from 'three';
const box=new T.BoxGeometry(), cylinders=new Map(),tmp=new T.Vector3(),col=new T.Color();
const ex=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0),v=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),m=new T.Matrix4(),nm=new T.Matrix3();
const plates=new Map();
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
/** What a polished tube shows of a room: lit ceiling above, dark band at eye level, floor below. The even light inside the car
 * gives a tube no such contrast, so it is laid into the vertex colours. `up` is 1 for an upright tube, 0 for a level one. */
const LEVEL=[[-1,.34],[-.62,.66],[-.24,.12],[.14,.10],[.46,.72],[.74,1.75],[1,.95]];
function polish(x,y,z,up){
 let i=1;while(i<LEVEL.length-1&&y>LEVEL[i][0])i++;const [a,f]=LEVEL[i-1],[e,g]=LEVEL[i],level=f+(g-f)*Math.max(0,Math.min(1,(y-a)/(e-a)));
 return level+(.16+1.25*(.5+.5*Math.cos(2*Math.atan2(z,x)+.7))**2-level)*up;
}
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
 /** Smooth skin through rings of equal length, [x,y,z,shade]. Closed rings are turned outwards by their volume;
  * an open sheet faces along (ring direction × loft direction) unless `flip`. uv in metres × `uv`. */
 skin(key,c,rings,{closed=true,uv=1,caps=closed,flip=false,cross=false}={}){
  const b=this.use(key),tint=color(c),N=rings[0].length,M=rings.length,base=b.p.length/3,at=(j,k)=>rings[j][closed?(k+N)%N:Math.max(0,Math.min(N-1,k))],W=closed?N+1:N;
  if(closed){let vol=0;for(let j=1;j<M;j++)for(let k=0;k<N;k++){const A=at(j-1,k),B=at(j,k),C=at(j,k+1),D=at(j-1,k+1);for(const [p,q,r] of [[A,B,C],[A,C,D]])vol+=p[0]*(q[1]*r[2]-q[2]*r[1])-p[1]*(q[0]*r[2]-q[2]*r[0])+p[2]*(q[0]*r[1]-q[1]*r[0]);}
   // Sections of the caps close the solid: their share has the sign of the axis run.
   const mid=R=>{const o=[0,0,0];for(const p of R)for(let i=0;i<3;i++)o[i]+=p[i]/N;return o};
   for(const [j,s] of [[0,1],[M-1,-1]]){const o=mid(rings[j]);for(let k=0;k<N;k++){const q=at(j,k),r=at(j,k+1);vol+=s*(o[0]*(q[1]*r[2]-q[2]*r[1])-o[1]*(q[0]*r[2]-q[2]*r[0])+o[2]*(q[0]*r[1]-q[1]*r[0]));}}
   flip=vol>0;}
  const ref=rings[M>>1],len=[0],run=[0];for(let k=1;k<W;k++){const p=ref[k-1],q=ref[k%N];len[k]=len[k-1]+Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);}
  const mk=closed?0:N>>1;for(let j=1;j<M;j++){const p=rings[j-1][mk],q=rings[j][mk];run[j]=run[j-1]+Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);}
  const sg=flip?1:-1;
  // `cross`: U is the way round each ring, counted from its middle, so that cloth keeps its scale down the sides.
  const own=cross?rings.map(R=>{const o=[0];for(let k=1;k<W;k++){const p=R[k-1],q=R[k%N];o[k]=o[k-1]+Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);}return o;}):null;
  for(let j=0;j<M;j++)for(let k=0;k<W;k++){
   const p=at(j,k),l=at(j,k-1),r=at(j,k+1),d=rings[Math.max(0,j-1)][closed?k%N:k],u=rings[Math.min(M-1,j+1)][closed?k%N:k],sh=p[3]??1;
   const la=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2])||1,ra=Math.hypot(r[0]-p[0],r[1]-p[1],r[2]-p[2])||1,da=Math.hypot(p[0]-d[0],p[1]-d[1],p[2]-d[2])||1,ua=Math.hypot(u[0]-p[0],u[1]-p[1],u[2]-p[2])||1;
   v.set((p[0]-l[0])/la+(r[0]-p[0])/ra,(p[1]-l[1])/la+(r[1]-p[1])/ra,(p[2]-l[2])/la+(r[2]-p[2])/ra);
   tmp.set((p[0]-d[0])/da+(u[0]-p[0])/ua,(p[1]-d[1])/da+(u[1]-p[1])/ua,(p[2]-d[2])/da+(u[2]-p[2])/ua);
   v.cross(tmp).multiplyScalar(-sg);if(v.lengthSq()<1e-12)v.set(0,1,0);v.normalize();
   b.p.push(p[0],p[1],p[2]);b.n.push(v.x,v.y,v.z);if(sh.length)b.c.push(tint[0]*sh[0],tint[1]*sh[1],tint[2]*sh[2]);else b.c.push(tint[0]*sh,tint[1]*sh,tint[2]*sh);
   if(cross)b.uv.push((own[j][k]-own[j][cross])*uv,run[j]*uv);else b.uv.push(len[k]*uv,run[j]*uv);
   if(j&&k){const i=base+j*W+k,q=i-W;if(sg>0)b.i.push(q-1,i-1,i,q-1,i,q);else b.i.push(q-1,i,i-1,q-1,q,i);}
  }
  if(caps)for(const j of [0,M-1]){const R=rings[j],start=b.p.length/3,o=[0,0,0];let sh=0;
   for(const p of R){for(let i=0;i<3;i++)o[i]+=p[i]/N;sh+=(p[3]??1)/N;}
   const near=rings[j?M-2:1],m=[0,0,0];for(const p of near)for(let i=0;i<3;i++)m[i]+=p[i]/N;
   v.set(o[0]-m[0],o[1]-m[1],o[2]-m[2]).normalize();
   for(const p of [o,...R]){b.p.push(p[0],p[1],p[2]);b.n.push(v.x,v.y,v.z);const s=p===o?sh:p[3]??1;b.c.push(tint[0]*s,tint[1]*s,tint[2]*s);b.uv.push(p[2]*uv,(p[0]+p[1])*uv);}
   for(let k=0;k<N;k++){const a=start+1+k,e=start+1+(k+1)%N,out=(sg>0)===(j===0);if(out)b.i.push(start,a,e);else b.i.push(start,e,a);}
  }
 }
 /** Slab with rounded corners, w × h in its own plane and t thick; it faces +Z before the turn [rx,ry,rz]. */
 plate(key,c,x,y,z,w,h,t,r=.01,rot=[0,0,0],{n=3,bevel=Math.min(.004,t*.35),uv=1,back=true}={}){
  const id=['p',w,h,t,r,n,bevel,uv,back].map(q=>+(+q||0).toFixed(5)||q).join();let g=plates.get(id);
  if(!g){
   const P=[],Nn=[],U=[],I=[],R=Math.max(1e-4,Math.min(r,w*.499,h*.499)),M=(n+1)*4,dir=[];
   for(let s=0;s<4;s++)for(let k=0;k<=n;k++){const a=(s+k/n)*pi*.5;dir.push([Math.cos(a),Math.sin(a),(s===0||s===3?1:-1)*(w/2-R),(s<2?1:-1)*(h/2-R)]);}
   const ring=(q,zz,nz)=>{const b=P.length/3;for(const [cx,sy,ox,oy] of dir){const px=ox+cx*(R-q),py=oy+sy*(R-q);P.push(px,py,zz);const l=Math.hypot(1,nz);Nn.push(cx/l,sy/l,nz/l);U.push(px*uv,py*uv);}return b;};
   const cap=(zz,s)=>{const b=P.length/3;for(const [cx,sy,ox,oy] of dir){const px=ox+cx*(R-bevel),py=oy+sy*(R-bevel);P.push(px,py,zz);Nn.push(0,0,s);U.push(px*uv,py*uv);}for(let k=1;k<M-1;k++)s>0?I.push(b,b+k,b+k+1):I.push(b,b+k+1,b+k);};
   const band=(a,e)=>{for(let k=0;k<M;k++){const q=(k+1)%M;I.push(a+k,e+k,e+q,a+k,e+q,a+q);}};
   cap(t/2,1);if(back)cap(-t/2,-1);
   if(bevel>0){const a=ring(bevel,t/2,1.6),e=ring(0,t/2-bevel,.3);band(a,e);const f=ring(0,-t/2+(back?bevel:0),back?-.3:0);band(e,f);if(back)band(f,ring(bevel,-t/2,-1.6));}
   else band(ring(0,t/2,0),ring(0,-t/2,0));
   // band() winds from the front edge to the back: outward for this ring order.
   g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);plates.set(id,g);
  }
  this.geo(key,c,g,m.compose(v.set(x,y,z),q.setFromEuler(e.set(rot[0],rot[1],rot[2],'YXZ')),scale.set(1,1,1)));
 }
 /** Rounded-rectangle moulding seen from its own +Z: rows run from the rim inwards as [inset, height, shade]. `fill` closes it
  * with another material; r at half the size makes a bowl. Rows of equal inset are walls, others are lips and slopes. */
 bezel(key,c,x,y,z,w,h,r,rows,rot=[0,0,0],{n=3,fill,fillColor=0xffffff,uv=1,smooth=false}={}){
  const M=(n+1)*4,t=color(c),ring=(q)=>{const W=w/2-q,H=h/2-q,R=Math.max(1e-4,Math.min(r-q>.002?r-q:.002,W*.9999,H*.9999)),o=[];for(let s=0;s<4;s++)for(let k=0;k<=n;k++){const a=(s+k/n)*pi*.5,cx=Math.cos(a),sy=Math.sin(a);o.push([(s===0||s===3?1:-1)*(W-R)+cx*R,(s<2?1:-1)*(H-R)+sy*R,cx,sy]);}return o;};
  m.compose(v.set(x,y,z),q.setFromEuler(e.set(rot[0],rot[1],rot[2],'YXZ')),scale.set(1,1,1));nm.getNormalMatrix(m);
  const b=this.use(key),put=(B,p,zz,nr,nz,T0,sh)=>{tmp.set(p[0],p[1],zz).applyMatrix4(m);B.p.push(tmp.x,tmp.y,tmp.z);tmp.set(p[2]*nr,p[3]*nr,nz).applyMatrix3(nm).normalize();B.n.push(tmp.x,tmp.y,tmp.z);B.c.push(T0[0]*sh,T0[1]*sh,T0[2]*sh);B.uv.push(p[0]*uv,p[1]*uv);};
  const R=rows.map(a=>ring(a[0])),nn=[];for(let i=1;i<rows.length;i++){const di=rows[i][0]-rows[i-1][0],dz=rows[i][1]-rows[i-1][1],l=Math.hypot(di,dz)||1;nn.push([dz/l,di/l]);}
  for(let i=1;i<rows.length;i++){const s=b.p.length/3;
   for(const j of [i-1,i]){let k=nn[i-1];if(smooth){const o=nn[j===i?i:i-2];if(o&&o[0]*k[0]+o[1]*k[1]>.1)k=[k[0]+o[0],k[1]+o[1]];}for(const p of R[j])put(b,p,rows[j][1],k[0],k[1],t,rows[j][2]??1);}
   for(let k=0;k<M;k++){const q=(k+1)%M;b.i.push(s+k,s+q,s+M+q,s+k,s+M+q,s+M+k);}}
  if(fill){const B=this.use(fill),s=B.p.length/3,L=rows.at(-1),T0=color(fillColor);for(const p of R.at(-1))put(B,p,L[1],0,1,T0,1);for(let k=1;k<M-1;k++)B.i.push(s,s+k,s+k+1);}
 }
 /** Side profile [x,y]… extruded across Z with a softened edge; for moulded arms, brackets and shields. */
 prism(key,c,path,z,w,{bevel=.004,uv=1,plain=false,flat=false}={}){
  // `flat`: the outline is [x,z] and z,w are the height of the slab and its thickness.
  if(flat)path=path.map(([x,q])=>[x,-q]);const first=this.use(key).p.length;
  const area=path.reduce((a,p,j)=>{const q=path[(j+1)%path.length];return a+p[0]*q[1]-q[0]*p[1]},0),P=area<0?[...path].reverse():path,N=P.length;
  const nrm=P.map((p,j)=>{const a=P[(j+N-1)%N],b=P[(j+1)%N],l=Math.hypot(p[0]-a[0],p[1]-a[1])||1,r=Math.hypot(b[0]-p[0],b[1]-p[1])||1;let x=(p[1]-a[1])/l+(b[1]-p[1])/r,y=-(p[0]-a[0])/l-(b[0]-p[0])/r;const k=Math.hypot(x,y)||1;return [x/k,y/k]});
  const inner=P.map((p,j)=>[p[0]-nrm[j][0]*bevel,p[1]-nrm[j][1]*bevel]),b=this.use(key),t=color(c),tri=T.ShapeUtils.triangulateShape(inner.map(q=>new T.Vector2(...q)),[]);
  const add=(p,zz,n)=>{b.p.push(p[0],p[1],zz);b.n.push(...n);b.c.push(...t);b.uv.push(p[0]*uv,p[1]*uv)};
  for(const d of plain?[plain]:[-1,1]){const s=b.p.length/3;for(const p of inner)add(p,z+d*w/2,[0,0,d]);for(const [i,j,k] of tri)d>0?b.i.push(s+i,s+j,s+k):b.i.push(s+k,s+j,s+i);}
  const R=[[inner,-w/2,-1.4],[P,-w/2+bevel,-.25],[P,w/2-bevel,.25],[inner,w/2,1.4]].map(([Q,zz,k])=>{const s=b.p.length/3,l=Math.hypot(1,k);for(let j=0;j<N;j++)add(Q[j],z+zz,[nrm[j][0]/l,nrm[j][1]/l,k/l]);return s;});
  for(let i=1;i<4;i++)for(let j=0;j<N;j++){const q=(j+1)%N,a=R[i-1],e=R[i];b.i.push(a+j,a+q,e+q,a+j,e+q,e+j);}
  if(flat)for(const arr of [b.p,b.n])for(let k=first;k<arr.length;k+=3){const y=arr[k+1];arr[k+1]=arr[k+2];arr[k+2]=-y;}
 }
 /** Bent pipe: corners filleted with radius `bend`; r may be [across, along `up`] for a flattened bar. */
 pipe(key,c,pts,r,n=8,{bend=0,closed=false,caps=true,up=null,steps=4}={}){
  const V=pts.map(p=>new T.Vector3(...p)),L=V.length,path=[];
  for(let i=0;i<L;i++){
   const p=V[i],a=V[(i+L-1)%L],z=V[(i+1)%L];
   if(bend<=0||!closed&&(i===0||i===L-1)){path.push(p.clone());continue;}
   const A=a.clone().sub(p),Z=z.clone().sub(p),la=A.length(),lz=Z.length();A.divideScalar(la);Z.divideScalar(lz);
   const ang=Math.acos(Math.max(-1,Math.min(1,A.dot(Z))));if(ang>3.08){path.push(p.clone());continue;}
   const cut=Math.min(bend/Math.tan(ang/2),la*.48,lz*.48);
   for(let k=0;k<=steps;k++){const t=k/steps,s=1-t;path.push(p.clone().multiplyScalar(2*s*t).addScaledVector(p.clone().addScaledVector(A,cut),s*s).addScaledVector(p.clone().addScaledVector(Z,cut),t*t));}
  }
  const [ra,rb]=Array.isArray(r)?r:[r,r],K=path.length,tan=path.map((p,i)=>{const a=closed?path[(i+K-1)%K]:path[Math.max(0,i-1)],z=closed?path[(i+1)%K]:path[Math.min(K-1,i+1)];return z.clone().sub(a).normalize();});
  let nrm=up?new T.Vector3(...up):Math.abs(tan[0].y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0);const rings=[];
  for(let i=0;i<K+(closed?1:0);i++){const k=i%K,t=tan[k];const ref=up?new T.Vector3(...up):nrm;nrm=ref.clone().addScaledVector(t,-ref.dot(t));if(nrm.lengthSq()<1e-6)nrm=new T.Vector3(1,0,0).addScaledVector(t,-t.x);nrm.normalize();const bi=t.clone().cross(nrm),R=[];
   for(let j=0;j<n;j++){const a=(j+.5)/n*pi*2,p=path[k].clone().addScaledVector(bi,Math.cos(a)*ra).addScaledVector(nrm,Math.sin(a)*rb);R.push([p.x,p.y,p.z]);}rings.push(R);}
  const b=this.use(key),from=b.p.length/3;
  this.skin(key,c,rings,{caps:caps&&!closed});
  if(key==='bright')for(let j=from;j<b.p.length/3;j++){
   v.set(b.p[j*3],b.p[j*3+1],b.p[j*3+2]);let near=0,least=1e9;path.forEach((p,i)=>{const d=p.distanceToSquared(v);if(d<least){least=d;near=i;}});
   const f=polish(b.n[j*3],b.n[j*3+1],b.n[j*3+2],tan[near].y**2);for(let k=0;k<3;k++)b.c[j*3+k]*=f;
  }
 }
 round(key,c,x,y,z,l,h,w,r=.018,n=2){
  const rr=Math.min(r,l*.45,h*.45,w*.45);
  this.loft(key,c,z,[[y-h/2,x,l-rr*1.25,w-rr*1.25,rr*.5],[y-h/2+rr,x,l,w,r],[y+h/2-rr,x,l,w,r],[y+h/2,x,l-rr*1.25,w-rr*1.25,rr*.5]],n)
 }
 /** Add everything gathered in another batch, moved by a matrix (rotation and shift only). Lets a panel be drawn in its own plane. */
 stamp(from,matrix){
  nm.getNormalMatrix(matrix);
  for(const [key,a] of from.groups){const b=this.use(key),base=b.p.length/3;
   for(let j=0;j<a.p.length;j+=3){tmp.set(a.p[j],a.p[j+1],a.p[j+2]).applyMatrix4(matrix);b.p.push(tmp.x,tmp.y,tmp.z);tmp.set(a.n[j],a.n[j+1],a.n[j+2]).applyMatrix3(nm);b.n.push(tmp.x,tmp.y,tmp.z);}
   for(const c of a.c)b.c.push(c);for(const u of a.uv)b.uv.push(u);for(const i of a.i)b.i.push(base+i);}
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

