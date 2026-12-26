// Bilateral measurement of A4 (Akashina, 2025-05-10 west; 09-13 east).
// Local X=m toward Nagano; side+/- kept reciprocal so glyphs read correctly.
// These are station estimates, not manufacturer's drawings; see docs/A.md.
export const DEST_X=[null,-4.21,-6.53,-7.28,-8.27,-5.45,-5.40];
export const RULE_X=[null,[-5.51],[6.32,-7.83],[7.62],[7.82],[7.82,-6.33],[7.89,-6.28]];
// Side roll: A102 square on (2025-02-11) and the 2023-06-27 close-up. Scale from the paint: band edge
// to the middle of the white line .164 m, sheet opening .572 x .205 with corners of .034; it is cut in the body sheet itself.
export const PORT_SIDE={y:2.9395,w:.541,h:.1895,open:[.572,.207],r:.034};
export const PORT_FRONT={1:{u:0,q:1.8333,w:.446,h:.179,open:[.540,.248]},6:{s:-.9095,y:1.625,w:.466,h:.168,slim:true}};
const pitch=(f,v)=>[Math.hypot(...f(v.u+.0001,v.q).map((x,i)=>x-f(v.u-.0001,v.q)[i]))*5000,Math.hypot(...f(v.u,v.q+.0001).map((x,i)=>x-f(v.u,v.q-.0001)[i]))*5000];
export function cutFront(f,no){
 if(no===6)return null; // its opening follows the curved nose: see apertures()
 const v=PORT_FRONT[no],[ow,oh]=v.open??[v.w+.010,v.h+.010],[sx,sy]=pitch(f,v);
 return [v.u-ow/(2*sx),v.u+ow/(2*sx),v.q-oh/(2*sy),v.q+oh/(2*sy)];
}
/** Metres about the middle of the sign, on the curved fascia itself. */
export function frontPlate(f,no){const v=PORT_FRONT[no],[sx,sy]=pitch(f,v);return (x,y,d=0)=>f(v.u+x/sx,v.q+y/sy,d);}
// Seat-class roll, cut in the sheet the same way. Car 1 of a set at Nagoya, 2023-06-27 (Commons, "Series 383 sub sign"):
// opening .375-.385 x .130-.133 with corners of .028, film visible over .345 x .109.
export const RULE={y:2.9425,w:.351,h:.1087,open:[.382,.132],r:.028};

// Window pillar that carries the indicator lamps (all cars, both sides, 2008-2026) and the gap it makes in the two lines
// of the shoulder; radius of the rounded body-end corner and width left bare of livery beside it.
export const LAMP_X=[null,-.10,.87,.15,1.25,1.25,1.25],LAMP_GAP=.068,CORNER={r:.030,w:.037};
