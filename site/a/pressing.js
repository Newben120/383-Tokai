/** Photo-guided spot-weld marks immediately around the stainless indicator
 * panels. No screw heads: shallow fused-metal rings are part of the sheet.
 * Scale/pitch estimates from 2023-06-27 close-ups; exact A4 counts unknown. */
import * as T from 'three';
import {mk} from './form.js';
import {crown,EAVES,EDGE,S} from './profile.js';
const clamp=(t,a,b)=>Math.min(b,Math.max(a,t));
const ridge=(r,m,s)=>Math.exp(-.5*((r-m)/s)**2);
let weld;
function material(){
 if(weld)return weld;
 const n=64,ink=new Uint8Array(n*n*4),norm=new Uint8Array(n*n*4);
 function height(x,y){const r=Math.hypot(x*(1+.04*Math.sin(6*y)),y*1.12);
  return -.15*ridge(r,.20,.31)+.065*ridge(r,.69,.087)-.030*ridge(r,.85,.070);
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=2*(i+.5)/n-1,y=2*(j+.5)/n-1,r=Math.hypot(x,y*1.12),p=4*(j*n+i);
  const g=clamp(155-42*ridge(r,.75,.134)+27*ridge(r,.17,.20)+9*Math.cos(6*x-3*y),0,255);
  ink.set([g+2,g,g-2,r<.93?255:0],p);
  const d=.012,nx=-(height(x+d,y)-height(x-d,y))/(2*d),ny=-(height(x,y+d)-height(x,y-d))/(2*d),l=Math.hypot(1,nx,ny);
  norm.set([127.5+127.5*nx/l,127.5+127.5*ny/l,127.5+127.5/l,255],p);
 }
 const map=(ar,color)=>{const t=new T.DataTexture(ar,n,n);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;};
 weld=mk('local-weld-ring',0xcfcac0,.47,.48,{map:map(ink,true),normalMap:map(norm,false),alphaTest:.45,normalScale:new T.Vector2(.60,.60),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 weld.userData.outerShadow=false;return weld;
}
export function sideZ(no,x,y){
 if(y<=EAVES)return S(1)(x,y)[2];
 let a=1.05,b=EDGE;for(let i=0;i<18;i++){const k=.5*(a+b);if(crown(x,k,no)>y)a=k;else b=k;}
 return .5*(a+b);
}
export function pressings(form,no,side,center,w,h,y){
 const mat=material(),pitch=.069,stamp=.00425;
 const param=(x,v,d)=>[x,v,side*(sideZ(no,x,v)+d)];
 const put=(x,q,scale)=>{
  const r=stamp*scale;
  form.grid(mat,[-1,1],[-1,1],(u,v)=>param(x+u*r,q+v*r,.0009),side,(u,v)=>[.5+side*u*.5,.5+v*.5]);
 };
 // Rows immediately above the frame and directly below the top body crease;
 // side columns flank the recessed opening, never projected over the glass.
 // Two rows follow the body crease on either side at fixed heights; a shorter one closes a low opening.
 const top=y+h*.5,rows=[[3.0535,6],[3.121,6],...(top<3.03?[[top+.010,2]]:[])];
 rows.forEach(([q,n],row)=>{for(let j=-n;j<=n;j++)put(center+pitch*j+(row===1?.014:0)+.004*Math.sin(5*j+row),q+.0014*Math.sin(2.67*j+row),1.0+.10*Math.cos(4*j+row));});
 // Beside the opening they are staggered in two columns.
 for(const z of [-1,1])for(const [dx,q] of [[.013,.62],[.013,.12],[.056,.80],[.056,.42]])put(center+z*(w*.5+dx),y-h*.5+h*q+.012,1);
}
