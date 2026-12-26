/** B • underframe and the equipment hung from it. Coordinates are longitudinal metres
 * relative to the coupling midpoint. The two sides are independent inventories, not mirror
 * copies: units.js holds the measured boxes, observations.js the older A4 pass they agree
 * with. An observational envelope, not a maintenance or electrical plan. */
import {pm,put,label,stock} from './shop.js';
import {drawScreenRim,addScreens,screenLayout} from './screens.js';
import {drawUnits,inventory} from './units.js';
export {inventory};

function chassis(g,car){
  const x0=-car.length/2+(car.no===6?1.325:.277), x1=car.length/2-(car.no===1?1.650:.277);
  const len=x1-x0,mid=(x1+x0)/2;
  // Deep edge beams, with a shallower central run above the steerable trucks.
  // Both cabs draw in below the waist, so the chassis edge does too.
  const runs=car.no===6?[[-8.05,x1,1.202],[x0,-8.05,1.150]]:car.no===1?[[x0,7.6,1.202],[7.6,x1,1.170]]:[[x0,x1,1.202]];
  for(const [a,b,w] of runs)g.box('sole',(a+b)/2,1.001,0,b-a,.047,2*w+.042,.008);
  for(const s of pm){
    for(const [a,b,w] of runs){
    g.box('iron',(a+b)/2,.956,s*w,b-a,.072,.044,.004);
    g.box('plate',(a+b)/2,.919,s*w,b-a,.021,.128,.003);
    }
    if(!g.mid)continue;
    g.box('sole',mid,.958,.305*s,len,.051,.095);
    g.rod('iron',[-5.515,.836,.058*s],[5.571,.836,.058*s],.025,7);
    g.rod('belt',[-5.515,.737,.054*s],[5.571,.737,.054*s],.017,6);
    if(g.near){
      for(let i=-7;i<=7;i++){
        const a=i*.726;
        g.box('edge',a,.967,s*.674,.053,.047,1.07);
        g.box('sole',a,.838,s*.101,.038,.235,.022);
        g.box('edge',a,.709,s*.056,.04,.029,.147);
      }
      // Do not add identical body-to-body loops at all eight axleboxes.
      // Photo-observed lead sides are modelled with moving end eyes in leads.js.
    }
  }
  if(g.mid){
    for(const b of car.bogies)g.box('iron',b,.963,0,.367,.079,2.15,.009);
    for(const a of [-5.453,5.453]){
      g.box('sole',a,.913,0,.094,.132,2.026,.006);
      g.rod('belt',[a,.822,-.972],[a,.822,.972],.033,7);
    }
  }
}
export function mountUnder({car,body}){
  const tray=l=>stock('chassis-'+(car.no===1?'Tc':car.no===6?'Mc':'M'),l,g=>chassis(g,car));
  const rack=(i,l)=>stock('floor-'+i+'-'+car.no,l,g=>{
    drawUnits(g,car.no,i);
    if(i)for(const [k,x,w] of inventory(car.no)[1])if(k==='cooler'||k==='fans')for(const a of screenLayout(k,x,w)){
      if(g.mid)drawScreenRim(g,a);else g.box('sole',a.x,a.y,a.z-.013,a.w,a.h,.019);
    }
  });
  const beam=put(body,label(car,'solebar'),tray(1));
  const sides=pm.map((s,i)=>put(body,label(car,'underframe','C',s>0?'R':'L'),rack(i,1)));
  const screens=car.powered?addScreens(body,label(car,'mesh-guards','C','R'),inventory(car.no)[1]):null;
  const last=[1,1];let detail=1;
  return {beam,sides,screens,update(lod,other=lod){
    if(screens)screens.visible=other<2;
    if(detail!==lod){beam.geometry=tray(lod);detail=lod;}
    for(let i=0;i<2;i++){
      const l=i===0?lod:other;
      if(l!==last[i]){sides[i].geometry=rack(i,l);last[i]=l;}
    }
  }};
}
