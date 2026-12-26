/** B • fittings on the coupled end walls: fairing boxes over the gap, corner posts, climbing rungs and foot brackets.
 *
 * Measured on Moha383-7, Saha383-7 and Moha383-107 (left side, 2010-05-01) and on the six cars of set A5 (right side,
 * 2026-02-05), Commons. Local frame: the end wall is x=0, +x points out of the car and -z lies to the right of somebody
 * facing the wall, so the Nagoya end is the same frame turned half round.
 * Confirmed on the Nagano ends of cars 2-4: rungs, foot brackets, lifting handle, hanging bracket, corner cowls and, on the
 * motor cars 2 and 4 only, the conduit that comes over the roof edge and runs down the wall.
 * Assumed: the same set on cars 5 and 6, and the posts of the Nagoya ends, which no photograph shows. */
import {label,stock,put,pm} from './shop.js';

/** Gap fairing: plain grey since the repaints seen on A5 (2026), A103, A202 and A205; striped on A7 in 2010. */
export const FAIRING={x0:.055,x1:.190,y0:1.385,y1:2.91,z:1.330,depth:.067};
const RUNGS=[1.84,2.27,2.70,3.13];

function fairing(g,s){
  const {x0,x1,y0,y1,z,depth}=FAIRING,h=y1-y0,y=(y0+y1)/2,back=z-depth/2;
  g.soil=.10;g.plain=true;
  g.box('cover',(x0+x1)/2,y,s*(z-.003),x1-x0,h,.006,.002);
  for(const x of [x0+.003,x1-.003])g.box('cover',x,y,s*back,.006,h,depth,0,.93);
  g.box('cover',x0/2,y,s*(z-depth+.003),x0+.004,h,.006,0,.90);
  g.plain=false;if(!g.mid)return;
  // Catch under the foot of the box.
  g.soil=.55;
  g.box('iron',x0*.55,y0-.016,s*(z-.028),.050,.030,.034,.004);
  if(g.near)g.box('iron',x0*.55+.018,y0-.040,s*(z-.028),.010,.024,.020);
}
function wall(g,s){
  g.soil=.62;
  g.box('painted',.018,2.100,s*1.165,.036,2.40,.070,.004);
  g.box('painted',.024,2.115,s*1.020,.048,2.09,.040,.004);
  // Raised middle panel beside the gangway, its edge at .90.
  g.box('painted',.012,2.165,s*.735,.024,2.21,.336,.003);
  // Cowl in the upper corner, lower edge falling outwards, in the colour of the roof.
  g.soil=.34;
  const rim=[[.850,3.318],[.850,3.357],[1.000,3.352],[1.100,3.343],[1.160,3.329],[1.160,3.152]].map(([z,y])=>[z*s,y]);
  for(const x of [0,.062])g.face('roof',rim.map(([z,y])=>[x,y,z]),[x?1:-1,0,0]);
  rim.forEach(([z,y],i)=>{const [z2,y2]=rim[(i+1)%rim.length];g.face('roof',[[0,y,z],[.062,y,z],[.062,y2,z2],[0,y2,z2]],[0,(y+y2)/2-3.28,s*((Math.abs(z)+Math.abs(z2))/2-1.04)],.9);});
  g.soil=.62;
  if(g.near)for(let j=0;j<7;j++)g.rod('pin',[0,1.085+j*.2655,s*1.352],[.007,1.085+j*.2655,s*1.352],.0075,6);
}
/** Gusset at the foot of the inner post, cut away under a slanting edge. */
function foot(g,s){
  g.soil=.66;
  g.plate('painted',[[.0,1.105],[.0,.885],[.040,.885],[.132,.972],[.132,1.078],[.098,1.078],[.098,1.012],[.050,1.012],[.050,1.105]],s*1.052,.012);
  if(g.near)g.box('cast',.072,1.026,s*1.052,.036,.024,.030,.004);
}
function nagano(g){
  for(const s of pm)foot(g,s);
  // Lifting handle of the coupler, only seen on the right of the wall.
  g.soil=.5;
  g.rod('iron',[.104,.990,-1.075],[.104,1.128,-1.075],.010,8);
  g.rod('iron',[.104,1.128,-1.108],[.104,1.128,-1.042],.010,8);
  for(const y of RUNGS)g.wire('plate',[[0,y,-.545],[.088,y,-.545],[.100,y,-.557],[.100,y,-.898],[.088,y,-.910],[0,y,-.910]],.011,g.near?8:5);
  // Hanging bracket behind the end sill: web and flange with a slanting corner. Purpose not identified.
  g.soil=.70;
  g.box('painted',-.085,.742,-1.010,.190,.012,.130,.003);
  g.plate('painted',[[-.012,.736],[-.012,.485],[-.066,.485],[-.066,.655],[-.176,.722],[-.176,.736]],-1.060,.010);
  g.box('painted',-.014,.590,-1.004,.010,.210,.112);
  if(g.mid){g.box('painted',-.014,.716,-.957,.010,.044,.018);for(const x of [-.03,-.15])g.box('iron',x,.795,-1.0,.030,.100,.030);}
}
/** Conduit of the motor cars: over the roof edge, a union, then a cable in a black and white spiral wrap down the wall.
 * Visible down to about 2.2 m; the run below is assumed to go straight to the underframe. */
