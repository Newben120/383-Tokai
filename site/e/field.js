/**
 * Audio field for the six-car stationary stand. Reuse A's actual door
 * patches, the B machinery anchors and the C bulkhead positions.
 * Agent E. Soft inverse-distance and power-weighted panning of each family.
 */
import {layout} from '../a/layout.js';
import {enclosureAt} from './acoustics.js';
import {DEST_X,PORT_SIDE,PORT_FRONT} from '../a/register.js';
import {emitter} from './traction.js';
const ends=[null,[-6.51,null,-8.74],[-8.875,7.03],[-8.05,8.9,-8.87],
  [-9,8.91],[-6.938,8.915,-8.91],[-6.895,8.92]];
// Fallbacks for the isolated rig. The integrated exhibit uses the actual
// receiving window centres returned by A's module, never a duplicate lookup.
// Isolated test rigs have no A.views. Their approximate casings still use
// A's single (bilaterally observed) vehicle-specific longitudinal register.
const origin=()=>({pan:0,gain:0,distance:10000,weight:0,n:0});
export function createField(cars,camera){
  const eye=new Float64Array(3),right=new Float64Array(3);
  const groups={rolling:origin(),traction:origin(),controller:origin(),fan:origin(),panto:origin(),compressor:origin(),
    horn:origin(),door:origin(),seat:origin(),saloon:origin(),wc:origin(),reel:origin()};
  const horns={1:origin(),6:origin()};
  let currentHorn=null;
  const enclosure={mix:0,atDoor:0,car:0,auto:false},probe={};
  const all=[...Object.values(groups),horns[1],horns[6]], hit=origin();
  const running=cars.map(entry=>({entry,car:entry.car,root:entry.root,body:entry.body,plan:layout(entry.car.no),
    truck:entry.car.bogies.map(x=>({x,pan:0,gain:0,distance:0}))}));
  function at(node,x,y,z,ref,out){
    const a=node.matrixWorld.elements;
    return emitter(out,eye,right,a[0]*x+a[4]*y+a[8]*z+a[12],a[1]*x+a[5]*y+a[9]*z+a[13],
      a[2]*x+a[6]*y+a[10]*z+a[14],ref);
  }
  function mix(g,p){
    const w=p.gain*p.gain;
    g.weight+=w;g.pan+=w*p.pan;g.gain=Math.max(p.gain,g.gain);
    g.distance=Math.min(g.distance,p.distance);g.n++;
  }
  function put(g,node,x,y,z,ref){mix(g,at(node,x,y,z,ref,hit));}
  function fan(node,x,y,z,ref,weight){
    if(weight<=0)return;
    const p=at(node,x,y,z,ref,hit);if(weight<1)p.gain*=Math.sqrt(weight);mix(groups.fan,p);
  }
  function reel(node,rig,id,r,x,y,z){
    const pt=rig.a?.views?.[id]?.target;
    if(pt&&pt.length===3){x=pt[0];y=pt[1];z=pt[2];}
    const p=at(node,x,y,z,4,hit),g=groups.reel,w=p.gain*p.gain;
    mix(g,p);
    g.frac+=w*Math.abs(r.speed)/r.fullSpeed;
    g.velocity+=w*r.speed;
    g.flutter+=w*Math.sin(13.7*r.distance);
  }
  function sync(state,m=state.motion){
    camera.updateWorldMatrix(true,false);
    const c=camera.matrixWorld.elements;
    eye[0]=c[12];eye[1]=c[13];eye[2]=c[14];
    right[0]=c[0];right[1]=c[1];right[2]=c[2];
    for(const g of all){g.gain=g.pan=g.weight=g.n=0;g.distance=10000;}
    groups.reel.frac=groups.reel.velocity=groups.reel.flutter=0;
    const cab=state.solo?state.selected:state.reverse?6:1;currentHorn=null;
    enclosure.auto=state.view==='free'||state.view==='walk';
    enclosure.mix=enclosure.auto?0:+!!state.inside;
    enclosure.car=enclosure.auto?0:(state.selected??0);
    enclosure.atDoor=state.view==='deck'?1:0;
    if(enclosure.auto){
      for(const u of running){
        if(state.solo&&u.car.no!==state.selected)continue;
        u.body.updateWorldMatrix(true,false);
        enclosureAt(eye,u.body,u.car,u.plan,!state.solo,probe);
        if(probe.mix>enclosure.mix){
          enclosure.mix=probe.mix;enclosure.car=u.car.no;enclosure.atDoor=probe.atDoor;
        }
      }
      // The restricted cabin walk is inside by construction; keep its
      // inter-car passage enclosed even if a coarse soft volume briefly ends.
      if(state.view==='walk'&&state.inside)enclosure.mix=1;
    }
    for(const {entry,car,root,body,plan,truck} of running){
      const no=car.no;
      if(state.solo&&no!==state.selected){for(const b of truck)b.gain=0;continue;}
      if(!enclosure.auto)body.updateWorldMatrix(true,false);
      for(const b of truck){
        at(root,b.x,.405,0,7,b);mix(groups.rolling,b);
        if(car.powered)mix(groups.traction,b);
      }
      if(car.powered){
        put(groups.panto,body,7.41,3.735,0,8);
        // B and E matched the under-number cabinet on photographed MoHa383-4
        // to three front panels on the -Z flank of the restored motors.
        // This weak cabinet component is not the main motor's magnetic sound.
        put(groups.controller,body,0,.60,-1.0,4.4);
      }
      if(no===1||no===5)put(groups.compressor,body,no===1 ? .317:2.962,.57,.87,7);
      if(no===1||no===6){
        const h=at(body,(no===1?1:-1)*(car.length*.5-.62),1.01,0,19,hit);
        mix(horns[no],h);
        if(no===cab){mix(groups.horn,h);currentHorn=horns[no];}
      }
      // Inside: distributed outlets. Outside: a broad source at B's
      // roof package. Underfloor compressor/fan identities are uncertain;
      // we do not identify a cabinet from its shape or duplicate that sound.
      const inside=enclosure.auto?(enclosure.car===no?enclosure.mix:0):enclosure.mix;
      if(inside>0){fan(body,4.8,3.14,0,6.4,inside);fan(body,-4.8,3.14,0,6.4,inside);}
      if(inside<1){const ax=entry.b?.roof?.shell?.position?.x??0;fan(body,ax,3.49,0,8,1-inside);}
      for(const d of plan.doors){
        put(groups.door,body,d.x,2.07,1.414,7);put(groups.door,body,d.x,2.07,-1.414,7);
      }
      const [aft,fore,wc]=ends[no];
      put(groups.saloon,body,aft,2.04,0,6);if(fore!==null)put(groups.saloon,body,fore,2.04,0,6);
      if(wc)put(groups.wc,body,wc,2.04,no===1 ? .456:.405,6);
      put(groups.seat,body,0,1.96,0,7);put(groups.seat,body,-5.75,1.96,0,7);put(groups.seat,body,5.75,1.96,0,7);
      const front=m?.blinds?.front,side=m?.blinds?.side[no-1];
      if(front?.moving&&(no===1||no===6))reel(body,entry,'frontRoll',front,no===1?10.89:-10.47,PORT_FRONT[no].q,PORT_FRONT[no].u);
      if(side?.moving){
        reel(body,entry,'sideRoll',side,DEST_X[no],PORT_SIDE.y,1.407);
        reel(body,entry,'sideRollR',side,DEST_X[no],PORT_SIDE.y,-1.407);
      }
    }
    for(const g of all){
      if(g.weight>0)g.pan/=g.weight;
      if(g.n)g.gain=Math.pow(g.gain,.63);
    }
    const g=groups.reel;
    if(g.weight>0){g.frac/=g.weight;g.velocity/=g.weight;g.flutter/=g.weight;}
    return groups;
  }
  return {sync,groups,running,enclosure,getHorn:()=>currentHorn};
}

