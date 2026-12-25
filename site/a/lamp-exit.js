/** Luminous exit pupil on the actual glass manifold (not a screen-facing flare).
 * View term approximates a horizontal beam; original prism field, not a photo.
 * In the unlit state the rendered glass, ridges and reflector remain unchanged.
 */
import * as T from 'three';
let image;
function lensMap(){
 if(image)return image;
 const n=128,a=document.createElement('canvas');a.width=a.height=n;const c=a.getContext('2d'),im=c.createImageData(n,n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=2*(i+.5)/n-1,y=2*(j+.5)/n-1,r=Math.hypot(x,y);
  const grooves=(1+Math.cos(x*28))/2,twist=(1+Math.cos(13*y+2*Math.sin(x*5)))/2;
  const w=Math.max(0,1-r),k=Math.min(1,Math.max(0,1.12-r*1.05));
  const alpha=Math.min(1,3.5*w)**.55*(.78+.16*grooves+.06*twist),p=(j*n+i)*4;
  im.data[p]=255;im.data[p+1]=205+47*k;im.data[p+2]=142+90*k;im.data[p+3]=255*alpha;
 }
 c.putImageData(im,0,0);image=new T.CanvasTexture(a);image.colorSpace=T.SRGBColorSpace;image.name='A/beam-exit-prisms';return image;
}
export function lampExit(id,dir){
 const m=new T.MeshBasicMaterial({name:'A/'+id,map:lensMap(),color:0xffffff,side:T.FrontSide,transparent:true,depthWrite:false,opacity:0,toneMapped:false});
 m.userData.outerShadow=false;m.userData.exitPupil=true;
 m.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float aBeam;')
   .replace('#include <logdepthbuf_vertex>',`#include <logdepthbuf_vertex>
   aBeam=max(0.,dot(normalize(normalMatrix*vec3(${dir}.,0.,0.)),normalize(-mvPosition.xyz)));`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float aBeam;')
   .replace('#include <alphamap_fragment>','#include <alphamap_fragment>\ndiffuseColor.a*=.23+.77*pow(aBeam,2.3);');
 };
 m.customProgramCacheKey=()=>'383-head-exit-'+dir;
 return m;
}
