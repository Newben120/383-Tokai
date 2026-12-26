/** Cast side bearer of the mass-production display truck. Outline traced from
 * the JR 383 reference families (Tennen-Gas, Commons 006/007), inspected
 * against mikanmike's A4 on both sides, not a factory cross-section. */
import * as T from 'three';
// Side elevation read off the broadside of Kuro 383-2 (652.7 px/m at the frame, both halves averaged)
// and checked on eight rectified photographs of A5, A7, A101 and A110. Axle centre = .405 m.
const half=[
 [0,.121],[.30,.121],[.352,.124],[.395,.133],[.436,.150],[.468,.176],[.492,.212],[.516,.258],
 [.540,.314],[.568,.385],[.588,.436],[.608,.482],[.634,.518],[.668,.548],[.712,.566],[.780,.574],
 [.870,.576],[.950,.576],[.985,.576],[1.010,.576],[1.040,.576],[1.090,.576],[1.160,.576],[1.225,.576],
 [1.270,.576],[1.320,.576],[1.365,.576],[1.400,.576],[1.430,.576],[1.470,.576],[1.500,.576],
 [1.540,.577],[1.585,.579],[1.630,.583],[1.668,.598],[1.688,.624],[1.686,.672],[1.668,.704],
 [1.638,.720],[1.6,.724],[1.025,.724],[.742,.723],[.640,.722],[.584,.717],
 [.546,.702],[.510,.678],[.478,.642],[.449,.596],[.416,.532],[.378,.470],[.342,.415],
 [.308,.375],[.276,.354],[.240,.344],[0,.342]];
function sideOutline(g){
 const q=g.near?half:g.mid?half.filter((a,i)=>[0,1,3,5,7,9,11,13,15,17,20,21,23,25,28,32,34,36,39,42,44,46,48,50,52,half.length-1].includes(i)):
     [0,1,3,5,9,12,15,21,25,32,34,38,42,44,48,50,half.length-1].map(i=>half[i]);
 return q.concat(q.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
}
function hole(x,n){
 return Array.from({length:n},(_,i)=>{let a=(i/n)*Math.PI*2;return[x+.036*Math.cos(a),.652+.036*Math.sin(a)]});
}
function area(loop){return loop.reduce((a,[x,y],i)=>{const h=loop[(i+1)%loop.length];return a+x*h[1]-y*h[0]},0)/2}
function orient(loop,sgn){return Math.sign(area(loop))===sgn?loop:loop.reverse()}
function outside(loop,i){
 const L=loop.length,p=loop[(i+L-1)%L],v=loop[i],n=loop[(i+1)%L];
 const ax=v[0]-p[0],ay=v[1]-p[1],bx=n[0]-v[0],by=n[1]-v[1];
 const da=Math.hypot(ax,ay),db=Math.hypot(bx,by);const x=ay/da+by/db,y=-ax/da-bx/db,d=Math.max(1e-8,Math.hypot(x,y));
 return [x/d,y/d];
}
/** The two light openings of the web: upright inner edge, sloping outer edge. */
const window_=h=>[[.076,.190],[.138,.186],[.164,.198],[.158,.218],[.128,.262],[.084,.264],[.074,.250]].map(([x,y])=>[h*x,y]);
export function castFrame(g,s,z){
 // Shallow lightening pockets: the web has a second wall behind them.
 if(g.mid)for(const h of [-1,1])g.box('cast',h*.119,.225,z+s*.052,.13,.11,.02,0,.62);
 const xy=orient(sideOutline(g),1),loops=[xy];
 if(g.mid)for(const h of [-1,1])loops.push(orient(window_(h),-1));
 if(g.mid)for(const x of [-1.577,1.577])loops.push(orient(hole(x,g.near?18:10),-1));
 const unit=(x,y,z)=>{let d=Math.hypot(x,y,z);return[x/d,y/d,z/d]};
 const cut=g.near?.014:.004;
 if(!g.mid){g.plate('cast',xy,z,.21);return;}
 const get=(loop,i,bevel)=>{const o=outside(loop,i),v=loop[i];return[v[0]-o[0]*bevel,v[1]-o[1]*bevel]};
 const surface=(d,sg,section)=>{
   const clean=loops.map(l=>l.map((v,i)=>get(l,i,section)));
   const ix=T.ShapeUtils.triangulateShape(clean[0].map(p=>new T.Vector2(...p)),clean.slice(1).map(l=>l.map(p=>new T.Vector2(...p))));
   const at=g.xyz.length/3;
   for(const l of clean)for(const [x,y] of l)g.pt([x,y,d],[0,0,sg],'cast',.90+.10*Math.min(1,y/.72));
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
