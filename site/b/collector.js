/** B • C-PS27 single-arm pantograph of cars 2, 4 and 6.
 * Linkage solved from both sides (A5 right side 2026-02-05, A7 left side 2010): shaft, knuckle, head and the
 * lug of the tie rod were inverted from the solved cameras and fitted as a real four-bar whose head rises
 * within 3 cm of a vertical; folded height 3,850 mm over the strips (published). Sections, base frame,
 * insulators and covers follow the same photographs; depths (z) of parts seen from one side are estimates.
 * The sliding-strip envelope is computed against the D/E display wire (not an analysis of forces). */
import {pm,put,label,stock,frame,clamp,tone} from './shop.js';
import {skin} from './gate-coupler.js';
import {sampleTrack} from '../e/track.js';
const HX=7.525,CLOSED=3.739,STRIP_PITCH=.229,TIP=.111;
/** Shaft P, foot of the tie rod T, lower arm, upper arm, lug (length, angle in the upper arm's frame), tie rod. */
export const SHAFT=[7.5948,3.7182],FOOT=[8.0801,3.6431],LOWER=1.0381,UPPER=1.1063,LUG=.1837,LUG_ANGLE=2.947,TIE=.7404,TIE_Z=-.082;
/** Levelling rod of the head: pin on the lower arm (its frame), pin on the head (its frame), length. */
export const LEVEL={a:[.0257,-.0285],b:[.1209,-.0499],z:-.058};
function contact(car,s,motion,pose){
  const k=motion?.k||0,b=motion?.bank||0,r=pose?.roll||0;
  const n=Math.floor(s/40),wire=(n%2===0?.125:-.125)*(1-2*(s/40-n));
  const w=sampleTrack(s,k,b,5,wire);
  const a=pose?.yaw||0,x=w.x-(pose?.x??car.x),y=w.y-(pose?.y||0),z=w.z-(pose?.z||0);
  const z1=Math.sin(a)*x+Math.cos(a)*z,y1=Math.cos(b)*y+Math.sin(b)*z1-car.pivotY,z2=-Math.sin(b)*y+Math.cos(b)*z1;
  return {x:Math.cos(a)*x-Math.sin(a)*z,y:Math.cos(r)*y1+Math.sin(r)*z2+car.pivotY,
    z:-Math.sin(r)*y1+Math.cos(r)*z2};
}
function wireAt(car,x,m,p){
  let s=car.x+x,w;
  for(let i=0;i<4;i++){w=contact(car,s,m,p);s+=x-w.x;}
  return w;
}
/** Position of the linkage for one angle of the lower arm. */
export function linkage(alpha){
  const ex=SHAFT[0]+LOWER*Math.cos(alpha),ey=SHAFT[1]+LOWER*Math.sin(alpha),dx=FOOT[0]-ex,dy=FOOT[1]-ey,l=Math.hypot(dx,dy);
  const lug=Math.atan2(dy,dx)+Math.acos(clamp((LUG*LUG+l*l-TIE*TIE)/(2*LUG*l),-1,1)),beta=lug-LUG_ANGLE;
  const gx=ex+LUG*Math.cos(lug),gy=ey+LUG*Math.sin(lug);
  return {alpha,beta,ex,ey,gx,gy,hx:ex+UPPER*Math.cos(beta),hy:ey+UPPER*Math.sin(beta),gamma:Math.atan2(gy-FOOT[1],gx-FOOT[0])};
}
function rise(hy){
  let a=clamp(.06+(hy-CLOSED)*.52,.02,.85);
  for(let i=0;i<12;i++){
    const f=linkage(a).hy-hy;if(Math.abs(f)<1e-12)break;
    a=clamp(a-f/((linkage(a+1e-5).hy-linkage(a-1e-5).hy)/2e-5),-.02,.90);
  }
  return linkage(a);
}
export function solveCollector(car,motion,pose,fraction){
  const t=clamp(fraction,0,1);let x=HX,a,b,pitch,v;
  // The head drifts a few millimetres along the car while it rises: the wire is read where the strips are.
  for(let i=0;i<4;i++){
    a=wireAt(car,x-STRIP_PITCH/2,motion,pose);b=wireAt(car,x+STRIP_PITCH/2,motion,pose);
    pitch=t*Math.atan2(b.y-a.y,STRIP_PITCH);
    v=rise(CLOSED+((a.y+b.y)*.5-TIP/Math.cos(pitch)-CLOSED)*t);
    if(Math.abs(v.hx-x)<1e-9)break;x=v.hx;
  }
  const c=Math.cos(v.alpha),s=Math.sin(v.alpha),lx=v.ex+LEVEL.a[0]*c-LEVEL.a[1]*s,ly=v.ey+LEVEL.a[0]*s+LEVEL.a[1]*c;
  const p=Math.cos(pitch),q=Math.sin(pitch),mx=v.hx+LEVEL.b[0]*p-LEVEL.b[1]*q,my=v.hy+LEVEL.b[0]*q+LEVEL.b[1]*p;
  return {...v,bx:SHAFT[0],by:SHAFT[1],fx:FOOT[0],fy:FOOT[1],pitch,lx,ly,mx,my,lambda:Math.atan2(my-ly,mx-lx),level:Math.hypot(mx-lx,my-ly),
    wireA:a,wireB:b,contact:t===1&&Math.max(Math.abs(a.z),Math.abs(b.z))<STRIP_HALF};
}
export const LEVEL_ROD=(()=>{const l=[.1,.3,.5,.62].map(a=>{const v=linkage(a),c=Math.cos(a),s=Math.sin(a);
  return Math.hypot(v.hx+LEVEL.b[0]-v.ex-LEVEL.a[0]*c+LEVEL.a[1]*s,v.hy+LEVEL.b[1]-v.ey-LEVEL.a[0]*s-LEVEL.a[1]*c);});return l.reduce((x,y)=>x+y)/l.length;})();

