/** Physical rollblind: separate extruded bezel, recessed print and cover glass.
 * Source artwork is the pre-interruption original procedural print, not a photo.
 * Each device retains its own current fractional frame. Cached adjacent print pairs
 * are uploaded only when the base frame changes; travel itself changes a UV offset.
 */
import * as T from 'three';
import {renderFrame,aspect,catalog} from './film.js';
import {canvas,texture} from './print.js';
import {roundSheet} from './nose-optics.js';
import {ringXY,lin,clamp,mk,sub,add,scale,unit} from './form.js';
const imageCache=new Map(), MAX_PAIRS=6;
function pair(kind,base,W,aged){
 const key=kind+base+'/'+W+(aged?'g':'');
 if(imageCache.has(key)){
  const im=imageCache.get(key);imageCache.delete(key);imageCache.set(key,im);return im;
 }
 const max=catalog(kind).length-1,H=Math.round(W/aspect(kind)),gap=Math.max(6,Math.round(H*.062)),im=canvas(W,H*2+gap),p=im.getContext('2d');
 p.fillStyle='#f5f1df';p.fillRect(0,0,im.width,im.height);
 p.drawImage(renderFrame(kind,base,W,aged),0,0);
 p.drawImage(renderFrame(kind,Math.min(max,base+1),W,aged),0,H+gap);
 // Very slight fall-off from the roller edges applies to the moving film, not the ink alone.
 const edges=p.createLinearGradient(0,0,W,0);edges.addColorStop(0,'rgba(31,32,24,.12)');edges.addColorStop(.05,'rgba(31,32,24,0)');edges.addColorStop(.95,'rgba(31,32,24,0)');edges.addColorStop(1,'rgba(31,32,24,.13)');
 p.fillStyle=edges;p.fillRect(0,0,W,im.height);
 imageCache.set(key,im);if(imageCache.size>MAX_PAIRS)imageCache.delete(imageCache.keys().next().value);
 return im;
}
export function appliance(kind,no){
 const max=catalog(kind).length-1,W=1024,H=Math.round(W/aspect(kind)),gap=Math.max(6,Math.round(H*.062)),pitch=H+gap,total=2*H+gap;
 const current=kind==='front'?5:8;let previous=current,last=NaN,lit=NaN;
 const tex=texture(pair(kind,current,W,no===6),kind+'-printed-roll-'+no);
 tex.repeat.set(1,H/total);tex.offset.set(0,1-H/total);
 const mat=mk('roll-film-'+kind+'-'+no,0xfaf9f1,.75,.015,
   {map:tex,emissiveMap:tex,emissive:0xfff3c9,emissiveIntensity:.22});
 mat.userData.outerShadow=false;
 // Aperture coordinates stay stationary as printed fabric travels on uvTransform.
 // A low-frequency, fixed lamp field transmits through both paper and ink; the
 // transmittance is deliberately bounded so bright digits do not turn into LEDs.
 mat.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRollWindow;').replace('#include <uv_vertex>','#include <uv_vertex>\nvRollWindow = uv;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRollWindow;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec2 panel=clamp(vRollWindow,0.,1.);
      float ang=panel.x*6.2831853;
      float across=0.76+0.20*sin(3.14159265*panel.y)+0.037*sin(ang-0.5);
      float rx=smoothstep(0.0,0.075,min(panel.x,1.0-panel.x));
      float ry=smoothstep(0.0,0.105,min(panel.y,1.0-panel.y));
      float field=across*mix(0.84,1.0,rx*ry);
      totalEmissiveRadiance*=field*vec3(1.0,0.995,0.955);
      diffuseColor.rgb*=mix(vec3(.97,.969,.954),vec3(1.),smoothstep(0.,.08,min(panel.y,1.-panel.y)));
    `);
 };
 mat.customProgramCacheKey=()=>'383-printed-sheet-1';
 function install(ctx,f,w,h,id,open,slim){
  const {form,m,detail}=ctx,r=slim?.026:.014;
  const loop=(width,height,rad,d)=>ringXY(0,0,width,height,rad,open?8:5).map(([x,y])=>f(x,y,d));
  // Behind the glazed fascia there is no black bezel: a light reveal runs back
  // from the opening to the print (A2 head-on, low sun).
  const [ow,oh]=open??[],DEPTH=open?.036:.023,LIFT=open?.008:0;
  const rings=open?[
    [ow+.012,oh+.012,.034,-.004],[ow+.012,oh+.012,.034,.0008,m.gasket],[ow-.002,oh-.002,.030,.0008,m.gasket],
    [w+.020,h+.020,.022,-DEPTH+.003,m.signReveal],[w,h,r,-DEPTH+.001,m.dark],[w,h,r,-DEPTH,m.dark]
  ]:slim?[
    // Kumoha front: a plain narrow black surround (A101, A6), no broad bezel.
    [w+.030,h+.030,r+.014,-.008],[w+.030,h+.030,r+.014,.0022,m.rubber],[w+.026,h+.026,r+.012,.0040,m.gasket],
    [w+.004,h+.004,r+.001,.0040,m.gasket],[w,h,r,.0010,m.black],[w,h,r,-.013,m.dark]
  ]:[
    [w+.054,h+.049,r+.017,-.008],[w+.054,h+.049,r+.017,.004,m.rubber],
    [w+.043,h+.039,r+.014,.009,m.gasket],[w+.024,h+.023,r+.009,.012,m.black],
    [w+.012,h+.012,r+.003,.009,m.rubber],[w+.004,h+.004,r,.002,m.gasket],
    [w,h,r,-.023,m.dark]
  ];
  const seat=(a,i)=>{const g=open&&i>2?LIFT:0;return g?ringXY(0,g,a[0],a[1],a[2],8).map(([x,y])=>f(x,y,a[3])):loop(...a)};
  let prev=seat(rings[0],0);
  for(let i=1;i<rings.length;i++){const a=rings[i],next=seat(a,i);form.link(a[4],prev,next);prev=next}
  const xy=ringXY(0,0,w,h,r,5),uv=xy.map(([x,y])=>[clamp(.5+x/w),clamp(.5+y/h)]);
  if(slim)roundSheet(form,mat,f,{w,h,corner:r},-.013,true,24);
  else form.fill(mat,xy.map(([x,y])=>f(x,y+LIFT,-DEPTH)),1,uv);
  if(slim)roundSheet(form,m.rollGlass,f,{w:w+.002,h:h+.002,corner:r},.0012,true,24);
  else if(open)form.fill(m.rollGlass,loop(ow-.003,oh-.003,.029,.0010));
  else form.fill(m.rollGlass,loop(w+.007,h+.007,r+.002,.0106));
  if(!open&&!slim)for(const s of [-1,1]){
   for(const t of [-1,1]){
    const p=s*(w*.5+.014),q=t*(h*.5+.010);
    detail.pipe(m.dark,[f(p,q,.008),f(p,q,.01)],.0026,6);
   }
  }
  const c=f(0,0,0),normal=unit(sub(f(0,0,.01),c));
  return{anchor:'body',target:c,position:add(c,scale(normal,1.18)),fov:25};
 }
 function update(st){
   const b=st.motion?.blinds?.[kind],p=kind==='front'?b:b?.[no-1];
   const pos=clamp(p?.position??current,1,max),level=p?.light??(st.rollLight===false?0:1);
   if(last!==pos){
    const base=Math.floor(pos);
    if(previous!==base){tex.image=pair(kind,base,W);tex.needsUpdate=true;previous=base;}
    // Texture.flipY=true: frame N is in the upper half. Increasing N sends its
    // printed letters through the TOP of the window and brings in the next from below.
    tex.offset.y=1-H/total-(pos-base)*pitch/total;last=pos;
   }
   let bkl=level*(st.time==='night'?1.33:st.time==='evening'?.73:st.time==='overcast'?.36:.24);
   if(bkl!==lit){mat.emissiveIntensity=bkl;lit=bkl;}
 }
 return {kind,no,install,update,material:mat,texture:tex};
}
