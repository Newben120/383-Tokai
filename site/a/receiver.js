/** Physical rollblind: separate extruded bezel, recessed print and cover glass.
 * Source artwork is the pre-interruption original procedural print, not a photo.
 * Each device retains its own current fractional frame. Cached adjacent print pairs
 * are uploaded only when the base frame changes; travel itself changes a UV offset.
 */
import * as T from 'three';
import {renderFrame,aspect,catalog} from './film.js';
import {canvas,texture} from './print.js';
import {roundSheet,noseFinishes} from './nose-optics.js';
import {ringXY,lin,mix,clamp,mk,sub,add,scale,unit,cross} from './form.js';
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
/** Side sign: an opening in the body sheet with a thin turned stainless lip, a rubber seat for the
 * pane just inside the skin, a black box and the flat film at the back of it (A102, 2025-02-11;
 * close-up of 2023-06-27). Only the lip stands proud, by a millimetre. The depth of the film is
 * read from the width of the shadowed upper edge in both photographs, about .02-.04 m. */
// The body side is straight lengthwise: only the upright edges are divided to follow its curve.
export function sunkRing(w,h,r,n=4){
 return ringXY(0,0,w,h,r,5).flatMap((p,i,l)=>{const q=l[(i+1)%l.length],k=(i+1)%6||Math.abs(q[0]-p[0])>Math.abs(q[1]-p[1])?1:n;return lin(0,1,k).slice(0,-1).map(t=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]);});
}
export function sunkLip(form,m,f,[ow,oh],R){
 const at=(q,d)=>sunkRing(ow-2*q,oh-1.5*q,R-q*.45).map(([x,y])=>f(x,y,d));
 // Bright cut edge, then the dark moulded frame that leans in to the pane.
 const steps=[[-.0020,0],[-.0014,.0009,m.brushed],[.0004,.0010,m.brushed],[.0011,-.0008,m.brushed],[.0016,-.0040,m.rubber],[.0030,-.0095,m.signFrame],[.0075,-.0160,m.signFrame],[.0125,-.0190,m.signFrame],[.0150,-.0196,m.signFrame],[.0156,-.0215,m.signBox]];
 let prev=at(...steps[0]);for(const [q,d,mat] of steps.slice(1)){const next=at(q,d);form.link(mat,prev,next,1,true);prev=next;}
 return prev;
}
/** uv maps 0..1 across the film to its picture. */
export function recess(ctx,film,f,w,h,{open,r,film:flat,uv=(u,v)=>[u,v]}){
 const {form,m}=ctx,inner=sunkLip(form,m,f,open,r),[W,H]=[open[0]-.0312,open[1]-.0234],R=r-.007,box=d=>sunkRing(W,H,R).map(([x,y])=>flat(x,y,d));
 // The film lies flat a little behind the pane; the mask between them is square to the film.
 form.link(m.signBox,inner,box(.0010),1,true);form.link(m.signBox,box(.0010),box(0),1,true);
 const xy=sunkRing(W,H,R);
 form.fill(film,box(0),1,xy.map(([x,y])=>uv(clamp(.5+x/w),clamp(.5+y/h))));
 roundSheet(form,m.rollGlass,f,{w:W+.0004,h:H+.0004,corner:R,rows:4,arc:5},-.0208,true,2);
 const c=flat(0,0,0),normal=unit(sub(flat(0,0,.01),c));
 return{anchor:'body',target:c,position:add(c,scale(normal,1.18)),fov:25};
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
 function install(ctx,f,w,h,id,open,slim,plate,sunk){
  if(sunk)return recess(ctx,mat,f,w,h,sunk);
  const {form,m,detail}=ctx,r=slim?.026:.014;
  // Behind the glazed fascia there is no black bezel: a light reveal runs back
  // from the opening to the print (A2 head-on, low sun).
  const [ow,oh]=open??[],DEPTH=open?.036:.023;
  // The Kuro's print hangs well back in its box, level with the opening: seen from five
  // directions it lies at x = 10.76 m (A5, A7, A8, A9 twice), some 0.16 m behind the glass box edge, 1 cm above its middle.
  const BACK=.125,RISE=.010,back=open?(x,y,d)=>{const p=f(x,y,d);return [p[0]-Math.sign(p[0])*BACK,p[1]+RISE,p[2]];}:f;
  const rings=open?[
    [ow+.008,oh+.008,.030,-.004],[ow+.008,oh+.008,.030,.0022,m.gasket],[ow-.002,oh-.002,.025,.0022,m.gasket],
    [w+.007,h+.007,.017,-DEPTH+.002,m.signReveal],[w,h,r,-DEPTH+.001,m.signReveal],[w,h,r,-DEPTH,m.signReveal]
  ]:[
    // Kumoha front: a plain narrow black surround (A101, A6), no broad bezel.
    [w+.030,h+.030,r+.014,-.008],[w+.030,h+.030,r+.014,.0022,m.rubber],[w+.026,h+.026,r+.012,.0040,m.gasket],
    [w+.004,h+.004,r+.001,.0040,m.gasket],[w,h,r,.0010,m.black],[w,h,r,-.013,m.dark]
  ];
  // Every ring of the box carries the same stations, so that they can be linked.
  const stations=([W,H,R])=>ringXY(0,0,W,H,R,8).flatMap((p,i,l)=>{const q=l[(i+1)%l.length],n=(i+1)%9?1:18;return lin(0,1,n).slice(0,-1).map(t=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]);});
  const seat=(a,i)=>open?stations(a).map(([x,y])=>(i>2?back:plate)(x,y,a[3])):stations(a).map(([x,y])=>f(x,y,a[3]));
  // The fascia is cut square; close its corners round the rolled opening, on its own curve.
  if(open){
   const fascia=noseFinishes(ctx).fascia,hw=ow/2,hh=oh/2,R=.026,h=1e-3;
   for(const [sx,sy,q] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
    const X=sx*hw,Y=sy*hh,n=unit(cross(sub(plate(X+h,Y),plate(X-h,Y)),sub(plate(X,Y+h),plate(X,Y-h))));
    form.grid(fascia,lin(0,1,8),[0,1],(t,k)=>{const a=(q+t)*Math.PI/2;return plate(mix(X,sx*(hw-R)+R*Math.cos(a),k),mix(Y,sy*(hh-R)+R*Math.sin(a),k));},1,null,()=>n);
   }
  }
  let prev=seat(rings[0],0);
  for(let i=1;i<rings.length;i++){const a=rings[i],next=seat(a,i);form.link(a[4],prev,next,1,!!open&&a[4]===m.signReveal);prev=next}
  const xy=ringXY(0,0,w,h,r,5),uv=xy.map(([x,y])=>[clamp(.5+x/w),clamp(.5+y/h)]);
  if(slim)roundSheet(form,mat,f,{w,h,corner:r},-.013,true,24);
  else form.fill(mat,xy.map(([x,y])=>back(x,y,-DEPTH)),1,uv);
  if(slim)roundSheet(form,m.rollGlass,f,{w:w+.002,h:h+.002,corner:r},.0012,true,24);
  else roundSheet(form,m.rollGlass,plate,{w:ow-.003,h:oh-.003,corner:.025},.0010,true,24);
  // Square to the sign; into the Kuro's deep box, along the line from the print through the opening.
  const c=open?back(0,0,-DEPTH):f(0,0,0),normal=unit(sub(open?plate(0,0,0):f(0,0,.01),c));
  return{anchor:'body',target:c,position:add(c,scale(normal,1.18)),fov:25};
 }
 function update(st){
   const b=st.motion?.blinds?.[kind],p=kind==='front'?b:b?.[no-1];
   const pos=clamp(p?.position??current,1,max),level=p?.light??(st.rollLight===false?0:1);
   if(last!==pos){
    const base=Math.floor(pos);
    if(previous!==base){tex.image=pair(kind,base,W,no===6);tex.needsUpdate=true;previous=base;}
    // Texture.flipY=true: frame N is in the upper half. Increasing N sends its
    // printed letters through the TOP of the window and brings in the next from below.
    tex.offset.y=1-H/total-(pos-base)*pitch/total;last=pos;
   }
   let bkl=level*(st.time==='night'?1.33:st.time==='evening'?.73:st.time==='overcast'?.36:.24);
   if(bkl!==lit){mat.emissiveIntensity=bkl;lit=bkl;}
 }
 return {kind,no,install,update,material:mat,texture:tex};
}
