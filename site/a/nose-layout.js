// Stations of the leading-end lamps and wipers in the face chart (u,q).
// w/h/r are metric on the glass. Read from A9/A5 (Nagano end) and A101
// (Nagoya end); the gangway lamp housings sit directly under the stripe.
import {opening,lowerHole} from './nose-optics.js';
import {PORT_FRONT} from './register.js';
const both=(list)=>list.flatMap(p=>[1,-1].map(s=>({...p,u:p.u*s})));
export function fittings(no){
 if(no===1)return {
  // metres: camera-right, height above rail. Each corner was lifted off five registered
  // photographs onto the skin and the sides averaged (spread 1-2 cm).
  lowers:both([{u:.607,q:1.481,r:.104,ry:.121,kind:'head',clear:true},{u:.860,q:1.488,r:.085,ry:.099,kind:'tail',clear:true}]),
  // Corners of the roof lamps triangulated on four photographs (A5, A8, A9 twice), both sides alike.
  uppers:both([{u:.8105,q:3.0292,w:.2145,bottomWidth:.224,h:.260,corner:.028,upright:'level',dense:.018,beam:{w:.182,h:.132,x:9.06,drop:-.010,box:true}}]).map(p=>({...p,rake:Math.sign(p.u)})),
  wipers:[1,-1].map(s=>({pivot:[s*.575,1.807],blade:s>0?[[.958,1.972],[.938,2.425]]:[[-.880,1.990],[-.862,2.435]],hand:s}))
 };
 return {
  // A101 head-on and A205/A7 oblique; the lamps look straight ahead from a well
  // 11-14 cm behind the flush cover (triangulated, +-1 cm). Opening: trapezium 612-1077 mm from the centre line.
  panels:[1,-1].map(s=>({u:s*.8445,q:1.331,w:.490,h:.214,corner:.028,rake:s,bottomWidth:.441,deep:true,split:s*.845,plates:[10.366,10.326],lamps:[{u:.733,q:1.326,r:.080},{u:.956,q:1.338,r:.064}]})),
  lowers:both([{u:.733,q:1.326,r:.080,kind:'head',x:10.366},{u:.956,q:1.338,r:.064,kind:'tail',x:10.326}]),
  // Seen from ahead the openings are level rectangles, not turned with the roof (A101, A7, A6).
  uppers:both([{u:.767,q:3.040,w:.248,h:.182,corner:.018,upright:'level',beam:{w:.204,h:.152,x:10.236}}]),
  wipers:[{pivot:[-.889,1.912],blade:[[-.643,2.094],[-.637,2.549]],hand:-1,taper:true},{pivot:[.953,1.728],blade:[[.664,2.056],[.637,2.610]],hand:1,taper:true}],
  hoses:[[[.955,1.728,.020],[.985,1.712,.034],[1.022,1.704,.036],[1.060,1.714,.030],[1.084,1.722,.018],[1.093,1.723,.008]]]
 };
}
/** Openings to be cut out of the painted shell: outline plus its (u,q) box. */
export function apertures(f,no){
 const l=fittings(no),out=[];
 // Cut 1.6 mm wide of the lamp seal, under its 2.2 mm flange: no paint shows inside it.
 const put=(loop,m)=>{
  const U=loop.map(p=>p[0]),Q=loop.map(p=>p[1]),g=m??.012,h=m??(no===1?.006:.012);
  out.push({loop,box:[Math.min(...U)-g,Math.max(...U)+g,Math.min(...Q)-h,Math.max(...Q)+h]});
 };
 if(l.panels)for(const p of l.panels)put(opening(f,{...p,pad:.0016}));
 else for(const p of l.lowers)put(opening(f,{...lowerHole(p),pad:-.0006}));
 if(no===6){const s=PORT_FRONT[6],g={u:s.s,q:s.y,w:s.w+.010,h:s.h+.010,corner:.030};put(opening(f,g),.003);}
 for(const p of l.uppers)put(opening(f,{...p,pad:.0016}));
 return out;
}
