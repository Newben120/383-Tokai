import {layout} from '../a/layout.js';
import {station} from '../a/stations.js';
// Saloon ends (car: sliding-door walls, closet door), solved from 383_7, 17, 41, 52 and 53: a pane ends .29-.46 m before the
// wall, .20-.23 m of it moulded surround; the baggage bays are .56 m deep, .39 m in car 1 (docs/phase3/SPEC.md).
export const limits=[null,[-6.83,7.335,-8.74],[-8.93,7.19],[-8.09,9.04,-8.87],[-9.06,9.05],[-7.07,9.05,-8.91],[-7.05,9.05]];
/** Way of the sliding leaf of a lavatory: 75 mm of it stay in the doorway, so that the pull can be reached. */
export const wcTravel=w=>w-.075;
export function positions(car) {
 const spec=layout(car.no),{no}=spec,[aft,fore,lav]=limits[no];
 const green=no===1,[lo,hi]=spec.ends,service=lav!==undefined;
 const wc=service?{door:lav,width:green?.765:.668,end:lo+.106,start:green?-7.937:no===3?-8.135:-8.23,side:green?.477:.435,
   wash:green?-10.076:no===3?-8.687:-8.743,men:green?-10.113:-9.761,bulk:green?-9.463:-9.29}:null;
 // Lining of the closet from the wall behind the bowl to the opposite end, and of the gentlemen's room.
 if(wc){wc.back=green?wc.bulk+.023:lav-.920;wc.front=wc.start-(green?.050:.030);[wc.menLo,wc.menHi]=green?[wc.men-.470,wc.men+.450]:[wc.men-.450,wc.men+.460];}
 const portals=[{x:aft,w:.73,side:1,front:false}];
 if(!green)portals.push({x:fore,w:no===2?.900:.73,side:-1,front:true});
 if(no!==6)portals.push({x:lo+.055,w:no===1?.92:.87,side:1,front:false,end:true});
 if(!green)portals.push({x:hi-.055,w:no===2?.92:.87,side:-1,front:true,end:true});
 const baggage=green||no===2?{at:aft+.045,in:1,l:green?.304:.5435}:{at:fore-.045,in:-1,l:no===3?.5535:.5435};
 // Planes of the walls that close the seating area: the partition before a baggage bay, otherwise the wall of the sliding door.
 const screen=baggage.at+baggage.in*(baggage.l-.014),seating=baggage.in>0?[screen,fore]:[aft,screen];
 return {...spec,seating,car,green,aft,fore,lo,hi,wc,baggage,portals,last:spec.row1-(spec.rows-1)*spec.pitch,
   left:no===6?-9.774:lo,right:green?9.295:hi};
}
export function presets(s) {
 const {car,green,cab,no,aft,fore,wc,row1,pitch}=s;
 function cam(x,y,z,X,Y,Z,fov=58){return{position:[station(no,x),y+car.floor,z],target:[station(no,X),Y+car.floor,Z],fov}}
 const x=row1-pitch*(green?4:5),d=s.doors[0].x;
 const out={
  salon:cam(aft+.324,1.434,.018,fore-.72,1.052,-.013,66),
  seat:cam(x+.492,1.351,.037,x-.066,.71,.772,69),
  moquette:cam(x+.351,.986,.354,x-.105,.891,.641,47),
  footrestView:cam(x-.744,.531,.374,x-.335,.148,.628,61),
  rack:cam(x+.416,1.303,.238,x-.196,1.639,1.01,59),
  saloonDoor:cam(aft+3.74,1.291,-.058,aft,1.008,0,54),
  table:cam(x-.811,1.16,.462,x-.333,.709,.645,59),
  deck:cam(d-.272,1.457,-.253,d+.092,1.008,1.295,78),
  aisles:cam(fore-.241,1.432,-.017,aft+.31,1.154,.018,68),
 };
 if(green){
  // Camera of Commons 67, solved from the gauge of the track and the pillars (qa/phase3/R/cab67.md).
  out.cabRegistered=cam(7.4938,1.6121,-.6064,8.3977,1.1842,-.5999,54.848);
  out.cabCompare=cam(8.187,1.505,-.599,9.51,.919,-.543,67);
  out.panorama=cam(row1-.048,1.182,.500,11.08,1.226,.30,63);
  out.panorama1D=cam(row1-.048,1.182,.980,11.08,1.226,.78,63);
  out.frontpartition=cam(row1-2.36,1.493,.031,7.53,1.266,.009,62);
 }
 if(no===2){
  out.serviceCounter=cam(7.679,1.385,.078,8.896,1.124,-.731,68);
  out.crewHall=cam(7.454,1.381,.014,10.202,1.174,0,69);
 }
 if(no===6){
  out.nagoyaObservation=cam(s.last-.515,1.250,-.80,s.cab.front-.502,1.150,-.42,64);
  out.nagoyaPartition=cam(s.last+1.657,1.392,.018,s.aft-.2,1.11,0,62);
 }
 if(cab)out.cab=green?cam(8.918,1.363,-.617,10.174,1.015,-.57,72):cam(-9.29,1.357,.808,-10.265,1.015,.792,77);
 if(wc){
  out.toilet=cam(wc.front-.30,1.56,wc.side+.115,wc.back+.26,.62,1.00,80);
  out.wash=cam(wc.back+.62,1.50,.62,wc.front-.24,.84,1.06,74);
  out.washroom=cam(wc.wash+.07,1.45,.244,wc.wash,1.078,-1.274,74);
  // The leaf hangs on the Nagoya side in all three cars: look in past its free edge.
  const dg=green?1:-1;out.urinal=cam(wc.men+.26,1.52,dg*(wc.side+.115),wc.men-(green?.10:.02),.80,dg*1.24,84);
  out.sanitary=cam(wc.start+.016,1.55,-.054,wc.end,1.197,.03,76);
 }
 return out;
}
// Open, a leaf stands in its pocket; its foot must stay behind the skin, which draws in towards the sill.
export const doorTravel=w=>Math.min(w+.022,1.282-w*.5);
function rect(boxes,x0,x1,z0,z1){boxes.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)])}
export function walkVolume(s,readMotion) {
 const {car,no,aft,fore,row1,last,lo,hi,wc,green,baggage}=s;
 const xMin=no===6?station(6,s.cab.partition)+.205:-car.length*.5,xMax=green?station(1,s.cab.partition)-.213:car.length*.5;
 const closed=[];
 const block=(...args)=>rect(closed,...args);
 for(const d of [-1,1]){
  const singleEnd=no===2&&d===1;
  block(last-.475,row1+(singleEnd?-.615:.42),(green?.225:.262)*d,1.46*d);
  if(singleEnd)block(row1-.478,row1+.429,.749,1.46);
  block(baggage.at,baggage.at+baggage.in*baggage.l,.365*d,d*1.444);
  if(!green)block(hi-.372,car.length*.5+.2,.391*d,1.44*d);
  if(no!==6)block(-car.length*.5-.2,lo+(no===2?.392:.319),.391*d,1.44*d);
  if(no===2)block(8.421,hi,.458*d,d*1.44);
  if(no===4)block(lo,aft-.084,.415*d,d*1.44);
  for(const {x,w} of s.portals)block(x-.052,x+.052,w*.5*d,d*1.44);
 }
 if(wc){
  const {door,width,end,start,side,bulk,wash,men}=wc,d=green?1:-1,mlo=green?bulk:end;
  // Main enclosed cubicle and its actual sliding leaf; a separate men's room
  // swings inward. Neither room is an invisible slab across its doorway.
  block(mlo,start,1.151,1.46);
  block(mlo,door-width*.5,side-.035,side+.037);
  block(door+width*.5,start,side-.035,side+.037);
  if(green)block(mlo-.026,mlo+.026,side-.017,1.443);
  block(start-.036,start+.034,side-.018,1.443);
  if(!green)block(mlo,door-.542,side,1.45);
  if(!green)block(wc.front-.300,start,side,1.45); // shelf with the folding table
  block(door-.805,door-.269,.716,1.33);
  // Left-side shared washstand remains a niche, not a through-corridor.
  const wa=green?end:bulk,wb=green?bulk:start;
  if(wash-.424>wa)block(wa,wash-.424,-side+.03,-1.45);
  if(wb>wash+.424)block(wash+.424,wb,-side+.03,-1.45);
  block(wash-.424,wash+.424,-.804,-1.46);
  if(green)block(bulk,start,-side+.027,-1.45); // photographed closed service closet
  const h=men-.2925;
  if(h>end)block(end,h,d*(side-.022),d*(side+.026));
  if(bulk>h+.585)block(h+.585,bulk,d*(side-.022),d*(side+.026));
  block(end-.027,wc.menLo+.004,d*(side-.013),d*1.42);
  block(wc.menHi-.004,bulk+.027,d*(side-.013),d*1.42);
  block(men-.191,men+.191,d*.758,d*1.45); // bowl and back above finished floor
  block(men-d*.161,men-d*.439,d*1.008,d*1.43); // small basin

 }
 const openSlots=s.portals.map(p=>[p.x-.035,p.x+.035,0,0]);if(wc)openSlots.push([0,0,wc.side-.016,wc.side+.04]);
 const all=closed.concat(openSlots);
 function clamp(x,z,oldX=x,oldZ=z,radius=.14){
  const r=Math.max(.035,Math.min(.225,radius)),m=readMotion()||{};
  let xx=Math.max(xMin,Math.min(xMax,oldX)),zz=Math.min(1.28-r,Math.max(-1.28+r,oldZ));
  for(let k=0;k<s.portals.length;k++){
   const p=s.portals[k],center=doorTravel(p.w)*p.side*(m.saloon??1);
   openSlots[k][2]=center-p.w*.5;openSlots[k][3]=center+p.w*.5
  }
  if(wc){const w=openSlots[openSlots.length-1],u=wc.door-wcTravel(wc.width)*(m.wc??0);w[0]=u-.5*wc.width;w[1]=u+.5*wc.width}
  const sideG=green?1:-1,gpX=wc?wc.men-.2925:0,gpZ=wc?sideG*wc.side:0,
    ga=1.376*(m.wc??0),gvX=.585*Math.cos(ga),gvZ=sideG*.585*Math.sin(ga);
  const n=Math.min(512,Math.max(1,Math.ceil(Math.hypot(x-xx,z-zz)/Math.min(.089,r*.78))));
  const dx=(x-xx)/n,dz=(z-zz)/n;
  function clear(x,z){
   for(let j=0;j<all.length;j++){const p=all[j];if(x>p[0]-r&&x<p[1]+r&&z>p[2]-r&&z<p[3]+r)return false}
   if(wc){
    // Circle swept against the same finite hinged segment used by men-door.
    const dx=x-gpX,dz=z-gpZ,t=Math.max(0,Math.min(1,(dx*gvX+dz*gvZ)/(.585*.585)));
    if(Math.hypot(dx-t*gvX,dz-t*gvZ)<r+.021)return false;
   }
   return true;
  }
  for(let i=0;i<n;i++){
   const u=Math.max(xMin,Math.min(xMax,xx+dx)),v=Math.max(-1.28+r,Math.min(1.28-r,zz+dz));
   if(clear(u,zz))xx=u; if(clear(xx,v))zz=v;
   // Automatic door closure while a user stands at the threshold: choose nearest clear side.
   if(!clear(xx,zz)){
    let pushed=false;
    for(const p of s.portals)if(Math.abs(p.x-xx)<r+.064){
     const next=p.x+(xx>=p.x?1:-1)*(r+.066);
     if(next>=xMin&&next<=xMax&&clear(next,zz)){xx=next;pushed=true;break}
    }
    if(!pushed&&wc&&Math.abs(wc.side-zz)<r+.07){
     const next=wc.side+(zz>wc.side?1:-1)*(r+.065);if(clear(xx,next))zz=next;
    }
   }
  }
  return {x:xx,z:zz}
 }
 return {xMin,xMax,floorY:car.floor,ceilingY:car.floor+2.02,clamp}
}

