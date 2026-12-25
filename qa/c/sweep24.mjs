/** Sweep the DISPLAY rig in 128 intervals. Measured here are bounds of the model, not the vehicle.
 * Skip the static nonphysical AO footprint, include actual mesh vertices, table, arms, and foot board.
 * Front/rear staggering can affect the clear aisle, which is a different metric from the wall bound.
 */
import * as T from 'three';
import {build} from '../../site/c/index.js';
import {FORMATION} from '../../site/spec.js';
import {writeFileSync} from 'node:fs';
const output={time:new Date().toISOString(),method:'actual detailed template vertices, actual instance transforms; rotated green pair rows, ordinary pair rows, accessible single. Stagger rows 1–2. Unfolded poses only when reversal finishes. Clearances refer to virtual walls/aisle plane, not measured A4.',wallHalf:1.325,wallStartAbove:.085,cars:[]};
const m=new T.Matrix4(),cam=new T.PerspectiveCamera();
for(const car of FORMATION.slice(0,2)){
 const st={quality:'standard',forceDetail:true,seatAdaptive:false,lodByCar:[0,0,0,0,0,0],motion:{cabin:1,saloon:1,wc:0}},body=new T.Group(),f=build({car,body,state:st,camera:cam,materials:{}});
 const sm=f.seats.levels[0].node.children.filter(o=>o.isInstancedMesh&&!o.name.endsWith('.ao'));
 const report={car:car.no,models:sm.length,cases:[],minWall:9,minAisleHalf:9};
 function test(r,k,t,B){
  Object.assign(st.motion,{rotate:r,recline:k,table:t,footrest:B});f.update(st);
  let wall=-1,aisle=8,wallPart='',aislePart='',minFloor=9,chair1={},absY=[],limits={};
  for(const o of sm){
   const g=o.geometry,p=g.attributes.position;
   for(let j=0;j<Math.min(o.count,o.name.includes('inarm')?8:4);j++){
    o.getMatrixAt(j,m);const a=m.elements;let zl=9,zh=-9;
    // Only side vertices that can actually reach a wall need to be tested; do not compare AO or rectangles.
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
     const zz=a[2]*x+a[6]*y+a[10]*z+a[14],yy=a[1]*x+a[5]*y+a[9]*z+a[13],az=Math.abs(zz);
     if(yy>.085&&az>wall){wall=az;wallPart=o.name;}
     if(yy>.1&&yy<1.25&&az<aisle){aisle=az;aislePart=o.name;}
     minFloor=Math.min(minFloor,yy);
     zl=Math.min(zz,zl);zh=Math.max(zz,zh);
    }
    limits[j]??=[Infinity,-Infinity];limits[j][0]=Math.min(limits[j][0],zl);limits[j][1]=Math.max(limits[j][1],zh)
   }
  }
  const x={r,k,t,B,wallGap:+(1.325-wall).toFixed(6),aisleHalf:+aisle.toFixed(6),minFloor:+minFloor.toFixed(6),wallPart,aislePart};
  report.cases.push(x);if(x.wallGap<report.minWall){report.minWall=x.wallGap;report.worstWall=x};if(x.aisleHalf<report.minAisleHalf){report.minAisleHalf=x.aisleHalf;report.worstAisle=x;}
 }
 for(let j=0;j<=128;j++)test(j/128,0,0,(j%4)/3);
 for(const r of [0,1])for(const t of [0,.5,1])for(const k of [0,.5,1])test(r,k,t,1);
 output.cars.push(report);console.log({car:car.no,worstWall:report.worstWall,worstAisle:report.worstAisle},'samples',report.cases.length)
}
writeFileSync(new URL('./sweep24-results.json',import.meta.url),JSON.stringify(output,null,2));

if(output.cars.some(c=>c.minWall<.001||c.minAisleHalf<.19))throw Error('Seat sweep violation; see sweep24-results.json');
