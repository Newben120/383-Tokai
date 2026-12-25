/** Cast side bearer of the mass-production display truck. Outline traced from
 * the JR 383 reference families (Tennen-Gas, Commons 006/007), inspected
 * against mikanmike's A4 on both sides, not a factory cross-section. */
import * as T from 'three';
const half=[
 [0,.131],[.29,.131],[.36,.139],[.417,.151],[.464,.175],[.503,.21],[.54,.249],[.56,.295],
 [.585,.376],[.604,.444],[.624,.491],[.651,.529],[.684,.55],[.723,.559],[.85,.559],
 [.881,.565],[.925,.562],[.953,.548],[.969,.547],[.98,.562],[.984,.584],[1.017,.597],[1.225,.597],
 [1.255,.588],[1.272,.566],[1.293,.553],[1.313,.553],[1.333,.562],[1.365,.562],[1.402,.553],
 [1.542,.548],[1.598,.544],[1.651,.544],[1.674,.551],[1.68,.566],[1.669,.688],[1.66,.72],
 [1.641,.735],[1.6,.741],[1.025,.741],[.742,.739],[.666,.737],[.609,.726],
 [.558,.706],[.517,.675],[.476,.623],[.432,.549],[.388,.476],[.356,.431],[.331,.408],
 [.308,.394],[.277,.382],[.246,.378],[0,.378]];
function sideOutline(g){
 const q=g.near?half:g.mid?half.filter((a,i)=>[0,1,3,5,7,9,11,13,15,17,20,21,23,25,28,32,34,36,39,42,44,46,48,50,52,half.length-1].includes(i)):
     [0,1,3,5,9,12,15,21,25,32,34,38,42,44,48,50,half.length-1].map(i=>half[i]);
 return q.concat(q.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
}
function hole(x,n){
 return Array.from({length:n},(_,i)=>{let a=(i/n)*Math.PI*2;return[x+.036*Math.cos(a),.662+.036*Math.sin(a)]});
}
function area(loop){return loop.reduce((a,[x,y],i)=>{const h=loop[(i+1)%loop.length];return a+x*h[1]-y*h[0]},0)/2}
function orient(loop,sgn){return Math.sign(area(loop))===sgn?loop:loop.reverse()}
function outside(loop,i){
 const L=loop.length,p=loop[(i+L-1)%L],v=loop[i],n=loop[(i+1)%L];
 const ax=v[0]-p[0],ay=v[1]-p[1],bx=n[0]-v[0],by=n[1]-v[1];
 const da=Math.hypot(ax,ay),db=Math.hypot(bx,by);const x=ay/da+by/db,y=-ax/da-bx/db,d=Math.max(1e-8,Math.hypot(x,y));
 return [x/d,y/d];
}
export function castFrame(g,s,z){
 const xy=orient(sideOutline(g),1),loops=[xy];
 if(g.mid)for(const x of [-1.577,1.577])loops.push(orient(hole(x,g.near?18:10),-1));
 const unit=(x,y,z)=>{let d=Math.hypot(x,y,z);return[x/d,y/d,z/d]};
 const cut=g.near?.009:.003;
 if(!g.mid){g.plate('cast',xy,z,.21);return;}
 const get=(loop,i,bevel)=>{const o=outside(loop,i),v=loop[i];return[v[0]-o[0]*bevel,v[1]-o[1]*bevel]};
 const surface=(d,sg,section)=>{
   const clean=loops.map(l=>l.map((v,i)=>get(l,i,section)));
   const ix=T.ShapeUtils.triangulateShape(clean[0].map(p=>new T.Vector2(...p)),clean.slice(1).map(l=>l.map(p=>new T.Vector2(...p))));
   const at=g.xyz.length/3;
   for(const l of clean)for(const [x,y] of l)g.pt([x,y,d],[0,0,sg],'cast',.87+.13*Math.min(1,y/.72));
   for(const [a,b,c] of ix)g.ix.push(at+a,at+(sg>0?b:c),at+(sg>0?c:b));
 };
 const w=.21;
 for(const sg of [-1,1])surface(z+sg*w/2,sg,cut);
 for(const l of loops){
   // Smooth bevel normals run around both faces and aperture rims. Holes are
   // real openings with return walls, not black stickers on a plate.
   const rings=g.near?[[-1,cut,0],[-1,.0015,.8],[-1,0,1],[1,0,1],[1,.0015,.8],[1,cut,0]]:[[-1,cut,0],[-1,0,1],[1,0,1],[1,cut,0]];
   const base=g.xyz.length/3,N=l.length;
   for(const [sg,offset,blend] of rings){
     const depth=z+sg*(w/2-(1-offset/cut)*cut);
     for(let i=0;i<N;i++){
       const [x,y]=get(l,i,Math.min(cut,offset)),u=outside(l,i),f=Math.sqrt(1-blend*blend);
       g.pt([x,y,depth],unit(blend*u[0],blend*u[1],sg*f),'cast',.84+.16*Math.min(1,y/.72));
     }
   }
   for(let j=1;j<rings.length;j++)for(let i=0;i<N;i++){
    const n=(i+1)%N,a=base+(j-1)*N+i,b=base+(j-1)*N+n,c=b+N,d=a+N;
    g.ix.push(a,b,c,a,c,d);
   }
 }
}
