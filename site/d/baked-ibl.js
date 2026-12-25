/** WebGL lightweight path. No run-time fromScene capture or convolution.
 * Stored 2x-high opaque PNGs contain the prefiltered r183 cubeUV's RGB mantissas
 * and shared binary exponent. Encoded row 0 corresponds to GL row 0.
 * See qa/d/bake-pmrem.py and its measured linear-error log.
 */
import * as T from 'three';
const matVS='varying vec3 dRay;void main(){dRay=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=vec4(q.xy,q.w*.999999,q.w);}';
const matFS='varying vec3 dRay;uniform sampler2D tDome;void main(){vec3 n=normalize(dRay);vec2 uv=vec2(atan(n.z,n.x)*.159154943091895+.5,asin(clamp(n.y,-1.,1.))*.31830988618379+.5);vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=round(dx.x);dy.x-=round(dy.x);gl_FragColor=vec4(textureGrad(tDome,uv,dx,dy).rgb,1.);\n#include <colorspace_fragment>\n}';
export function fastIBL(){
 let disposed=false;const store=new Map(),readyMap=new Set(),missing=[];
 const sky=new T.ShaderMaterial({name:'D/軽量・焼込空',uniforms:{tDome:{value:null}},vertexShader:matVS,fragmentShader:matFS,side:T.BackSide,depthWrite:false,toneMapped:false,fog:false});
 const getImage=src=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('missing '+src));im.src=new URL(src,import.meta.url).href;});
 const half=new Uint16Array(256*256);for(let e=0;e<256;e++)for(let m=0;m<256;m++)half[e*256+m]=T.DataUtils.toHalfFloat(Math.min(65000,(m/255)*Math.pow(2,e-128)));
 function obtain(t){
  let it=store.get(t);if(it)return it;
  const n={dome:null,ibl:null,errors:[],t,ready:null};store.set(t,n);
  const a=getImage('./sky-'+t+'.webp').then(im=>{if(disposed)return;const tex=new T.Texture(im);tex.wrapS=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.name='D / 空 '+t;tex.needsUpdate=true;n.dome=tex;}).catch(()=>{n.errors.push('sky-'+t+'.webp');missing.push(n.errors.at(-1));});
  const b=getImage('./ibl-'+t+'.png').then(im=>{
   if(disposed)return;const w=im.width,h=im.height>>1;if(w!==336||h!==256)throw Error('unexpected r183 packing '+w+'×'+h);
   const c=document.createElement('canvas');c.width=w;c.height=2*h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const raw=ctx.getImageData(0,0,w,h*2).data;
   const data=new Uint16Array(w*h*4),ex=w*h*4;
   for(let i=0;i<data.length;i+=4){const e=raw[ex+i]*256;data[i]=half[e+raw[i]];data[i+1]=half[e+raw[i+1]];data[i+2]=half[e+raw[i+2]];data[i+3]=15360;}
   const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
   tex.name='D / 軽量・焼込放射輝度 '+t;tex.mapping=T.CubeUVReflectionMapping;tex.colorSpace=T.LinearSRGBColorSpace;
   tex.magFilter=tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;n.ibl=tex;
  }).catch(()=>{n.errors.push('ibl-'+t+'.png');missing.push(n.errors.at(-1));});
  n.ready=Promise.all([a,b]).then(()=>{readyMap.add(t);return n});return n;
 }
 return {obtain,sky,missing,readyMap,dispose(){disposed=true;for(const x of store.values()){x.ibl?.dispose();x.dome?.dispose();}store.clear();sky.dispose()}};
}
