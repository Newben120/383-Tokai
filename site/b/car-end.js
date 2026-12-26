/** B • fittings on the coupled end walls: fairing boxes over the gap, corner posts, climbing rungs and foot brackets.
 *
 * Measured on Moha383-7, Saha383-7 and Moha383-107 (left side, 2010-05-01) and on the six cars of set A5 (right side,
 * 2026-02-05), Commons. Local frame: the end wall is x=0, +x points out of the car and -z lies to the right of somebody
 * facing the wall, so the Nagoya end is the same frame turned half round.
 * Confirmed on the Nagano ends of cars 2-4: rungs, foot brackets, lifting handle, hanging bracket, corner cowls and, on the
 * motor cars 2 and 4 only, the conduit that comes over the roof edge and runs down the wall.
 * Assumed: the same set on cars 5 and 6, and the posts of the Nagoya ends, which no photograph shows.
 * Under the sill, right-hand side only, read off the five joints of set A5 through solved cameras (2026-02-05, CC0): the
 * shelf bracket with its hanging jumper cables on the Nagano ends; bracket, beam, bolted square plate and hoses on the
 * Nagoya ends; the pipe of car 1. How deep they lie is estimated. The left side shows nothing there but the hanging bracket. */
import * as T from 'three';
import {label,stock,put,pm,tone} from './shop.js';
import {SHAPE} from '../a/profile.js';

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
  if(g.near)for(let j=0;j<7;j++){const y=1.085+j*.2655,z=s*Math.min(1.352,SHAPE(y)-.040);g.rod('pin',[0,y,z],[.007,y,z],.0075,6);}
}
/** Gusset at the foot of the inner post, cut away under a slanting edge. */
function foot(g,s){
  g.soil=.66;
  g.plate('painted',[[.0,1.105],[.0,.885],[.036,.885],[.096,.965],[.096,1.078],[.070,1.078],[.070,1.012],[.040,1.012],[.040,1.105]],s*1.052,.012);
  if(g.near)g.box('cast',.055,1.026,s*1.052,.030,.024,.030,.004);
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
  if(g.mid){g.box('painted',-.014,.716,-.957,.010,.044,.018);for(const x of [-.045,-.15])g.box('iron',x,.864,-1.0,.030,.240,.030);}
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
// Most parts below were read from one photograph on the plane |z| = 1.19 and then moved along the line of sight to the distance from
// the centre line that a second photograph of the same joint gives (photos 35 and 38, 33 and 37; checked on the corner of the body,
// error about .06): shelves 1.16, loops of the jumper cables .98 at the lowest point, clear of the box beside them.
const READ=1.19,HAT=1.16;
// Camera of the photograph that shows each joint from the right: from the end wall of the front car towards the next car, height, |z|.
const EYE={1:[-11.46,1.32,9.89],2:[-9.98,1.28,9.74],3:[-10.59,1.20,9.89],4:[-11.31,1.22,9.91],5:[-12.915,1.43,10.44]};
/** A point seen at (x, y) on the plane |z| = from, put at |z| = Z on the same line of sight; frame of the Nagoya end of car no. */
function sight(no,x,y,Z,from=READ){const [X,Y,D]=EYE[no],k=(D-Z)/(D-from);return [X+(x-X)*k,Y+(y-Y)*k,Z];}
/** The same in the frame of the Nagano end of car no, which stands half a metre away and looks the other way. */
function sightA(no,x,y,Z,from){const [a,b]=sight(no-1,.5-x,y,Z,from);return [.5-a,b,Z];}
/** Middle of the round fitting on the Nagoya ends of the trailers, local frame: x, y, |z|. */
const RING=[-.350,.285,.976];
/** Shelf bracket under the end sill: short post, wide foot with cut corners. c is its middle, s the side; the loops of the jumper
 * cables hang behind it, not on it. */
function shelf(g,c,s){
  g.soil=.66;const z=s*HAT;
  g.plate('painted',[[c-.047,.899],[c+.047,.899],[c+.047,.822],[c+.092,.820],[c+.126,.806],[c+.126,.782],[c-.126,.782],[c-.126,.806],[c-.092,.820],[c-.047,.822]],z,.012);
  g.box('painted',c,.788,z-s*.026,.246,.012,.050,.002);g.box('painted',c,.832,z-s*.050,.090,.084,.010,.001);
}
/** Jumper cables of the Nagano end: hung over the shelf in a loop, then along the end sill towards the coupler.
 * Car 5 carries them straight across, without the loop. */
export const JUMPERS=i=>[.012,.762-(i%2)*.030,.800-i*.024];
// Outermost and innermost loop of each car as they appear in photos 36, 38, 35 and 33 on the plane |z| = 1.19, shelf foot at
// y .782; the two loops between them are taken in between where they cannot be told apart.
const at=l=>l.split(' ').map(q=>q.split(',').map(v=>+v/1000)),LOOPS={
 2:[at('-135,782 -135,735 -120,695 -80,670 -30,663 30,665 90,690 150,720'),at('-85,782 -95,740 -85,705 -50,682 0,675 50,700 100,750 135,785'),[.180,.772],[.165,.785]],
 3:[at('-180,782 -180,720 -165,675 -130,648 -80,636 -30,643 30,668 80,700 125,725'),at('-130,782 -130,740 -125,700 -100,672 -60,662 -10,672 20,710 35,750 45,785'),[.125,.780],[.095,.790]],
 4:[at('-235,780 -225,745 -190,690 -140,642 -90,615 -50,607 0,612 50,635 100,675 155,715'),at('-165,782 -162,740 -150,695 -120,660 -70,637 -10,642 50,668 100,710 140,745 180,780'),at('-135,782 -135,740 -120,695 -90,665 -50,645 0,655 45,680 80,720 110,760 140,795'),at('-105,782 -112,740 -105,700 -80,675 -40,662 15,668 50,690 70,730 80,760 90,790')],
 6:[at('-225,790 -210,747 -170,697 -120,650 -60,625 -10,617 50,623 100,650 140,690 180,727'),at('-145,782 -140,737 -120,690 -80,657 -30,645 40,655 90,685 140,725 200,785'),at('-110,782 -105,735 -85,690 -50,660 0,655 50,670 100,705 140,750 170,790'),at('-70,782 -70,740 -55,700 -30,670 20,665 60,685 95,720 105,750 115,790')]};
function loop(no,i){
  const l=LOOPS[no];if(l[2].length>2)return l[i];if(i===0||i===3)return l[i?1:0];
  return l[0].map(([x,y],k)=>k===l[0].length-1?l[1+i]:[x+(l[1][k][0]-x)*i/3,y+(l[1][k][1]-y)*i/3]);
}
function jumpers(g,no){
  shelf(g,sightA(no,-.083,.8,HAT)[0],1);
  const n=g.near?8:5,grey=tone('hoseGrey',0x6d6a62,.80);
  for(let i=0;i<4;i++){
    const end=JUMPERS(i);g.soil=.52;let p,q;
    if(LOOPS[no]){
      // The loop comes down behind the shelf, swings below it and rises again farther in, where a union joins it to dark cable.
      const l=loop(no,i),m=l.length-1,pts=l.map(([x,y],k)=>sightA(no,x,y,1.040-.130*k/m+i*.006)),e=pts[m],b=pts[m-1],h=Math.hypot(e[0]-b[0],e[1]-b[1],e[2]-b[2]);
      g.cable(grey,[[pts[0][0]+.014,.905,1.046+i*.006],[pts[0][0]+.008,.850,1.044+i*.006],...pts],.0084,n,g.near?48:20);
      p=e;q=e.map((v,k)=>v+(v-b[k])/h*.052);
      g.cable('sole',[p,q,[q[0]+.040,q[1]+.008,q[2]-.010],[(q[0]+end[0])/2+.020,(q[1]+end[1])/2-.006,(q[2]+end[2])/2],end],.0082,5,g.near?14:7);
    }else{
      // Car 5: they come out from behind the foot of the shelf and run straight on (photo 37); depth as on the other cars.
      const x=-.180+i*.024,v=(x,y,z,Z)=>sightA(no,x,y,Z,z);p=v(.008,.772-(i%2)*.022,.92,.905);q=v(.018,.770-(i%2)*.024,.86,.870);
      g.cable(grey,[v(x-.03,.880,1.16,1.030),v(x,.806,1.16,1.020),v(x+.06,.796,1.14,1.000),v(-.045+i*.006,.790,1.05-i*.02,.945),p],.0082,n,g.near?24:12);
      g.cable('sole',[q,[(q[0]+end[0])/2,(q[1]+end[1])/2-.010,(q[2]+end[2])/2],end],.0082,5);
    }
    if(g.mid)g.rod('iron',p,q,.0135,n);
  }
}
/** Hose with thick sleeves: one course for both, each sleeve from fraction a to b of it, drawn in onto the hose where it ends. */
export function sleeved(g,c,pts,r,R,parts,n,steps){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  g.wire(c,path.getPoints(steps).map(p=>p.toArray()),r,n);
  for(const [a,b] of parts){
    const m=Math.max(4,Math.round(steps*(b-a)*1.2));g.wire(c,Array.from({length:m+1},(_,k)=>path.getPoint(a+(b-a)*k/m).toArray()),R,n);
    if(g.mid)for(const [t,d] of [[a,-1],[b,1]])if(t>0&&t<1)g.turn(c,path.getPoint(t).toArray(),path.getTangent(t).multiplyScalar(d).toArray(),[[-.001,R],[.007,R*.94],[.013,r*1.04]],n);
  }
}
/** Nagoya end; local -z is the right-hand side of the car. */
function hanger(g,no){
  const s=-1,n=g.near?10:6,deep=(x,y,Z)=>{const p=sight(no,x,y,Z);p[2]*=s;return p;},ring=no%2===1,h=deep(-.182,.8,HAT)[0],z=s*HAT;
  shelf(g,h,s);
  g.box('painted',h-.040,.735,z+.030,.044,.084,.040,.003);g.box('painted',h-.044,.750,z,.140,.016,.060,.002);
  // The bar, the square box and the hoses under the coupler that show behind these parts are drawn with the joint (gangway.js).
  // Stub with a cap beside the tank of cars 3 and 5; it covers the box in photos 35 and 33. Depth assumed.
  if(no===3||no===5){const S=(x,y,Z=.930)=>deep(x,y,Z);g.soil=.18;g.rod('castDark',S(-.668,.614),S(-.722,.614),.024,n);g.rod('rub',S(-.722,.614),S(-.812,.611),.017,n);g.rod('rub',S(-.812,.611),[-.765,.611,s*.930],.017,n);if(g.near)for(let i=0;i<4;i++)g.rod('rub',S(-.740-i*.018,.614),S(-.746-i*.018,.614),.0205,10);g.soil=.66;}
  g.soil=.50;
  // Three short hoses. Car 4: loops from the floor and back; photos 37 and 35 put them at |z| .98. Cars 3 and 5: from the terminal
  // box round to the tank, |z| about 1.05 (photos 35 and 38, 33 and 37). Car 1: behind the pipe, course assumed.
  if(g.mid&&no!==2)for(let i=0;i<3;i++){const u=i*.024;
    g.cable('rustGrey',no===4?[deep(-.845-u*.3,.915,.930),deep(-.800-u*.6,.815,.960),deep(-.752-u*.8,.735,.985),deep(-.726-u,.682+u*.4,.995),deep(-.742-u*.9,.648+u,.996),deep(-.795-u*.3,.655+u,.990),deep(-.848,.705+u*.7,.972),deep(-.893+u*.4,.790+u*.3,.945),deep(-.915+u*.5,.915,.925)]
      :no===1?[[-.860,.812-i*.012,s*1.00],[-.760,.814-i*.010,s*1.010],[-.700+i*.020,.762,s*1.015],[-.740+i*.020,.712+i*.010,s*1.010],[-.860,.700+i*.012,s*.99]]
      :[[-.815,.824-i*.012,s*(1.050+i*.004)],[-.725-u,.830-i*.012,s*(1.054+i*.006)],deep(-.690-u*1.5,.824-i*.012,1.066),deep(-.648-u*1.5,.805-i*.008,1.080),deep(-.633-u*1.5,.765,1.088),deep(-.660-u*1.4,.712+u*.2,1.090),deep(-.715-u,.676+u*.7,1.086),deep(-.775-u*.4,.664+u,1.072),[-.782,.666+u,s*1.054],[-.800,.668+u,s*1.030]],.0125,n,g.near?26:11);
  }
  // Terminal box above the tank, cars 3 and 5.
  if(g.mid&&(no===3||no===5)){g.box('painted',-.905,.812,s*1.050,.200,.062,.080,.004);g.box('painted',-.905,.848,s*1.050,.226,.008,.096,.001);if(g.near)for(let i=0;i<3;i++)g.box('soot',-.840-i*.064,.810,s*1.091,.034,.030,.004);}
  if(ring){
    // Open round fitting, black inside, its rim marked yellow in four places.
    const [x,y,r]=[RING[0],RING[1],s*RING[2]];g.soil=.22;
    g.turn('castDark',[x,y,r+.030],[0,0,s],[[0,.030],[0,.066],[.008,.072],[.030,.072],[.038,.064],[.038,.048],[.014,.044]],g.near?24:12);
    g.rod('vent',[x,y,r+.030-s*.002],[x,y,r+.030+s*.016],.046,g.near?20:10);
    if(no!==1)g.cable('castDark',[[x,y,s*.985],[x-.010,y+.002,s*.950],[x-.060,y+.010,s*.935],[x-.200,y+.020,s*.935],[x-.330,y+.060,s*.935],[x-.430,y+.130,s*.935]],.034,g.near?12:6,g.near?18:7); // neck to the tank, course assumed
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.12;g.box('ochre',x+.069*Math.cos(a),y+.069*Math.sin(a),r+.030+s*.032,.020,.014,.018,.002);}
    g.soil=.50;
  }
  if(no===1){
    // Pipe |z| 1.05 to 1.20 and strip 1.09: photos 36 and 34 show them from two sides (6 to 15 mm apart in height).
    g.soil=.40;g.wire('painted',[deep(-.396,.905,1.196),deep(-.396,.802,1.180),deep(-.421,.778,1.165),deep(-.610,.776,1.110),deep(-.662,.752,1.095),deep(-.702,.660,1.075),deep(-.732,.540,1.052),deep(-.734,.370,1.040),deep(-.716,.300,1.034),[-.560,.262,s*1.010],[-.480,.262,s*.985],[-.420,.272,s*.940],[-.350,.285,s*.925]],.0255,g.near?12:7);
    // Hung from the shelf: a strip with two short ties, an angle at its outer end and a second leg with a slanting strut (photo 36).
    const Q=1.090,K=1.011,d=(x,y)=>deep(x,y,Q).slice(0,2),zq=s*Q,box=(x,y,z,w,h,t,b)=>{const [a,c]=d(x,y);g.box('painted',a,c,zq+z,w*K,h*K,t,b);};
    g.soil=.66;box(-.150,.742,.004,.320,.010,.046,.001);for(const x of [-.118,-.245])box(x,.768,.030,.022,.058,.070);
    g.plate('painted',[d(.004,.737),d(.004,.502),d(-.050,.502),d(-.050,.668),d(-.112,.737)],zq,.010);
    g.plate('painted',[d(-.190,.505),d(-.244,.505),d(-.244,.664),d(-.190,.622)],zq,.012);g.plate('painted',[d(-.243,.690),d(-.243,.655),d(-.306,.720),d(-.306,.742),d(-.288,.742)],zq+.010,.008);
  }
}
function half(g,dir,no){
  for(const s of pm){fairing(g,s);wall(g,s);}
  if(dir>0){nagano(g);jumpers(g,no);if(no%2===0)conduit(g);}else{discs(g);hanger(g,no);}
  g.soil=0;
}
/** Both ends in one mesh. The Nagoya end is built in the same frame and turned about the vertical axis. */
function ends(g,a,b,no){
  if(a!==null){half(g,1,no);for(let j=0;j<g.xyz.length;j+=3)g.xyz[j]+=a;}
  if(b!==null){
    const from=g.xyz.length;half(g,-1,no);
    for(let j=from;j<g.xyz.length;j+=3){g.xyz[j]=b-g.xyz[j];g.xyz[j+2]*=-1;g.nrm[j]*=-1;g.nrm[j+2]*=-1;}
  }
}
/** Coupled ends of each car in body coordinates: Nagano end, Nagoya end. */
export const ENDS=no=>{const half=no===6?10.475:10.4;return [no===1?null:half,no===6?null:no===1?-10.8575:-half];};
export function mountEnds({car,body}){
  const [a,b]=ENDS(car.no),geo=lod=>stock('car-ends-'+car.no,lod,g=>ends(g,a,b,car.no));
  const mesh=put(body,label(car,'car-end-fittings'),geo(1));
  let last=1;
  return {mesh,update(lod){if(lod!==last){mesh.geometry=geo(lod);last=lod;}}};
}