/** Box section with chamfered edges through stations [x, y, height, width]. */
function spar(g,c,st,chamfer=.012){
  const ring=([x,y,h,w])=>{const a=h/2,b=w/2,q=g.mid?Math.min(chamfer,a*.6,b*.6):0;
    return q?[[x,y+a,b-q],[x,y+a-q,b],[x,y-a+q,b],[x,y-a,b-q],[x,y-a,-b+q],[x,y-a+q,-b],[x,y+a-q,-b],[x,y+a,-b+q]]:[[x,y+a,b],[x,y-a,b],[x,y-a,-b],[x,y+a,-b]];};
  const R=st.map(ring),n=R[0].length;
  for(let i=1;i<R.length;i++)for(let j=0;j<n;j++){const k=(j+1)%n,m=[(R[i-1][j][0]+R[i][k][0])/2,(st[i-1][1]+st[i][1])/2,0],f=[R[i-1][j],R[i][j],R[i][k],R[i-1][k]],o=f.reduce((s,p)=>[s[0],s[1]+p[1]/4-m[1]/4,s[2]+p[2]/4],[0,0,0]);
    g.face(c,f,o);}
  g.face(c,R[0],[-1,0,0]);g.face(c,R.at(-1),[1,0,0]);
}
const INSULATORS=[[8.33,-.5],[8.33,.5],[7.36,-.5],[7.36,.5]],DECK=3.366,CAP=3.605;
/** Low post: flared foot casting, two cream sheds, two-step cap (measured height 3.367-3.63, sheds 19 cm). */
function post(g,x,z){
  const n=g.near?28:g.mid?16:8,rings=[[0,.214,.146,8],[.024,.212,.144,8],[.027,.178,.128,8],[.050,.172,.126,8],[.053,.156,.120,7],[.098,.131,.113,6],[.142,.106,.105,4]].filter((_,i)=>g.mid||i%2===0);
  const P=rings.map(([h,a,b,p])=>Array.from({length:n},(_,i)=>{const t=2*Math.PI*(i+.5)/n,c=Math.cos(t),s=Math.sin(t),k=(Math.abs(c)**p+Math.abs(s)**p)**(-1/p);return [x+a*k*c,DECK+h,z+b*k*s];}));
  skin(g,i=>tone('castGrey',0x7a6a58,.10+.22*(1-i/(rings.length-1))),P,p=>[p[0]-x,.05,p[2]-z]);
  g.turn('castDark',[x,DECK+.14,z],[0,1,0],[[0,.098],[.004,.092],[.004,0]],n);
  const s=g.near?24:g.mid?14:8,cream=tone('porcelain',0xd8cba6,.38);
  if(g.mid){
    g.turn(cream,[x,3.506,z],[0,1,0],[[0,.066],[.002,.083],[.009,.087],[.018,.083],[.028,.066],[.036,.056],[.037,.056]],s);
    g.turn(cream,[x,3.543,z],[0,1,0],[[0,.056],[.001,.089],[.009,.096],[.018,.092],[.030,.074],[.040,.060]],s);
    g.turn('castDark',[x,3.583,z],[0,1,0],[[0,.060],[0,.080],[.015,.082],[.017,.073],[.038,.071],[.042,.062],[.042,0]],s);
    g.rod('pin',[x,3.625,z],[x,3.640,z],.017,g.near?8:6);
    if(g.near)for(const i of pm)for(const j of pm){g.rod('iron',[x+i*.186,3.386,z+j*.112],[x+i*.186,3.412,z+j*.112],.012,6);g.rod('pin',[x+i*.186,3.408,z+j*.112],[x+i*.186,3.420,z+j*.112],.017,6);}
  }else{g.rod(cream,[x,3.506,z],[x,3.583,z],.088,s);g.rod('castDark',[x,3.583,z],[x,3.627,z],.076,s);}
}
/** Upturned handle: legs at (x,z) and (x+dx,z+dz), round top. */
const handle=(g,c,x,z,y0,y1,dx,dz,r=.0065)=>{const p=[[x,y0,z]];for(let i=0;i<=6;i++){const t=Math.PI*(1-i/6),k=(1+Math.cos(t))/2,l=Math.hypot(dx,dz)/2;p.push([x+dx*k,y1-l+l*Math.sin(t),z+dz*k]);}p.push([x+dx,y0,z+dz]);g.wire(c,p,r,g.near?7:4);};
function base(g){
  for(const [x,z] of INSULATORS){
    post(g,x,z);
    // Flat bar from the cap to the frame, with the plate hanging at its inner end (photos 33, 35).
    const s=Math.sign(z);
    g.box('iron',x-.005,CAP+.012,s*.375,.074,.016,.20);
    if(g.mid)g.box('beamGrey',x+(x>8?.05:-.05),3.560,s*.285,.012,.090,.075);
  }
  const rail='beamGrey';
  for(const s of pm){
    // Angle iron along the car: deep towards the coupled end, shallow over the shaft (photos 49, 50).
    g.box(rail,8.100,3.590,s*.248,.40,.050,.012,.002);g.box(rail,8.100,3.612,s*.228,.40,.008,.052);
    g.box(rail,7.615,3.594,s*.246,.57,.036,.012,.002);g.box(rail,7.615,3.609,s*.226,.57,.007,.050);
    // Shaft bearing: two upright plates with the bore showing between them.
    for(const d of [-.012,.036]){const z=s*(.200+d);
      g.plate('castGrey',[[7.500,3.612],[7.512,3.700],[7.540,3.752],[7.650,3.752],[7.682,3.700],[7.694,3.612]],z,.010);
      if(g.near)g.pin('sole',s,SHAFT[0],SHAFT[1],z+s*.0052,.030,.0012,12);}
    if(g.near)for(const x of [7.53,7.665])g.pin('pin',s,x,3.640,s*.241,.009,.010,6);
  }
  for(const x of [7.36,8.33])g.box('plate',x,3.585,0,.060,.040,.48,.004);
  // Covered spring cylinder below the arm foot, off the centre line to the left.
  g.box('painted',7.810,3.641,-.105,.300,.050,.090,.006);
  if(g.mid){g.box('plate',7.965,3.638,-.105,.018,.076,.112,.003);g.box('rust',7.80,3.6685,-.105,.24,.004,.050);}
  // Right-hand trunk: plain folded sheet whose top climbs a little to the drum at its coupled end.
  g.plate(tone('castGrey',0x8f8468,.35),[[7.400,3.600],[7.420,3.655],[7.600,3.716],[8.180,3.740],[8.205,3.735],[8.205,3.585],[7.600,3.585]],.155,.090);
  if(g.mid){
    g.turn('iron',[8.268,3.692,.105],[0,0,1],[[0,0],[0,.060],[.100,.060],[.104,.052],[.104,.040],[.070,.034],[.070,0]],g.near?22:12);
    g.pin('pin',1,8.268,3.692,.168,.013,.030,8);
    g.plate(tone('castGrey',0x8f7a55,.35),[[8.318,3.560],[8.318,3.716],[8.345,3.728],[8.425,3.722],[8.432,3.700],[8.432,3.560]],.155,.080);
    g.box('sole',8.262,3.600,.155,.110,.060,.080);
  }
  // Inner face of the trunk catches the sky (photos 49, 50); below its end a bracket sloping to the coupling.
  g.plate('washed',[[8.040,3.640],[8.040,3.728],[8.176,3.735],[8.200,3.730],[8.200,3.640]],.104,.012);
  g.plate('beamGrey',[[8.490,3.560],[8.470,3.604],[8.350,3.620],[8.262,3.590],[8.265,3.535],[8.350,3.535]],.145,.085);
  // Feet of the tie rod and of the drum.
  for(const s of pm)g.plate('castGrey',[[8.030,3.560],[8.040,3.655],[8.066,3.676],[8.094,3.676],[8.120,3.655],[8.140,3.560]],TIE_Z+s*.028,.010);
  g.box('plate',8.085,3.575,TIE_Z,.13,.030,.075);
  if(!g.mid)return;
  g.pin('pin',-1,FOOT[0],FOOT[1],TIE_Z-.030,.014,.014,8);
  // Release handle (stepped rod) and lifting eyes.
  g.wire('beamGrey',[[7.975,3.610,-.172],[7.975,3.704,-.172],[7.985,3.716,-.172],[8.095,3.722,-.172],[8.104,3.730,-.172],[8.108,3.740,-.172],[8.118,3.746,-.172],[8.170,3.746,-.172]],.011,g.near?9:5);
  g.rod('beamGrey',[8.104,3.726,-.172],[8.104,3.610,-.172],.010,g.near?8:5);
  handle(g,'beamGrey',8.090,-.262,3.600,3.728,.034,0);handle(g,'beamGrey',7.300,-.262,3.600,3.700,.036,0);
  handle(g,'beamGrey',7.905,.262,3.600,3.700,.034,0);handle(g,'beamGrey',8.015,.262,3.600,3.706,.034,0);
  g.rod('beamGrey',[7.262,3.600,.02],[7.262,3.650,.02],.018,g.near?10:6);g.rod('sole',[7.262,3.650,.02],[7.262,3.668,.02],.025,g.near?10:6);
  g.box('plate',7.310,3.594,0,.13,.012,.44);
  // Main terminal on the end plate of the trunk: clamp with its stud.
  g.box('castGrey',8.400,3.676,.088,.050,.052,.048,.005);g.box('castGrey',8.392,3.708,.088,.030,.022,.040,.003);
  g.rod('hoseGrey',[8.415,3.672,.080],[8.498,3.656,.050],.010,g.near?8:5);g.rod('pin',[8.484,3.658,.055],[8.516,3.653,.044],.018,g.near?8:5);
  // Bonding leads down to the roof, one on either side.
  g.cable('hoseGrey',[[7.700,3.606,-.258],[7.745,3.602,-.285],[7.800,3.555,-.315],[7.846,3.455,-.335],[7.862,3.372,-.345]],.012,g.near?8:5,g.near?14:6);
  g.cable('hoseBrown',[[7.700,3.602,.255],[7.665,3.590,.290],[7.625,3.530,.335],[7.590,3.440,.375],[7.572,3.372,.395]],.013,g.near?8:5,g.near?14:6);
  if(g.near)for(const [x,z] of [[7.862,-.345],[7.572,.395]])g.turn('castDark',[x,DECK,z],[0,1,0],[[0,.034],[.012,.032],[.018,.018],[.030,.016]],10);
}
const ARM=tone('painted',0xa9925f,.30);
function lower(g){
  // Shaft across the car, then one square spar; it runs below the line of its pins to clear the upper arm.
  g.turn('plate',[0,0,-.236],[0,0,1],[[0,0],[0,.026],[.030,.026],[.030,.040],[.442,.040],[.442,.026],[.472,.026],[.472,0]],g.near?18:8);
  spar(g,ARM,[[-.020,-.004,.096,.104],[.060,-.006,.092,.098],[.110,-.012,.080,.074],[.930,-.042,.064,.062]]);
  for(const s of pm)g.plate(tone('iron',0x7a6a54,.3),[[.905,-.080],[.905,-.012],[.955,.024],[LOWER-.012,.062],[LOWER+.032,.056],[LOWER+.062,.014],[LOWER+.056,-.036],[LOWER+.012,-.062],[.960,-.074]],s*.041,.012);
  if(!g.mid)return;
  g.box('plate',.890,-.042,0,.026,.076,.074,.003);
  g.rod('pin',[LOWER,0,-.058],[LOWER,0,.058],.017,g.near?10:6);
  g.pin('pin',-1,LOWER+LEVEL.a[0],LEVEL.a[1],-.040,.012,.026,8);
  if(g.near)for(const s of pm){g.pin('edge',s,LOWER,0,s*.047,.034,.007,14);for(const x of [.922,.950])g.pin('pin',s,x,-.042,s*.047,.009,.007,6);
    for(const y of [-.024,.022])g.pin('pin',s,.030,y-.004,s*.050,.009,.008,6);}
}
function upper(g){
  // Local +x runs from the knuckle to the head and +y points down when folded: the spar lies on the other side.
  spar(g,ARM,[[-.020,-.030,.066,.056],[.060,-.044,.070,.058],[.700,-.040,.056,.050],[1.040,-.018,.042,.042],[UPPER+.016,-.004,.036,.036]]);
  // Stiffening plates widening the spar short of the head (photos 33, 36).
  g.plate(ARM,[[.560,-.062],[.640,-.074],[.720,-.084],[.780,-.089],[.835,-.086],[.890,-.074],[.960,-.052],[1.030,-.034],[1.030,-.012],[.560,-.028]],0,.034);
  // Lever beyond the knuckle, to which the tie rod is pinned.
  const c=Math.cos(LUG_ANGLE),s=Math.sin(LUG_ANGLE),at=(u,v)=>[u*c-v*s,u*s+v*c];
  g.plate(ARM,[at(-.036,.044),at(.050,.052),at(LUG-.02,.030),at(LUG+.022,.016),at(LUG+.024,-.014),at(LUG-.01,-.030),at(.03,-.046),at(-.03,-.040)],0,.056);
  const G=at(LUG,0);
  g.box(ARM,G[0],G[1],(TIE_Z-.02)/2,.044,.044,Math.abs(TIE_Z)-.040);
  // Tube across the end of the arm; the head swings on it.
  g.rod('plate',[UPPER,0,-.200],[UPPER,0,.200],.021,g.near?12:7);
  if(!g.mid)return;
  g.pin('pin',-1,G[0],G[1],TIE_Z+.030,.015,.066,g.near?10:6);
  // Curved guard over the knuckle.
  const bow=[];for(let i=0;i<=8;i++){const t=-3.15+i*.215;bow.push([.086*Math.cos(t),.086*Math.sin(t),0]);}
  for(const q of pm)g.wire('beamGrey',bow.map(([x,y])=>[x,y,q*.052]),.008,g.near?7:4);
  if(g.near){
    for(const q of pm){g.pin('edge',q,0,0,q*.026,.030,.006,12);for(const x of [.69,.81,.98])g.pin('pin',q,x,-.052+(x>.9?.02:0),q*.024,.008,.007,6);}
    for(const q of pm)g.box('plate',UPPER,0,q*.046,.054,.054,.014,.003);
  }
}
function tie(g){
  const c='alum';
  g.rod(c,[.060,0,0],[TIE-.060,0,0],.0125,g.near?10:6);
  for(const x of [0,TIE]){const d=x?-1:1;g.rod('plate',[x+d*.012,0,0],[x+d*.135,0,0],.018,g.near?10:6,.015);g.pin('plate',-1,x,0,.014,.026,.028,10);}
  if(g.near)for(const x of [.150,TIE-.150])g.rod('pin',[x-.010,0,0],[x+.010,0,0],.020,6);
}
function level(g){
  g.rod('alum',[0,0,0],[LEVEL_ROD,0,0],.0105,g.near?9:5);
  for(const x of [0,LEVEL_ROD]){g.pin('plate',-1,x,0,.010,.019,.020,8);if(g.near)g.rod('plate',[x?x-.09:.02,0,0],[x?x-.02:.09,0,0],.0145,8);}
}
/** Head: two sliding strips on channels, a dark cross frame below, and at each end a short curved tip with a
 * long straight horn beside it (photos 36, 50). Strip 1.20 m, 1.88 m over the horns (estimate from the photographs). */
