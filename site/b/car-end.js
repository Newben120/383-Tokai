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
const SHELF=1.19;
/** Middle of the round fitting on the Nagoya ends of the trailers, local frame: x, y, |z|. */
export const RING=[-.350,.285,.976];
/** Shelf bracket under the end sill: short post, wide foot with cut corners. c is its middle, s the side. */
function shelf(g,c,s){
  g.soil=.66;const z=s*SHELF;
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
  shelf(g,-.083,1);
  const n=g.near?8:5,grey=tone('hoseGrey',0x6d6a62,.80);
  for(let i=0;i<4;i++){
    const end=JUMPERS(i);g.soil=.52;let p,q;
    if(LOOPS[no]){
      // The loop comes from behind the shelf, swings below it and rises again farther in, where a union joins it to dark cable.
      const l=loop(no,i),m=l.length-1,deep=1.098+i*.008,pts=l.map(([x,y],k)=>{const u=k/m,Z=1.178+(deep-1.178)*u*u;return [x-1.17*(SHELF-Z),y,Z];}),e=pts[m],b=pts[m-1],h=Math.hypot(e[0]-b[0],e[1]-b[1],e[2]-b[2]);
      g.cable(grey,[...(l[0][0]<-.2?[[pts[0][0]+.012,.905,1.120],[pts[0][0]+.006,.840,1.150]]:[[pts[0][0]+.004,.822,1.158]]),...pts],.0084,n,g.near?48:20);
      p=e;q=e.map((v,k)=>v+(v-b[k])/h*.052);
      g.cable('sole',[p,q,[(q[0]+end[0])/2+.012,Math.max(q[1],end[1])+.004,(q[2]*.45+end[2]*.55)],end],.0082,5,g.near?12:6);
    }else{
      const x=-.180+i*.024;p=[.008,.772-(i%2)*.022,.92];q=[.018,.770-(i%2)*.024,.86];
      g.cable(grey,[[x,.806,SHELF-.03],[x+.06,.796,SHELF-.05],[-.045+i*.006,.790,1.05-i*.02],p],.0082,n,g.near?24:12);
      g.cable('sole',[q,[.014,.768-(i%2)*.026,(.86+end[2])/2],end],.0082,5);
    }
    if(g.mid)g.rod('iron',p,q,.0135,n);
  }
}
/** Hose with thick sleeves: one course for both, each sleeve from fraction a to b of it, drawn in onto the hose where it ends. */
function sleeved(g,c,pts,r,R,parts,n,steps){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  g.wire(c,path.getPoints(steps).map(p=>p.toArray()),r,n);
  for(const [a,b] of parts){
    const m=Math.max(4,Math.round(steps*(b-a)*1.2));g.wire(c,Array.from({length:m+1},(_,k)=>path.getPoint(a+(b-a)*k/m).toArray()),R,n);
    if(g.mid)for(const [t,d] of [[a,-1],[b,1]])if(t>0&&t<1)g.turn(c,path.getPoint(t).toArray(),path.getTangent(t).multiplyScalar(d).toArray(),[[-.001,R],[.007,R*.94],[.013,r*1.04]],n);
  }
}
/** Nagoya end; local -z is the right-hand side of the car. */
function hanger(g,no){
  const s=-1,z=s*SHELF,n=g.near?10:6;
  shelf(g,-.182,s);
  g.box('painted',-.222,.735,z+.030,.044,.084,.040,.003);g.box('painted',-.226,.750,z,.140,.016,.060,.002);
  // Beam under the floor and the square plate at its end, a bolt in each corner.
  g.box('painted',-.378,.676,z+.026,.362,.080,.040,.004);
  g.box('painted',-.652,.616,z+.012,.216,.226,.032,.005);
  if(g.near)for(const i of pm)for(const j of pm)g.pin('edge',s,-.652+i*.086,.616+j*.091,z-.006,.0095,.007,6);
  if(no===3||no===5){g.soil=.18;g.rod('castDark',[-.668,.614,z-.012],[-.722,.614,z-.012],.024,n);g.rod('rub',[-.722,.614,z-.012],[-.812,.611,z-.008],.017,n);if(g.near)for(let i=0;i<4;i++)g.rod('rub',[-.740-i*.018,.614,z-.012],[-.746-i*.018,.614,z-.012],.0205,10);g.soil=.66;}
  else if(no===1)g.pin('castDark',s,-.652,.624,z-.006,.020,.022,8);
  g.soil=.50;
  // Three short hoses pass the upper outer corner of the square plate. Car 4 (photo 37): loops from the floor and back, in front
  // of the plate. Cars 3 and 5 (photos 35 and 33): from the terminal box over the corner to the tank. Car 1: behind the pipe,
  // course assumed.
  const near=(x,y,Z)=>[x+1.17*(SHELF-Z),y,s*Z];
  if(g.mid&&no!==2)for(let i=0;i<3;i++){const u=i*.024;
    g.cable('rustGrey',no===4?[near(-.845-u*.3,.915,1.090),near(-.800-u*.6,.815,1.150),near(-.752-u*.8,.735,1.198),near(-.726-u,.682+u*.4,1.212),near(-.742-u*.9,.648+u,1.213),near(-.795-u*.3,.655+u,1.206),near(-.848,.705+u*.7,1.176),near(-.893+u*.4,.790+u*.3,1.130),near(-.915+u*.5,.915,1.085)]
      :no===1?[[-.860,.812-i*.012,s*1.02],[-.760,.814-i*.010,s*1.060],[-.700+i*.020,.762,s*1.095],[-.740+i*.020,.712+i*.010,s*1.085],[-.860,.700+i*.012,s*1.01]]
      :[[-.815,.824-i*.012,s*(1.066+i*.004)],[-.725-u,.830-i*.012,s*(1.082+i*.006)],near(-.690-u*1.5,.824-i*.012,1.140),near(-.648-u*1.5,.805-i*.008,1.184),near(-.633-u*1.5,.765,1.207),near(-.660-u*1.4,.712+u*.2,1.212),near(-.715-u,.676+u*.7,1.212),near(-.775-u*.4,.664+u,1.186),[-.782,.666+u,s*1.140],[-.800,.668+u,s*1.080]],.0125,n,g.near?26:11);
  }
  // Terminal box above the tank, cars 3 and 5.
  if(g.mid&&(no===3||no===5)){g.box('painted',-.905,.812,s*1.075,.200,.062,.080,.004);g.box('painted',-.905,.848,s*1.075,.226,.008,.096,.001);if(g.near)for(let i=0;i<3;i++)g.box('soot',-.840-i*.064,.810,s*1.116,.034,.030,.004);}
  // Two hoses hang side by side from a clamp on the end of the beam in thick sleeves and return in a flat bow low above the
  // rail; on the trailers 1, 3 and 5 they end in a round fitting with yellow marks, together with the thinner ones (drawn with
  // the joint), on cars 2 and 4 they rise again, in sleeves once more, and run on behind the square plate.
  // Course read from photos 33, 35, 36, 37 and 38 of set A5, put onto the plane |z| = 1.19 (seen) and lined up on the edge of the
  // square plate; how far each point lies behind that plane follows from the fitting, whose depth is known from two photographs
  // (about 5 cm). On car 1 the hoses hang 12 cm farther in and vanish in the dark above y .38; that they turn inwards
  // and go up behind the beam there is assumed.
  const ring=no%2===1,seen=(x,y,Z)=>[x+1.17*(SHELF-Z),y,s*Z];
  if(no!==1){
    g.box('painted',-.152,.652,z+.026,.124,.042,.046,.003);
    if(g.mid){g.box('castDark',-.150,.682,z+.024,.075,.020,.034,.003);if(g.near)for(const i of pm)g.pin('edge',s,-.150+i*.026,.652,z+.002,.009,.007,6);}
  }
  for(let i=0;i<2;i++){
    const pts=no===1?(i?[[-.331,.400,1.046],[-.346,.346,1.062],[-.376,.302,1.064],[-.425,.266,1.056],[-.485,.250,1.040]]
        :[[-.307,.378,1.098],[-.326,.308,1.106],[-.368,.248,1.094],[-.430,.212,1.070],[-.500,.196,1.042]])
      :[...(i?[[-.128,.640,1.166],[-.143,.520,1.162],[-.172,.400,1.150]]:[[-.174,.640,1.166],[-.186,.520,1.162],[-.207,.410,1.150]]),
        ...(ring?(i?[[-.225,.310,1.128],[-.270,.250,1.108],[-.345,.204,1.076],[-.430,.190,1.042],[-.515,.208,1.010]]:[[-.236,.332,1.126],[-.285,.284,1.104],[-.360,.243,1.072],[-.450,.226,1.035],[-.530,.236,1.004]])
          :i?[[-.205,.330,1.132],[-.250,.283,1.115],[-.305,.249,1.092],[-.365,.231,1.064],[-.430,.227,1.034],[-.505,.239,1.004],[-.580,.264,.974],[-.650,.299,.950],[-.715,.346,.930],[-.772,.402,.914]]
            :[[-.240,.352,1.130],[-.285,.314,1.112],[-.340,.290,1.088],[-.405,.277,1.060],[-.475,.275,1.030],[-.550,.286,1.000],[-.620,.311,.974],[-.688,.350,.950],[-.745,.397,.932],[-.796,.452,.916]])];
    const tail=no===1?[[-.340,.224+i*.038,s*.996],[-.350,.246+i*.032,s*.968]]:ring?[[RING[0]+.030-i*.020,RING[1]-i*.020-.022,s*(RING[2]+.006)]]:[[-.522-i*.018,.560,s*.892],[-.565-i*.02,.720,s*.866],[-.580-i*.02,.905,s*.852]];
    const head=no===1?(i?[[-.138,.905,.880],[-.138,.765,.894],[-.142,.635,.928],[-.150,.515,.986]]:[[-.192,.905,.900],[-.192,.760,.918],[-.194,.620,.962],[-.196,.495,1.034]]).map(q=>[q[0],q[1],s*q[2]]):[],line=[...head,...pts.map(q=>seen(...q)),...tail],m=line.length-1;
    sleeved(g,'rustGrey',line,.0145,.0215,no===1?[[0,(i?7.4:7.6)/m]]:ring?[[0,(no===5?3.6:2.3)/m]]:[[0,2.7/m],[(i?9.4:8.6)/m,(m-1.4)/m]],n,g.near?52:22);
  }
  if(ring){
    // Open round fitting, black inside, its rim marked yellow in four places.
    const [x,y,r]=[RING[0],RING[1],s*RING[2]];g.soil=.22;
    g.turn('castDark',[x,y,r+.030],[0,0,s],[[0,.030],[0,.066],[.008,.072],[.030,.072],[.038,.064],[.038,.048],[.014,.044]],g.near?24:12);
    g.rod('vent',[x,y,r+.030-s*.002],[x,y,r+.030+s*.016],.046,g.near?20:10);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.12;g.box('ochre',x+.069*Math.cos(a),y+.069*Math.sin(a),r+.030+s*.032,.020,.014,.018,.002);}
    g.soil=.50;
  }
  if(no===1){
    g.soil=.40;g.wire('painted',[[-.396,.872,s*1.205],[-.396,.802,s*1.205],[-.421,.778,s*1.205],[-.610,.776,s*1.205],[-.662,.752,s*1.205],[-.702,.660,s*1.205],[-.732,.540,s*1.205],[-.734,.370,s*1.200],[-.716,.300,s*1.170],[-.620,.262,s*1.090],[-.500,.262,s*.985],[-.420,.272,s*.925],[-.350,.285,s*.918]],.0255,g.near?12:7);
    // Hung from the shelf: a strip with two short ties, an angle at its outer end and a second leg with a slanting strut (photo 36).
    g.soil=.66;g.box('painted',-.150,.742,z+.004,.320,.010,.046,.001);for(const x of [-.118,-.245])g.box('painted',x,.762,z+.020,.022,.046,.012);
    g.plate('painted',[[.004,.737],[.004,.502],[-.050,.502],[-.050,.668],[-.112,.737]],z,.010);
    g.plate('painted',[[-.190,.505],[-.244,.505],[-.244,.664],[-.190,.622]],z,.012);g.plate('painted',[[-.243,.690],[-.243,.655],[-.306,.720],[-.306,.742],[-.288,.742]],z+.010,.008);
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
