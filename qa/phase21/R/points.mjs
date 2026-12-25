/** Expand the hand-read photo points into car-local 3-D positions.
 * node --import ./hook.mjs points.mjs > points3d.json */
import {readFileSync} from 'node:fs';
import {chart} from '../../../site/a/head-loft.js';
import {SHAPE} from '../../../site/a/profile.js';
const d=JSON.parse(readFileSync(new URL('./photos.json',import.meta.url)));
for(const p of Object.values(d)){
 const f=chart(p.no);
 for(const q of p.points){
  if(q.uq)q.xyz=f(...q.uq);
  else if(q.xy)q.xyz=[q.xy[0],q.xy[1],p.side*(SHAPE(q.xy[1])+(q.out||0))];
  q.px=[p.crop[0]+q.z[0]/p.crop[2],p.crop[1]+q.z[1]/p.crop[2]];
 }
}
process.stdout.write(JSON.stringify(d,null,1));