function conduit(g){
  const z=-.785,x=.060,n=g.near?10:6;
  g.soil=.22;
  g.wire('khaki',[[-.46,3.402,z],[-.30,3.428,z],[-.02,3.428,z],[.025,3.416,z],[.047,3.392,z],[x,3.350,z],[x,3.150,z]],.019,n);
  g.rod('iron',[x,3.176,z],[x,3.112,z],.027,n);
  g.wire('id',[[x,3.112,z],[x,1.060,z]],.019,n);
  if(g.near){
    const turns=[];for(let j=0;j<=164;j++){const a=j*Math.PI*2/8;turns.push([x+.0205*Math.cos(a),3.100-j*.0122,z+.0205*Math.sin(a)]);}
    g.wire('vent',turns,.0065,4);
  }
  if(g.mid)for(const y of [3.135,2.205,1.30]){g.box('iron',x/2,y,z,x,.030,.026);g.box('iron',x+.004,y,z,.052,.026,.052);}
}
/** Two ribbed white discs near the shoulder of the Nagoya end, left when facing it (joints 1-2, 2-3 and 3-4 in 2010);
 * only the part above the fairing is visible, their purpose is not identified. */
function discs(g){
  g.soil=.12;
  for(const x of [.120,.245]){
    g.turn('pot',[x-.045,2.900,1.000],[1,0,0],[[0,0],[0,.128],[.008,.146],[.020,.150],[.028,.139],[.040,.139],[.048,.150],[.060,.146],[.066,.128],[.066,0]],g.near?28:14);
    if(g.near)for(let j=0;j<9;j++){const a=j*Math.PI*2/9;g.rod('vent',[x+.018,2.900+.100*Math.sin(a),1+.100*Math.cos(a)],[x+.023,2.900+.100*Math.sin(a),1+.100*Math.cos(a)],.017,8);}
  }
  g.rod('iron',[0,2.900,1.000],[.275,2.900,1.000],.030,8);
}
function half(g,dir,motor){
  for(const s of pm){fairing(g,s);wall(g,s);}
  if(dir>0){nagano(g);if(motor)conduit(g);}else discs(g);
  g.soil=0;
}
/** Both ends in one mesh. The Nagoya end is built in the same frame and turned about the vertical axis. */
function ends(g,a,b,motor){
  if(a!==null){half(g,1,motor);for(let j=0;j<g.xyz.length;j+=3)g.xyz[j]+=a;}
  if(b!==null){
    const from=g.xyz.length;half(g,-1,false);
    for(let j=from;j<g.xyz.length;j+=3){g.xyz[j]=b-g.xyz[j];g.xyz[j+2]*=-1;g.nrm[j]*=-1;g.nrm[j+2]*=-1;}
  }
}
/** Coupled ends of each car in body coordinates: Nagano end, Nagoya end. */
export const ENDS=no=>{const half=no===6?10.475:10.4;return [no===1?null:half,no===6?null:no===1?-10.8575:-half];};
export function mountEnds({car,body}){
  const [a,b]=ENDS(car.no),motor=car.no%2===0,key='car-ends-'+(car.no===1?1:car.no===6?6:motor?'m':'t'),geo=lod=>stock(key,lod,g=>ends(g,a,b,motor));
  const mesh=put(body,label(car,'car-end-fittings'),geo(1));
  let last=1;
  return {mesh,update(lod){if(lod!==last){mesh.geometry=geo(lod);last=lod;}}};
}