export const STRIP_HALF=.600;
function shoe(g){
  for(const s of pm){
    g.box('sole',0,-.002,s*.250,.090,.050,.440,.005);
    g.box('sole',0,.022,s*.485,STRIP_PITCH-.040,.034,.050,.005);
    if(g.mid){
      for(const a of pm)g.rod('sole',[a*.055,.010,s*.420],[a*.092,.046,s*.500],.016,g.near?8:6);
      g.rod('iron',[0,-.030,s*.300],[0,-.030,s*.500],.020,g.near?10:6);
      if(g.near){g.rod('pin',[-.075,.010,s*.485],[.075,.010,s*.485],.011,8);g.box('plate',0,-.018,s*.514,.120,.050,.010,.002);}
    }
  }
  if(g.mid)g.plate('plate',[[-.030,.020],[.030,.020],[LEVEL.b[0]+.018,LEVEL.b[1]+.014],[LEVEL.b[0]+.018,LEVEL.b[1]-.016],[LEVEL.b[0]-.016,LEVEL.b[1]-.016],[-.030,-.024]],LEVEL.z+.014,.010);
  for(const d of pm){
    const x=d*STRIP_PITCH*.5;
    g.box('iron',x,.046,0,.066,.044,2*STRIP_HALF+.030,.004);
    g.box('plate',x,.074,0,.058,.014,2*STRIP_HALF+.012,.003);
    g.box('carbon',x,.095,0,.056,.028,2*STRIP_HALF,.004);
    g.box('rim',x,.1095,0,.052,.003,2*STRIP_HALF-.020);
    for(const s of pm){
      const horn=s>0?'plate':tone('hoseGrey',0xc9c6bb,.45),n=g.near?10:6;
      // Short tip continuing the strip and, inside the pair, the long horn.
      g.wire(horn,[[x+.016*d,.092,s*.585],[x+.016*d,.094,s*.640],[x+.016*d,.084,s*.676],[x+.016*d,.058,s*.702],[x+.016*d,.012,s*.716]],.0145,n);
      g.wire(horn,[[x-.018*d,.074,s*.560],[x-.018*d,.078,s*.660],[x-.018*d,.068,s*.704],[x-.018*d,.040,s*.738],[x-.018*d,.004,s*.768],[x-.018*d,-.090,s*.846],[x-.018*d,-.190,s*.930]],.0135,n);
      g.box('edge',x,.050,s*.600,.074,.052,.050,.005);
      if(g.near){g.pin('pin',s,x+.018,.050,s*.625,.009,.010,6);g.pin('pin',s,x-.018,.036,s*.625,.009,.010,6);
        for(const off of [.150,.360])g.box('edge',x,.044,s*off,.071,.050,.026,.003);}
      // Shunts hanging in loops outside the strips.
      if(g.mid)g.cable('hoseGrey',[[x+d*.034,.070,s*(d>0?.330:.452)],[x+d*.042,.020,s*(d>0?.332:.456)],[x+d*.028,-.050,s*(d>0?.318:.440)],[x-d*.020,-.082,s*(d>0?.270:.392)],[x-d*.070,-.050,s*(d>0?.215:.330)],[x-d*.098,-.022,s*(d>0?.190:.300)]],.0065,g.near?6:4,g.near?14:6);
    }
  }
}
export function pantograph({body,car}){
  if(!car.powered)return null;
  const baseNode=frame(body,label(car,'C-PS27','A'));
  const parts={base,lower,upper,tie,level,shoe},nodes={};
  const geom=(name,lod)=>stock('pan-'+name,lod,parts[name]);
  for(const name of Object.keys(parts))nodes[name]=put(baseNode,label(car,'ps27-'+name,'A'),
    geom(name,1),0,0,0,!['tie','level'].includes(name));
  let lastT=NaN,lastK=NaN,lastB=NaN,lastR=NaN,detail=1;
  function move(node,x,y,z,theta){
    node.position.set(x,y,z);node.rotation.z=theta;
  }
  function update(motion,pose,lod){
    if(lod!==detail){
      for(const name of Object.keys(nodes))nodes[name].geometry=geom(name,lod);
      detail=lod;
    }
    const t=motion?.panto??1,k=motion?.k||0,b=motion?.bank||0,r=pose?.roll||0;
    if(t===lastT&&k===lastK&&b===lastB&&r===lastR)return;
    const v=solveCollector(car,motion,pose,t);
    move(nodes.lower,v.bx,v.by,0,v.alpha);
    move(nodes.upper,v.ex,v.ey,0,v.beta);
    move(nodes.tie,v.fx,v.fy,TIE_Z,v.gamma);
    move(nodes.level,v.lx,v.ly,LEVEL.z,v.lambda);
    move(nodes.shoe,v.hx,v.hy,0,v.pitch);
    lastT=t;lastK=k;lastB=b;lastR=r;
  }
  return {baseNode,nodes,update};
}
