import {Batch,group} from './mesh.js';
import {positions,presets,walkVolume} from './layout.js';
import {palette} from './finish.js';
import {buildSeats} from './seats.js';
import {salon} from './salon.js';
import {deck} from './deck.js';
import {bathroom} from './wc.js';
import {cockpit} from './cab.js';
import {station} from '../a/stations.js';
export function build({car,body,materials,state,camera}) {
 const s=positions(car),mat=palette(materials||body),inside=group(body,car.id+'-interior',0,car.floor,0),near=group(inside,'near');
 const slides=[],b=new Batch(mat),hi=new Batch(mat),ctx={car,inside,near,mat,s,slides,b,hi,camera,wallFits:[]};
 b.station=hi.station=x=>station(car.no,x);
 salon(ctx);deck(ctx);bathroom(ctx);cockpit(ctx);
 b.finish(inside,'shell');hi.finish(near,'outfit');
 const seats=buildSeats(ctx),views=presets(s);
 let motion=state?.motion||{},prev='';
 const walk=walkVolume(s,()=>motion);
 function update(next){
  motion=next.motion||{};
  const lod=next.lodByCar?.[car.no-1]??0;
  near.visible=lod===0;
  if(car.no===1||near.visible){
   const intensity=motion.cabin??1;
   mat.tube.emissiveIntensity=1.11*intensity;
   mat.warm.emissiveIntensity=1.29*intensity;
   mat.sign.set(next.dest??0);
  }
  if(near.visible){
   const key=(motion.saloon??1)+';'+(motion.wc??0)+';'+(motion.speed??0)+';'+(motion.table??0)+';'+(motion.footrest??0);
   if(key!==prev){for(const fn of slides)fn(motion);prev=key}
  }
  seats.update(motion,lod,next);
 }
 update(state||{});
 return {update,views,walk,seats,interior:inside,slides,s};
}

