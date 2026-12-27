import {Batch,group} from './mesh.js';
import {positions,presets,walkVolume} from './layout.js';
import {palette} from './finish.js';
import {buildSeats} from './seats.js';
import {salon} from './salon.js';
import {deck} from './deck.js';
import {bathroom} from './wc.js';
import {passage} from './passage.js';
import {cockpit} from './cab.js';
import {station} from '../a/stations.js';
import {SHAPE,sideAt,CAP0} from '../a/kuro-section.js';
import {cabNarrow,CAB6_TAPER} from '../a/profile.js';
import {smooth} from '../a/form.js';
/** The side of the body draws in below the seats. The rooms are laid out between upright walls 1.325 m from the
 * centre line; what stands against them is moved in with the skin, 18 mm clear of it. Both cabs follow their own skin, which
 * only sets a limit here. */
export const hemline=s=>{const fl=s.car.floor,cut=s.cab?.partition??null,shift=y=>Math.max(0,1.327-(SHAPE(Math.max(y,-.03)+fl)-.018));
 const skin=s.no===1?(x,y)=>x>CAP0?sideAt(x,y):SHAPE(y):(x,y)=>SHAPE(y)-(x<-CAB6_TAPER[0]?cabNarrow(x,y):0);
 return (x,y,z)=>y>.30||Math.abs(z)<1.2?z:s.no===1&&x>cut+.06||s.no===6&&x<cut-.06?Math.sign(z)*Math.min(Math.abs(z),skin(x,Math.max(y,-.03)+fl)-.012):z-Math.sign(z)*shift(y)*smooth(1.20,1.29,Math.abs(z));};
export function build({car,body,materials,state,camera,cars}) {
 const s=positions(car),mat=palette(materials||body),inside=group(body,car.id+'-interior',0,car.floor,0),near=group(inside,'near');
 let quality=state?.quality,scene='';const slides=[],b=new Batch(mat),hi=new Batch(mat),ctx={cars,body,car,inside,near,mat,s,slides,b,hi,camera,wallFits:[],light:()=>quality==='low',room:()=>scene};
 b.station=hi.station=x=>station(car.no,x);b.hem=hi.hem=hemline(s);
 salon(ctx);deck(ctx);bathroom(ctx);cockpit(ctx);
 b.finish(inside,'shell');hi.finish(near,'outfit');
 const link=passage(ctx),seats=buildSeats(ctx),views=presets(s);
 let motion=state?.motion||{},prev='';
 const walk=walkVolume(s,()=>motion);
 function update(next){
  motion=next.motion||{};quality=next.quality;scene=[next.time,motion.cabin,motion.wc,motion.saloon].join();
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
  seats.update(motion,lod,next);link(next);
 }
 update(state||{});
 return {update,views,walk,seats,interior:inside,slides,s};
}

