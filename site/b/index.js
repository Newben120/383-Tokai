/** B • 383 A4 running equipment. No new dependencies, long-lived geometry
 * shared by module and LOD. E updates rigid-body and actuator state first. */
import {mountTruck} from './bogie.js';
import {mountRoof} from './roof.js';
import {mountUnder} from './under.js';
import {mountLink} from './gangway.js';
import {mountEnds} from './car-end.js';
import {pantograph} from './collector.js';
import {V} from './shop.js';

export function build(ctx){
  const {car,body,camera}=ctx,idx=car.no-1;
  const trucks=[mountTruck(ctx,0),mountTruck(ctx,1)],under=mountUnder(ctx);
  const roof=mountRoof(ctx),pan=pantograph(ctx),link=mountLink(ctx),ends=mountEnds(ctx);
  const at=V(0,0,0),levels=[1,1,1,1,1,1,1,1,1];
  const x=car.bogies[0];
  const views={
    bogie:{anchor:'root',position:[x+.95,.694,-4.86],target:[x+.045,.509,-.81],fov:33},
    underR:{anchor:'root',position:[4.5,.75,5.9],target:[1.63,.56,.78],fov:36},
    under:{anchor:'root',position:[4.04,.354,-3.085],target:[1.192,.571,-.704],fov:35},
    ...(pan?{panto:{anchor:'body',position:[9.721,4.923,-3.63],target:[7.488,4.147,0],fov:33}}:{})
  };
  function update(state){
    const m=state.motion,p=m?.cars?.[idx];
    const master=state.lodByCar?.[idx]??1;
    let q=1;
    if(camera){
      at.copy(camera.position);body.worldToLocal(at);
      q=(state.quality==='ultra'?1.5:state.quality==='low'?.725:state.quality==='high'?1.22:1)*
        Math.min(4,.34/Math.max(.04,Math.tan(camera.fov*Math.PI/360)));
    }
    function level(i,x,y,z,bias=1,hx=0){
      if(master===2||!camera||state.exportAll||state.forceDetail)return master;
      const d=Math.hypot(Math.max(0,Math.abs(at.x-x)-hx),at.y-y,at.z-z)/(q*bias);
      const n=levels[i]===0?10.2:8.2, f=levels[i]<=1?31:27;
      const coarseInside=state.inside&&!state.exportAll&&i<6;
      return levels[i]=d>f?2:!coarseInside&&master===0&&d<n?0:1;
    }
    const selected=state.selected===car.no;
    // The chosen car keeps its springs, dampers and hoses in the broadside views.
    const near=selected&&!state.inside&&!state.exportAll&&master<2?1:2;
    for(let i=0;i<2;i++)trucks[i].update(m,p,selected&&state.view==='bogie'&&!i?0:Math.min(near,level(i,car.bogies[i],.515,0,1.12,1.2)));
    under.update(level(2,0,.58,-1,1,5.4),level(3,0,.58,1,1,5.4));
    const rl=selected&&state.view==='roof'?0:level(4,0,3.54,0,1,2.44);
    const pl=selected&&(state.view==='panto'||state.view==='roof')?0:level(5,7.6,4.11,0,1.39,1.63);
    roof.update(rl,car.no===6?Math.min(pl,level(7,-8.2,3.61,0)):pl);
    pan?.update(m,p,pl);
    const joint=level(6,-car.length*.5,1.93,0,1.04);
    link.update(state,master,joint);
    ends.update(Math.min(joint,level(8,car.length*.5,1.93,0,1.04)));
  }
  update(ctx.state||{});
  return {views,update,trucks,under,roof,pan,link,ends};
}
