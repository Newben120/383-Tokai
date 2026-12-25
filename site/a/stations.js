/** Lengthwise position of the two driving ends.
 * The heads were modelled from photographs in their own frame, hung on an
 * estimated crew-door position. The published body lengths (panoramic end
 * 21,915 mm, gangway end 21,000 mm) and the wheels seen in Kuro383-2 and
 * Kuro383-7 broadsides both put the panoramic head 0.115 m further forward;
 * Kumoha383-5 puts the gangway head about 0.04 m further back. Everything
 * ahead of the first plain wall panel moves as one piece; only that panel
 * changes length. x in metres from the car centre, + towards Nagano. */
const SET={1:{a:6.97,b:7.12,d:.1145},6:{a:-8.29,b:-8.41,d:.044}};
export const headShift=no=>SET[no]?.d??0;
export function station(no,x){
 const s=SET[no];if(!s)return x;
 const t=(x-s.a)/(s.b-s.a);return t<=0?x:x+s.d*Math.min(1,t);
}
export function unstation(no,x){
 const s=SET[no];if(!s)return x;
 const t=(x-s.a)/(s.b+s.d-s.a);return t<=0?x:t>=1?x-s.d:s.a+t*(s.b-s.a);
}
