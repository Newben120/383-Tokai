// Inside of the flexible passages between the cars: pleated grey cloth, floor plates covered with the sheet of the vestibules (383_65, sev 16).
// Drawn against the end of the upper car (x = 0 there, heights above the rail) and stretched to the next one with the outer bellows.
import * as T from 'three';
import {Batch,group} from './mesh.js';
import {deform} from '../b/gangway.js';
const GAP=.5,FLOOR=1.120,CLOTH=0x8f9196;
function lining(mat,h,len){
 const b=new Batch(mat),N=len>.3?16:8,W=h-.016,H=3.082,r=.115,X=t=>-t*len;
 // Cloth from floor to floor over the crown, folded across the way of walking.
 const line=[[W,FLOOR],[W,1.50],[W,2.10],[W,2.60],[W,H-r],...Array.from({length:4},(_,i)=>{const a=(i+1)/5*Math.PI/2;return [W-r+r*Math.cos(a),H-r+r*Math.sin(a)]}),[W-r,H],[W*.4,H]],arch=[...line,...line.slice().reverse().map(([z,y])=>[-z,y])],n=arch.length;
 const rows=Array.from({length:N*2+1},(_,j)=>{const t=j/(2*N),f=j%2?.024:0,edge=t<.04||t>.96&&len>.3;return arch.map(([z,y],i)=>{const k=edge?0:f,q=Math.max(0,Math.min(1,(y-(H-r))/r));return [X(t),y-k*q,z-Math.sign(z)*k*(1-q*.6)*(i===0||i===n-1?.5:1),j%2?1.06:.70]});});
 b.skin('velour',CLOTH,rows,{closed:false,uv:2,flip:true});
 // Rubber frame against each car end.
 for(const x of len>.3?[-.012,-len+.012]:[-.012])b.pipe('base',0x3b3d3e,arch.map(([z,y])=>[x,y,z*.985]),[.014,.011],6,{up:[1,0,0],caps:false});
 // Floor: fixed plate at each end under one long plate with cut corners; bright edging, dark ribbed rubber beside it.
 const m=-len/2,sheet=0xb1aa97,ends=len>.3?[0,-len]:[0];
 b.box('base',0x34373a,m,FLOOR-.006,0,len,.012,2*W+.02);for(const s of [-1,1])for(let i=0;i<4;i++)b.box('base',0x54585b,m,FLOOR+.001,s*(W-.016-i*.017),len-.02,.004,.007);
 for(const e of ends){const s=e?1:-1,c=e+s*.075;b.box('deckFloor',sheet,c,FLOOR+.003,0,.150,.006,2*W-.100);for(const q of [.008,.142]){b.box('metal',0xc6c7c2,e+s*q,FLOOR+.0045,0,.016,.007,2*W-.100);for(let i=-4;i<=4;i++)b.rod('metal',0x8e908b,e+s*q,FLOOR+.008,i*.082,e+s*q,FLOOR+.0088,i*.082,.0042,8);}}
 if(len>.3){const a=W-.055,c=W-.165,u=.150,o=[[m-u,-c],[m-u*.62,-a],[m+u*.62,-a],[m+u,-c],[m+u,c],[m+u*.62,a],[m-u*.62,a],[m-u,c]],k=o.map(([x,z])=>[m+(x-m)*.93,z*.966]);
  b.prism('metal',0xc9cac5,o,FLOOR+.012,.010,{flat:true,bevel:.004});b.prism('deckFloor',sheet,k,FLOOR+.0172,.003,{flat:true,bevel:.001,uv:6});}
 return b;
}
export function passage(ctx){
 const {car,body,cars,mat}=ctx,next=cars?.[car.no],wide=car.no===1,loc=-(car.length-GAP)/2,own=[],stub=[],m=new T.Matrix4();let key='';
 if(car.no<6){const g=group(body,car.id+'-passage',loc);for(const {g:geo,mat:q} of lining(mat,wide?.46:.435,GAP).geometries('passage')){const moving=geo.clone(),o=new T.Mesh(moving,q);o.name=geo.name;for(const a of ['position','normal'])moving.attributes[a].setUsage(T.DynamicDrawUsage);g.add(o);own.push([o,geo]);}own.group=g;}
 return state=>{
  const solo=!!state.solo||!next;
  if(solo&&!stub.length)for(const d of [-1,1]){if(d>0?car.no===1:car.no===6)continue;const g=group(body,car.id+'-passage-end'+(d>0?'A':'B'),-loc*d);if(d>0)g.rotation.y=Math.PI;const green=d>0?car.no===2:car.no===1;for(const {g:geo,mat:q} of lining(mat,green?.46:.435,.25).geometries('passage-end')){const o=new T.Mesh(geo,q);o.name=geo.name;g.add(o);}stub.push(g);}
  for(const g of stub)g.visible=!!state.solo;
  if(!own.group)return;own.group.visible=!state.solo&&!!next;if(solo)return;
  const s=state.motion,k=[s?.bank||0,s?.k||0,s?.cars?.[car.no-1]?.roll||0,s?.cars?.[car.no]?.roll||0].join();if(k===key)return;key=k;
  own.group.updateWorldMatrix(true,false);next.body.updateWorldMatrix(true,false);m.copy(own.group.matrixWorld).invert().multiply(next.body.matrixWorld);
  for(const [o,src] of own)deform(o,src,m,(next.car.length-GAP)/2);
 };
}
