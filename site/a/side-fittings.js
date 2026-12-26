/** Small fittings of the side walls, Phase 2.5: indicator lamps, louvres, body-end corner, joints and sill.
 *
 * Read through solved cameras (qa/phase25/F/cameras, within about 2 cm) from: set A5 on 2026-02-05, right side of all six
 * cars; set A7 on 2010-05-02, left side of cars 1-4; Kumoha383-10 on 2008-10-19, left side (all Commons).
 * Motor cars carry three indicator lamps, trailers two, over one window pillar. Every fitting stands where those
 * photographs show it, on that side of that car; docs/phase25/VEHICLE_MATRIX.md lists what was seen and what was not.
 */
import {lin,mix,ringXY,frame,unit,sub} from './form.js';
import {SHAPE,EAVES,SILL,SEAM,SECTION,partition} from './profile.js';
import {shoulderAt} from './kuro-section.js';
import {LAMP_X,CORNER} from './register.js';
export const lampRows=no=>no%2?[[3.105,'ember'],[2.875,'lampSmoke']]:[[3.105,'ember'],[2.990,'lampClear'],[2.875,'lampSmoke']];
/** Half width of the skin, shoulder included. */
export const skinAt=y=>y<=EAVES?SHAPE(y):shoulderAt(y);
export function lamps(form,m,no,side){
 const k=LAMP_X[no];
 for(const [y,lens] of lampRows(no)){
  const p=v=>[k,v,side*skinAt(v)],f=frame(p(y),[side,0,0],unit(sub(p(y+.004),p(y-.004)))),at=(r,z,n=20)=>lin(0,2*Math.PI,n).slice(0,-1).map(t=>f(r*Math.cos(t),r*Math.sin(t),z));
  const rim=[at(.0275,-.003),at(.0270,.0030),at(.0255,.0042),at(.0232,.0036)],dome=[[.0232,.0036],[.0222,.0085],[.0190,.0130],[.0135,.0160],[.0065,.0175]].map(([r,z])=>at(r,z));
  for(let i=1;i<rim.length;i++)form.link(m.gasket,rim[i-1],rim[i],1,true);
  for(let i=1;i<dome.length;i++)form.link(m[lens],dome[i-1],dome[i],1,true);
  form.fill(m[lens],dome.at(-1));
 }
}
/** Louvres by car and side: middle, width, height, number of blades. The one beside the cab of the Kumoha has thin
 * level blades, the others deep sloping ones in the colour of the band. */
export const LOUVRE={2:{1:[8.605,2.423,.372,.534,11],'-1':[-8.68,2.423,.372,.534,11]},4:{1:[8.735,2.423,.372,.534,11],'-1':[-9.90,2.423,.360,.534,11]},
 6:{1:[8.760,2.423,.384,.534,11],'-1':[-8.150,2.512,.280,.352,7,true]}};
export const louvreHoles=(no,side)=>{const l=LOUVRE[no]?.[side];return l?[{x:l[0],y:l[1],w:l[2]-.012,h:l[3]-.010}]:[];};
export function louvre(form,m,s,side,no){
 const l=LOUVRE[no]?.[side];if(!l)return;
 const [x,y,w,h,n,level]=l,W=w-.012,H=h-.010,at=(w,h,r,z)=>ringXY(x,y,w,h,r,2).map(([a,b])=>s(a,b,z)),deep=-.034;
 // Flat border on the skin: it covers the ribs, which stop just short of the blades.
 const border=[at(w+.016,h+.014,.004,-.001),at(w+.016,h+.014,.004,.0026),at(w+.012,h+.010,.003,.0032),at(W,H,.0015,.0032),at(W,H,.0015,-.004)];
 for(let i=1;i<border.length;i++)form.link(m.warm,border[i-1],border[i],side);
 const well=[border.at(-1),at(W,H,.0015,deep)];form.link(m.louvreWell,well[0],well[1],side);form.fill(m.louvreWell,well[1],side);
 const p=H/n,x0=x-W/2,x1=x+W/2,bottom=y-H/2;
 // Section of one blade: lip, sloping face, back edge and underside.
 const blade=level?[[-.0010,-.026],[.0034,-.024],[.0060,.0004],[.0060,.0020],[-.0020,.0020],[-.0020,-.024]]:[[.60*p,-.0265],[.56*p,-.0245],[.05*p,.0010],[.02*p,.0022],[-.05*p,.0020],[-.05*p,.0002],[.53*p,-.0265]];
 for(let k=0;k<n;k++){const y0=bottom+k*p+(level?.004:.06*p);
  for(let i=1;i<blade.length;i++)form.grid(m.blade,[x0,x1],[0,1],(u,t)=>s(u,y0+mix(blade[i-1][0],blade[i][0],t),mix(blade[i-1][1],blade[i][1],t)),-side);
 }
 // Three small fastening screws near one end, on the right-hand panels only (A5, cars 2, 4 and 6).
 if(!level&&side>0)for(const k of [0,5,10])form.slab(m.brushed,s,x-w/2+.050,bottom+(k+.30)*p,.012,.012,.0059,-.012,-.004,.002,4,side);
}
/** The side sheets end in a rounded bare corner; the livery stops sharply before it. */
export function corner(form,m,s,xe,dir,side){
 const {r,w}=CORNER,ys=partition(SILL,EAVES,[...SECTION,SEAM-.0034,SEAM-.0016,SEAM+.0016,SEAM+.0034]),A=[-1,...lin(0,1,6)];
 const pt=(k,y)=>k<0?s(xe-dir*w,y,0):s(xe-dir*r*(1-Math.sin(k*Math.PI/2)),y,-r*(1-Math.cos(k*Math.PI/2)));
 for(let j=1;j<ys.length;j++){const g=Math.abs((ys[j]+ys[j-1])/2-SEAM)<.0017;form.grid(g?m.gasket:m.steel,A,[ys[j-1],ys[j]],(k,y)=>pt(k,y),dir*side,(k,y)=>[pt(k,y)[0],y]);}
 const top=A.map(k=>pt(k,EAVES));top.push([xe,EAVES,side*(SHAPE(EAVES)-r)],[xe,EAVES,side*SHAPE(EAVES)]);
 // Lid of the small corner under the square end of the roof.
 form.fill(m.steel,[...A.filter(k=>k>=0).map(k=>pt(k,EAVES)),[xe,EAVES,side*SHAPE(EAVES)]],-dir*side);
 // Joint of the corner piece in the sill strip.
 form.patch(m.gasket,s,xe-dir*.112-.0014,xe-dir*.112+.0014,SILL+.002,SEAM-.002,.0007,side,1,2);
}
/** Door frame unit: a joint runs up on either side of the opening from the seam of the sill to the shoulder. */
export function frameJoints(form,m,s,side,x,half){
 for(const g of [-1,1]){const j=x+g*half,top=Math.min(EAVES,3.04);
  form.patch(m.fasciaJoint,s,j-.0013,j+.0013,1.045,top,.0026,side,1,18);
  form.patch(m.rib,s,j-.0016,j+.0016,SEAM+.002,1.045,.0008,side,1,4);
 }
}
