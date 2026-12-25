// Stations of the leading-end lamps and wipers in the face chart (u,q).
// w/h/r are metric on the glass. Read from A9/A5 (Nagano end) and A101
// (Nagoya end); the gangway lamp housings sit directly under the stripe.
import {opening,lowerHole} from './nose-optics.js';
const both=(list)=>list.flatMap(p=>[1,-1].map(s=>({...p,u:p.u*s})));
export function fittings(no){
 if(no===1)return {
  lowers:both([{u:.578,q:1.833,r:.102,ry:.112,kind:'head'},{u:.818,q:1.834,r:.087,ry:.095,kind:'tail',clear:true}]),
  uppers:both([{u:.796,q:3.135,w:.231,h:.124,corner:.012}]),
  wipers:[1,-1].map(s=>({pivot:[s*.545,1.957],blade:[[s*.626,2.045],[s*.930,2.545]],hand:s}))
 };
 return {
  panels:[1,-1].map(s=>({u:s*.806,q:1.430,w:.476,h:.190,corner:.016,rake:s,bottomWidth:.432,depth:.060,bezel:true})),
  lowers:both([{u:.706,q:1.430,r:.080,kind:'head',base:-.016},{u:.914,q:1.430,r:.068,kind:'tail',base:-.016}]),
  uppers:both([{u:.752,q:3.158,w:.240,h:.156,corner:.014}]),
  wipers:[{pivot:[-.885,2.032],blade:[[-.640,2.215],[-.632,2.690]],hand:1},{pivot:[.885,1.876],blade:[[.640,2.175],[.602,2.735]],hand:-1}]
 };
}
/** Openings to be cut out of the painted shell: outline plus its (u,q) box. */
export function apertures(f,no){
 const l=fittings(no),out=[];
 const put=loop=>{
  const U=loop.map(p=>p[0]),Q=loop.map(p=>p[1]),g=.012,h=no===1?.006:.012;
  out.push({loop,box:[Math.min(...U)-g,Math.max(...U)+g,Math.min(...Q)-h,Math.max(...Q)+h]});
 };
 if(l.panels)for(const p of l.panels)put(opening(f,{...p,pad:.0004}));
 else for(const p of l.lowers)put(opening(f,{...lowerHole(p),pad:-.0006}));
 for(const p of l.uppers)put(opening(f,{...p,pad:.0004}));
 return out;
}
