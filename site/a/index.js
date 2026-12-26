/** 383 A4 exterior • 2026‑12‑24 recovery. Agent A.
 * Dependency injection shares D's render materials and E's continuous actuator state.
 * Original inventoried shell, window stations, head loft and lettering retained.
 */
import * as T from 'three';
import {Form,node,label,mk,frame,unit,sub,scale,add} from './form.js';
import {shell} from './shell.js';
import {faces} from './heads.js';
import {markings} from './lettering.js';
import {doorLaminate} from './door-laminate.js';
import {S} from './profile.js';
import {appliance} from './receiver.js';
import {DEST_X,PORT_SIDE,PORT_FRONT,frontPlate} from './register.js';
import {metricFace} from './nose-optics.js';
import {station} from './stations.js';
import {apronFinish,laminated,calmSky} from '../d/nose-materials.js';
const cache=new WeakMap();
function finishes(materials,car){
 if(!cache.has(materials)){
  const x={...materials};
  // Coloured stripes on stainless steel: the black glazing joints are deliberately
  // darker than the weathered warm-grey printed window band.
  for(const [k,c,r,v] of [
   ['sealPale',0x8f918e,.62,.04],['hair',0x8a8883,.37,.61],['rib',0xb3b5b4,.36,.62],['inner',0xc6b79e,.62,.05],
   ['fasciaJoint',0x4b4e50,.42,.18],['well',0x0d0e0f,.92,0],['louvreWell',0x0d0e0f,.92,0],
   ['bowl',0xd5d2bf,.20,.84],['redBowl',0x602729,.35,.57],['ember',0x36191b,.29,.41],
   ['doorReveal',0xc5c6c0,.34,.45],['grab',0xb9bcbd,.30,.72],['pocketWarm',0x24221f,.62,.06],['roofGroove',0x6b6861,.62,.35],['pocketWhite',0x7d8181,.60,.04],['pocketOrange',0x7a2d10,.58,.04],['signReveal',0xc3c4c2,.55,.06],['hatchJoint',0x3a3d3f,.62,.05],['paneTrim',0x6f7578,.34,.55],['blade',0x6e675d,.66,.04],['endcoat',0x6a6053,.80,.08],['paneEdge',0xa7a99f,.42,.35],['lampSmoke',0x141617,.16,.10],['lampClear',0x9da09a,.14,.25],['prism',0xb7b0a3,.25,.56],['redPrism',0x68222a,.28,.32],['signBox',0x101215,.70,.03],['signFrame',0x2b2d31,.38,.05],['cabDoor',0x646b70,.66,.04],['cabFrame',0x474c50,.55,.10],['cabTrim',0x232628,.62,.03],['roomBlind',0xa89b6e,.90,.0]
  ])x[k]=mk(k,c,r,v);
  // The CPU picture has one sample per pixel: dark slits a pixel apart would gather into a black band there.
  if(/CPU/.test(materials.steel.name))x.louvreWell.color.set(0x4b453d);
  calmSky(x.blade,.25); // brown in the photographs, in sun and in shade alike
  // Room side of the crew doors: lit by the cab, not by the open sky.
  for(const k of ['cabDoor','cabFrame','cabTrim','doorReveal'])x[k].userData.cabin=true;
  x.apron=apronFinish(materials.dark,'apron-soiled',0xa4a5a2,true);x.apronEdge=apronFinish(materials.dark,'apron-lip',0x8b8a84,false);x.apronGate=apronFinish(materials.dark,'apron-gangway',0xa9acad,true,true);
  x.entryInner=doorLaminate();x.entryInner.userData.cabin=true;
  // The crew-door pane reads almost black from outside on every car photographed.
  // Doorway panes: near black on all six cars photographed, the vestibule just visible against the sun.
  x.doorGlass=laminated(materials.glass,'door-pane',.18,.046,.005,.94);
  x.crewGlass=laminated(materials.glass,'crew-door-pane',.20,.052,.008,.80);
  cache.set(materials,x);
 }
 const m={...cache.get(materials)};
 return m;
}
export function build({car,body,materials,state}){
 const outer=node(body,label(car,'exterior')),small=node(outer,label(car,'hardware')),form=new Form(outer,'A/shell'),detail=new Form(small,'A/fittings');
 const m=finishes(materials,car);form.station=detail.station=x=>station(car.no,x);
 const marks=markings(m),leaves=[],fine=[],far=[],ctx={car,body:outer,m,form,detail,marks,leaves,fine,far};
 shell(ctx);
 const face=car.no===1||car.no===6?faces(ctx):null;
 const views={},reels=[],sideReel=appliance('side',car.no);
 for(const side of [-1,1]){
  let x=DEST_X[car.no],y=PORT_SIDE.y;const p=S(side);
  // Metres on the body sheet itself: the lip and the glass follow its curve.
  const v=unit(sub(p(x,y+.001),p(x,y-.001))),place=(a,b,d=0)=>p(x+side*a,y+b,d);
  const vname=side>0?'sideRoll':'sideRollR';
  views[vname]=sideReel.install(ctx,place,PORT_SIDE.w,PORT_SIDE.h,vname,null,false,null,{open:PORT_SIDE.open,r:PORT_SIDE.r,film:frame(p(x,y,-.0275),[side,0,0],v)});
 }
 reels.push(sideReel);
 if(face){
  const {u,q,w,h,open,slim,s,y}=PORT_FRONT[car.no];
  // The Kuro's sign is a flat box in its fascia; the Kumoha's follows the nose.
  let place;
  if(slim)place=metricFace(face,s,y);
  else{
   const center=face(u,q,open?.0012:.004),right=unit(sub(face(u+.001,q),face(u-.001,q)));
   place=frame(center,right,unit(sub(face(u,q+.001),face(u,q-.001))));
  }
  const frontReel=appliance('front',car.no);
  views.frontRoll=frontReel.install(ctx,place,w,h,'frontRoll',open,slim,open&&frontPlate(face,car.no));
  for(const p of [views.frontRoll.position,views.frontRoll.target])p[0]=station(car.no,p[0]);
  reels.push(frontReel);
 }
 form.flush();detail.flush();
 function update(st){
   const motion=st.motion??{},n=car.no;
   for(const {leaf,w,slide} of leaves)leaf.position.x=slide*(w+.008)*(motion.door??Number(!!st.door));
   for(const step of ctx.noseUpdates||[])step(st);
   for(const b of reels)b.update(st);
   small.visible=!!st.forceDetail||!!st.exportAll||(st.lodByCar?.[n-1]??0)===0;
   for(const o of fine)o.visible=small.visible;
   const near=!!st.forceDetail||!!st.exportAll||(st.lodByCar?.[n-1]??0)<2;for(const o of far)o.visible=near;
   marks.update(st);
 }
 update(state||{});
 return {views,update,reels,leaves,outer};
}
