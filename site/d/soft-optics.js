/** Trackside CPU image-based lighting. The 5 authored HDR probes are diffuse-site
 * RGBM8 images (max range 8) of our OWN scene; neither photos nor live reflections.
 * A per-triangle sample is explicitly an approximation. WebGL has its own PMREM.
 */
import * as T from 'three';
import {SUN} from './sky.js';
const times=['morning','day','evening','night','overcast'],st=Object.fromEntries(times.map((t,i)=>[t,i])),W=256,H=128,size=W*H*4;
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const srgb=x=>255*clamp(x<=.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055,0,1);
// Saloon panes: dark by day, metered on the lit cabin after dusk, as in the WebGL optics (materials.js).
const DUSK={glass:.35},ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const config={glass:[.25,.070,.004,.050,.058,.054],windshield:[.385,.047,.011,.047,.074,.103],lens:[.89,.047,.003,.35,.36,.38],rollGlass:[.967,.034,.0014,.32,.31,.29]};
const cs={morning:.73,day:1,evening:.56,night:.059,overcast:.86};
export function attachSoftwareGlass(materials){
 let field=null,inside=0,gone=false;const missing=[],col=new Float32Array(3);
 const ready=(typeof document==='undefined'||typeof fetch!=='function')?Promise.resolve():fetch(new URL('./cpu-optics.bin',import.meta.url)).then(r=>{if(!r.ok)throw Error('http');return r.arrayBuffer()}).then(b=>{if(b.byteLength!==size*times.length)throw Error('size');if(!gone)field=new Uint8Array(b)}).catch(()=>missing.push('cpu-optics.bin'));
 function sample(t,x,y,z,out,rough){
  const sun=SUN[t]||SUN.day;
  if(!field){let blend=clamp(Math.max(y,0),0,1),h=y>=0?sun.horizon:sun.mountain;for(let i=0;i<3;i++)out[i]=(1-blend)*h[i]+blend*sun.apex[i];return}
  const root=(st[t]??1)*size;
  const U=((Math.atan2(z,x)/(2*Math.PI)+.5)*W)-.5,V=clamp((Math.asin(clamp(y,-1,1))/Math.PI+.5)*H-.5,0,H-1);
  const ix=Math.floor(U),iy=Math.floor(V),F=U-ix,G=V-iy;out[0]=out[1]=out[2]=0;
  const samples=rough?3:1;
  for(let s=0;s<samples;s++){const dx=s===1?-1:s===2?1:0,dy=s===1?1:s===2?-1:0,k=1/samples;
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const no=root+(clamp(iy+j+dy,0,H-1)*W+((ix+i+dx+W)%W))*4,weight=k*(i?F:1-F)*(j?G:1-G)*field[no+3]*(8/(255*255));
    for(let l=0;l<3;l++)out[l]+=field[no+l]*weight;
   }
  }
 }
 // Same neutral display shoulder as r183, applied to reflected radiance before
 // Canvas2D alpha blending in display space (not equivalent to linear compositing).
 function neutral(c,exposure,out){let r=Math.max(0,c[0]*exposure),g=Math.max(0,c[1]*exposure),b=Math.max(0,c[2]*exposure);
  const x=Math.min(r,g,b),off=x<.08?x-6.25*x*x:.04;r-=off;g-=off;b-=off;
  const peak=Math.max(r,g,b);if(peak>.76){const np=1-.24*.24/(peak-.52),f=np/peak,des=1-1/(.15*(peak-np)+1);r=(1-des)*r*f+np*des;g=(1-des)*g*f+np*des;b=(1-des)*b*f+np*des}
  out[0]=srgb(r);out[1]=srgb(g);out[2]=srgb(b);
 }
 for(const [key,[tauDay,f0,veil,r,g,b]] of Object.entries(config)){
  const tint=[r,g,b];if(!materials[key])continue;
  const tauAt=time=>tauDay+(DUSK[key]||0)*(1-ease(.10,.45,cs[time]??1));materials[key].userData.cpuTau=tauAt;
  materials[key].userData.cpuGlassSample=(nx,ny,nz,vx,vy,vz,time,out)=>{
   const t=Object.hasOwn(st,time)?time:'day',p=SUN[t],sun=cs[t],dot=nx*vx+ny*vy+nz*vz,n=clamp(Math.abs(dot),.008,1);
   const F=f0+(1-f0)*Math.pow(1-n,5),inv=1/Math.sqrt(1-.434*(1-n*n));
   const insideRay=key==='rollGlass'?0:inside,tau0=tauAt(t),tau=tau0+(1-.20*(1-tau0)-tau0)*insideRay*(.4+.60*clamp(sun*1.24,0,1));
   const trans=Math.pow(tau,inv),a2=trans*trans,series=1/Math.max(.05,1-F*F*a2),laminated=key==='windshield';
   const ref=laminated?Math.min(.985,F+F*(1-F)*(1-F)*a2*series):Math.min(.955,2*F/(1+F));
   const net=laminated?(1-F)*(1-F)*trans*series:(1-ref)*trans;
   const alpha=clamp(1-net+veil*.74,.018,.994);
   sample(t,2*dot*nx-vx,2*dot*ny-vy,2*dot*nz-vz,col,key==='lens');
   // Side panes mirror ballast and grey hillside, not the green of the probe (materials.js, same weights).
   if(key==='glass'){const l=.2126*col[0]+.7152*col[1]+.0722*col[2],k=2*dot*ny-vy<0?.85:.78;col[0]+=(l*1.06-col[0])*k;col[1]+=(l-col[1])*k;col[2]+=(l*.90-col[2])*k}
   // A passenger looking out sees the interior, not a second reflected sky.
   const interior=insideRay*.89;for(let j=0;j<3;j++)col[j]=(ref*((1-interior)*col[j]+interior*(col[j]*.09+.087*(.31+.67*sun)))+(.002+veil)*tint[j]*(.13+.87*sun))/alpha;
   neutral(col,p.exposure*(1+inside*(.085+.19*sun)),out);out[3]=alpha;
  };
 }
 return {ready,missing,sample, setInside(v){inside=clamp(v||0,0,1)},get active(){return field!==null},dispose(){gone=true;field=null}};
}
export function softwareSky(root){
 const maps={},missing=[],ready=[];let disposed=false;
 const p=[],uv=[],ix=[],slices=56,rings=20;for(let j=0;j<=rings;j++)for(let i=0;i<=slices;i++){
   const u=i/slices,v=j/rings,a=(u-.5)*2*Math.PI,b=(v-.5)*Math.PI,cb=Math.cos(b);
   p.push(Math.cos(a)*cb,Math.sin(b),Math.sin(a)*cb);uv.push(u,v);
   if(i<slices&&j<rings){const m=j*(slices+1)+i;ix.push(m,m+slices+1,m+1,m+1,m+slices+1,m+slices+2)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthWrite:true,fog:false});mat.userData.cpuDisplayMapped=true;
 const mesh=new T.Mesh(geo,mat);mesh.name='D/CPU/360°・季節空と遠山';mesh.visible=false;root.add(mesh);
 const w=1024,h=512;
 for(const t of times){if(typeof document==='undefined'||typeof Image==='undefined')break;
   ready.push(new Promise(resolve=>{let img=new Image();img.onload=()=>{
      try{if(disposed)return;const c=document.createElement('canvas');c.width=w;c.height=h;
       const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);
       let tex=new T.DataTexture(ctx.getImageData(0,0,w,h).data,w,h,T.RGBAFormat);
       tex.name='D/CPU/空 '+t;tex.wrapS=T.RepeatWrapping;tex.flipY=true;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;maps[t]=tex;
      }catch{missing.push('sky-'+t+'.webp')}finally{img=null;resolve()}
    };img.onerror=()=>{missing.push('sky-'+t+'.webp');resolve()};img.src=new URL('./sky-'+t+'.webp',import.meta.url).href;
   }));
 }
 return {ready:Promise.all(ready),missing,geo,mat,mesh,get count(){return Object.keys(maps).length},update(camera,t){
   if(camera?.position){mesh.position.copy(camera.position);mesh.scale.setScalar(Math.min(515,Math.max(.1,(camera.far||500)*.90)));}
   mesh.visible=!!maps[t];if(mesh.visible&&mat.map!==maps[t]){mat.map=maps[t];mat.needsUpdate=true;}
 },dispose(){disposed=true;Object.values(maps).forEach(t=>t.dispose());mesh.removeFromParent();geo.dispose();mat.dispose()}};
}
