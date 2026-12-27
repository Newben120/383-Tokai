import * as T from 'three';
import {wallTables,infoDisplay,baggageNote,crown,PAINT} from './parts.js';
import {Batch,group} from './mesh.js';
import {station} from '../a/stations.js';
/* The two crew cabs. Display geometry only: legends, screens and positions of controls are not operating instructions.
 *
 * Kuro 383 end. Commons 67 (快速踊り子, 2023-07-11, CC BY-SA 4.0) was registered against the exterior model: vanishing point and
 * gauge of the track, the windscreen pillars, the small side window. The camera stands 1.61 m above the floor with a 25 mm-equivalent
 * lens and the residual is under 10 px in 1920 (qa/phase3/R/cab67.md). Lengths below are read through that camera and are given in
 * its frame: x along the car with the nose already in its published place, h above the finished floor, z to the right facing Nagano.
 * The view from the saloon (うみねこFlying 9 and 10) supplies the counters and the partition.
 *
 * Kumoha 383 end. The driver also sits on the left, so the same desk is turned round, not mirrored. What differs is taken from
 * 鉄道ホビダス 2024-08-20 (deck side of the cab, gangway door, assistant's counter), 車内観察日記 15 and 16 and 抜け蔵 37: a passage
 * runs through the middle, and the long console on the driver's right is cut down to a short cheek. Equipment that no photograph
 * of this end shows is listed as estimated in docs/phase3/SPEC.md. */
const SLATE=0x5a6066,DARK=0x434a4f,DEEP=0x32373c,TOP=0x666d73,TRIM=0x17181a,SATIN=0xb4b7b4,FACE=0x525860,INK=0x1d1f21,BRIGHT=0xc9ccc9;
const NOSE1=.1145,DESK={x:9.415,z:-.785};
const V=(x,h,z)=>new T.Vector3(x,h,z);
/** Matrix of a panel: origin, its own X and Y directions; +Z looks out of the panel. */
function plane(o,x,y){const X=x.clone().normalize(),Y=y.clone().addScaledVector(X,-y.dot(X)).normalize(),Z=X.clone().cross(Y);return new T.Matrix4().makeBasis(X,Y,Z).setPosition(o);}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
/** Moulded cowl. Each station gives four points: foot and top of the inner face, top and foot of the outer one; the two top edges are rolled. */
function cowl(b,stations,{r0=.030,r1=.060,end=.055,paint=SLATE}={}){
 const K=4,turn=(a,p,c,r)=>{const la=Math.hypot(...a.map((v,i)=>v-p[i])),lc=Math.hypot(...c.map((v,i)=>v-p[i])),A=lerp(p,a,Math.min(.45,r/la)),C=lerp(p,c,Math.min(.45,r/lc)),o=[];for(let k=0;k<=K;k++){const t=k/K;o.push(A.map((v,i)=>v*(1-t)*(1-t)+2*p[i]*t*(1-t)+C[i]*t*t));}return o;};
 // A section drawn in by d on every side but the foot: the ends close along a quarter circle.
 const ring=(q,d=0)=>{const mid=[0,2].map(i=>(q[0][i]+q[3][i])/2),half=Math.hypot(q[0][0]-q[3][0],q[0][2]-q[3][2])/2||1,k=Math.min(.9,d/half),P=q.map((p,i)=>[p[0]+(mid[0]-p[0])*k*(i===1||i===2?.8:1),i===0||i===3?p[1]:p[1]-d,p[2]+(mid[1]-p[2])*k*(i===1||i===2?.8:1)]),o=[P[0],...turn(P[0],P[1],P[2],r0),...turn(P[1],P[2],P[3],r1),P[3]];return o.map((p,i)=>[...p,i<2?1:i<=K+1?1.14:i<=K+3?1.22:1.05]);};
 const S=stations.slice(),first=S[0],last=S.at(-1),shift=(q,p,d)=>{const f=[0,2].map(i=>q[0][i]-p[0][i]),l=Math.hypot(...f);return q.map(v=>[v[0]+f[0]/l*d,v[1],v[2]+f[1]/l*d]);};
 const close=(q,p)=>Array.from({length:6},(_,i)=>{const a=(5-i)/5*Math.PI/2*.94;return ring(shift(q,p,end*Math.sin(a)),end*(1-Math.cos(a)));}),R=[...close(first,S[1]),...S.slice(1,-1).map(q=>ring(q)),...close(last,S.at(-2)).reverse()];
 b.skin('cabTop',paint,R,{closed:false,uv:3,flip:true});
 for(const [i,s] of [[0,1],[R.length-1,-1]]){const q=R[i].map(p=>p.slice(0,3)),n=q.length,c=[0,1,2].map(k=>q.reduce((a,p)=>a+p[k],0)/n);for(let k=0;k<n;k++){const a=q[(k+n-1)%n],e=q[k],tri=s>0?[c,a,e]:[c,e,a];b.quad('cabTop',paint,...tri,tri[2]);}}
}
/** Slab with a black nosing round a worktop outline [x,z]; `sides` closes it down to the floor. */
function worktop(b,hi,outline,h,{sides=true,inset=.012,edge=.034}={}){
 b.prism('cabTop',TOP,outline,h-edge/2,edge,{flat:true,bevel:.006,uv:3});
 if(sides){const area=outline.reduce((a,p,i)=>{const q=outline[(i+1)%outline.length];return a+p[0]*q[1]-q[0]*p[1];},0),n=outline.length;
  const P=outline.map((p,i)=>{const a=outline[(i+n-1)%n],c=outline[(i+1)%n],u=[p[0]-a[0],p[1]-a[1]],v=[c[0]-p[0],c[1]-p[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1,s=area>0?1:-1,nx=-(u[1]/lu+v[1]/lv)*s,nz=(u[0]/lu+v[0]/lv)*s,l=Math.hypot(nx,nz)||1,k=Math.min(2,2/l);return [p[0]+nx/l*inset*k,p[1]+nz/l*inset*k];});
  for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],f=(y0,y1,c,o=0)=>{const Q=[[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]],[q[0],y0,q[1]]];if(area<0)Q.reverse();b.quad('cabTop',c,...Q,[0,0,Math.hypot(q[0]-p[0],q[1]-p[1])*3,(y1-y0)*3]);};f(.06,h-edge+.002,DARK);f(0,.06,DEEP);}}
}
const nosing=(hi,pts,h,r=.012,bend=.05)=>hi.pipe('panel',TRIM,pts.map(([x,z])=>[x,h,z]),[r,r*1.25],8,{bend,up:[0,1,0]});
/** Things that stand on a panel. All are drawn in the plane of the panel: u to the right, v up, +Z towards the driver. */
const kit=p=>({
 tag:(id,u,v,w,h,z=.0012)=>p.tag(id,u,v,z,w,h,0,1),
 gauge(id,u,v,r){p.bezel('panel',INK,u,v,0,r*2+.018,r*2+.018,r+.009,[[0,0],[.001,.012],[.006,.016],[.010,.010]],[0,0,0],{n:7});p.tagdisc(id,u,v,.0065,r,0,1,40);p.bezel('metal',BRIGHT,u,v,0,r*2+.004,r*2+.004,r+.002,[[0,.010],[.002,.013],[.005,.007]],[0,0,0],{n:7});},
 screw(u,v,r=.006){p.rod('metal',BRIGHT,u,v,0,u,v,.003,r,8);},
 toggle(u,v,{w=.020,h=.052,up=1,ink=INK,lever=BRIGHT,label=true}={}){p.plate('panel',INK,u,v,.0035,w,h,.007,.002,[0,0,0],{n:1,back:false});p.rod(lever===BRIGHT?'metal':'panel',lever,u,v,.006,u,v+up*.012,.030,.0046,8);p.box('panel',ink,u,v+up*.013,.031,.0095,.0085,.013);if(label)p.tag('capTall',u,v-h*.5-.024,.0012,w*.62,.040,0,1);},
 rocker(u,v,w=.040,h=.046){p.plate('panel',INK,u,v,.003,w,h,.006,.003,[0,0,0],{n:1,back:false});p.plate('panel',0x2a2e32,u,v,.009,w*.42,h*.62,.010,.003,[.25,0,0],{n:1,back:false});p.tag('capDark',u+w*.72,v,.0012,.012,.030,0,1);},
 knob(u,v,r,l,ink=INK){p.rod('metal',SATIN,u,v,0,u,v,.004,r*1.45,20);p.rod('panel',ink,u,v,.003,u,v,l,r,16);p.box('panel',0x3a3f43,u,v,l+.001,r*.34,r*1.7,.004);},
 button(u,v,r,ink,l=.012,ring=true){if(ring)p.rod('metal',BRIGHT,u,v,0,u,v,.006,r*1.32,20);p.rod('panel',ink,u,v,.004,u,v,l,r,18);},
});
function needle(ctx,matrix,u,v,r,z=.010){
 const {s,mat,near,slides}=ctx,holder=group(near,'speedometer'),n=new Batch(mat);
 n.prism('panel',0x1c1f22,[[-.0036,-r*.30],[.0036,-r*.30],[.0013,r*.76],[-.0013,r*.76]],0,.0012,{bevel:.0002});n.rod('metal',0x9da19d,0,0,-.002,0,0,.004,r*.13,16);
 matrix.decompose(holder.position,holder.quaternion,holder.scale);holder.position.x=station(s.no,holder.position.x);
 const p=n.finish(holder,'speed-pointer');p.position.set(u,v,z);
 // 0-160 km/h over 240 degrees, 80 on top. Kept for Phase 5: turns about the axis of the dial.
 p.userData.part={role:'speedometer-pointer',axis:'z',range:[-120,120],state:'speed'};
 slides.push(m=>{p.rotation.z=-((Math.min(160,Math.max(0,m.speed||0))/160*240-120)*Math.PI/180);});
}
/** Driver's seat: broad padded back between two bolsters, piped seams, on a black frame and pedestal. */
function driverSeat(p,x,z){
 const cloth=0xffffff,pipe=0x7f8894,back=(w,z0,f,t0,t1,h0,h1,r)=>p.loft('driverFabric',cloth,z0,[[h0,x+f(h0),t0*.7,w*.93,r*.6,0,.80],[h0+.03,x+f(h0),t0,w,r],[(h0+h1)/2,x+f((h0+h1)/2),t0*1.04,w*1.01,r],[h1-.05,x+f(h1-.05),t1,w,r],[h1-.012,x+f(h1),t1*.86,w*.97,r*.8,0,1.08],[h1,x+f(h1),t1*.5,w*.90,r*.5,0,1.10]],5,true,3.4),lean=h=>-.155*(h-.45);
 back(.545,z,lean,.140,.105,.300,1.000,.045);
 for(const d of [-1,1]){back(.098,z+d*.312,h=>lean(h)+.026,.150,.115,.535,.985,.036);
  p.pipe('velour',pipe,[[x+lean(.36)-.071,.37,z+d*.222],[x+lean(.6)-.073,.60,z+d*.224],[x+lean(.93)-.060,.93,z+d*.223],[x+lean(.99)-.030,.995,z+d*.220]],.0030,6);
  p.round('driverFabric',cloth,x+.17,.655,z+d*.300,.300,.060,.060,.024,3);p.rod('panel',INK,x+.05,.50,z+d*.285,x+.05,.63,z+d*.298,.016,10);}
 p.loft('driverFabric',cloth,z,[[.405,x+.26,.44,.46,.05,0,.82],[.430,x+.26,.485,.505,.06],[.505,x+.262,.490,.510,.065],[.535,x+.262,.455,.475,.06,0,1.06],[.540,x+.262,.36,.38,.05,0,1.06]],5,true,3.4);
 p.box('panel',INK,x+lean(.35)-.01,.330,z,.050,.048,.500);p.box('panel',INK,x+.24,.385,z,.44,.038,.43);p.loft('panel',INK,z,[[.02,x+.23,.36,.34,.10],[.035,x+.23,.34,.32,.10],[.06,x+.23,.18,.18,.08],[.37,x+.23,.15,.15,.07]],5);p.box('panel',INK,x+.23,.012,z,.62,.022,.36);
}
/** Coiled lead between two points. */
function coil(p,pts,{r=.0085,turns=16,wire=.0026,ink=0x191b1d}={}){const C=new T.CatmullRomCurve3(pts.map(q=>V(...q))),n=turns*8,o=[];for(let i=0;i<=n;i++){const t=i/n,c=C.getPoint(t),d=C.getTangent(t),a=Math.abs(d.y)<.9?V(0,1,0):V(1,0,0),u=a.cross(d).normalize(),w=d.clone().cross(u),k=i/8*Math.PI*2;o.push([c.x+(u.x*Math.cos(k)+w.x*Math.sin(k))*r,c.y+(u.y*Math.cos(k)+w.y*Math.sin(k))*r,c.z+(u.z*Math.cos(k)+w.z*Math.sin(k))*r]);}p.pipe('panel',ink,o,wire,5,{caps:false});}

/** The desk in the frame of the Kuro cab. For the Kumoha it is turned half a revolution about the vertical. */
function desk(ctx,b,p,end){
 const one=end===1,{mat}=ctx,h0=.722,zL=one?-1.225:-1.180,zR=one?-.30:-.345;
 // ---- Cowl round the driver.
 const main=(z,xo=0)=>[[9.766,h0,z],[9.997,1.030,z],[10.105+xo,1.018,z],[10.100+xo,h0,z]];
 const cheek=one?[[[9.425,h0,-1.160],[9.430,.972,-1.250],[9.430,.958,-1.325],[9.425,h0,-1.338]],[[9.610,h0,-1.168],[9.640,1.000,-1.250],[9.650,.985,-1.318],[9.635,h0,-1.330]],[[9.730,h0,-1.190],[9.830,1.018,-1.245],[9.870,1.004,-1.285],[9.855,h0,-1.292]],[[9.762,h0,-1.172],[9.955,1.028,-1.212],[10.02,1.014,-1.215],[10.010,h0,-1.220]]]
  :[[[9.470,h0,-1.112],[9.480,.985,-1.150],[9.480,.975,-1.185],[9.470,h0,-1.190]],[[9.640,h0,-1.114],[9.665,1.004,-1.148],[9.670,.992,-1.183],[9.655,h0,-1.187]],[[9.735,h0,-1.112],[9.830,1.018,-1.142],[9.862,1.004,-1.166],[9.850,h0,-1.172]],[[9.764,h0,-1.112],[9.962,1.028,-1.134],[10.005,1.010,-1.134],[9.995,h0,-1.138]]];
 // Side console: s runs back from its front corner, o away from the driver.
 const CT=[-.953,.303],CO=[.303,.953],at=(s,o,h)=>[9.647+CT[0]*s+CO[0]*o,h,-.223+CT[1]*s+CO[1]*o];
 if(one)cowl(b,[...cheek,main(-1.135,-.050),main(-1.000,-.010),main(-.80,.010),main(-.45,.015),[[9.766,h0,-.262],[9.997,1.030,-.222],[10.105,1.016,-.100],[10.095,h0,-.090]],[at(.02,0,h0),at(.02,.108,1.048),at(.02,.232,1.036),at(.02,.222,h0)],[at(.55,0,h0),at(.55,.108,1.050),at(.55,.232,1.038),at(.55,.222,h0)],[at(1.030,0,h0),at(1.030,.108,1.050),at(1.030,.232,1.038),at(1.030,.222,h0)]],{});
 else{
  cowl(b,[...cheek,main(-1.085,-.075),main(-.80,-.055),main(-.50,-.060),main(-.430,-.065)],{end:.012});
  // Hood at the end of the desk, beside the passage: a plain box with well rounded edges (hobidas 1).
  cowl(b,[9.985,9.80,9.60,9.415].map(x=>[[x,.70,-.440],[x,1.050,-.432],[x,1.044,-.274],[x,.70,-.266]]),{r0:.045,r1:.055,end:.040});p.box('panel',INK,9.700,.7265,-.353,.590,.006,.182);
 }
 // ---- Bench below it, one level all round, with a black nosing towards the driver.
 if(one){
  worktop(b,p,[[9.430,zL],[9.430,-.272],[9.700,-.200],[9.990,-.200],[9.990,-1.180],[9.800,-1.262],[9.640,-1.318],[9.352,-1.330],[9.360,-1.262],[9.395,-1.232]],h0,{sides:false});
  b.prism('cabTop',DEEP,[[9.640,-1.17],[9.640,-.22],[9.99,-.22],[9.99,-1.17]],.345,.68,{flat:true,bevel:.002});
  b.prism('cabTop',DARK,[[9.40,-1.312],[9.40,-1.245],[9.65,-1.235],[9.65,-1.305]],.345,.68,{flat:true,bevel:.004});
  worktop(b,p,[at(-.05,-.125,0),at(.95,-.125,0),at(1.055,-.118,0),at(1.083,-.085,0),at(1.083,.185,0),at(1.060,.222,0),at(-.05,.222,0)].map(q=>[q[0],q[2]]),h0-.001);
  b.prism('cabTop',TOP,[[9.360,-1.266],[9.397,-1.226],[9.450,-1.200],[9.80,-1.150],[9.80,-1.300],[9.64,-1.335],[9.356,-1.340]],h0-.012,.026,{flat:true,bevel:.001,uv:3});
  nosing(p,[[9.350,-1.345],[9.355,-1.268],[9.393,-1.231],[9.447,-1.222]],h0-.016,.016);
  nosing(p,[at(.18,-.127,0),at(.95,-.127,0),at(1.057,-.120,0),at(1.0855,-.086,0),at(1.0855,.187,0),at(1.062,.224,0)].map(q=>[q[0],q[2]]),h0-.012,.013,.022);
 }else{
  worktop(b,p,[[9.430,-1.186],[9.430,-.276],[9.330,-.276],[9.330,-.270],[9.985,-.270],[9.985,-1.12],[9.85,-1.176],[9.640,-1.190]],h0,{sides:false});
  b.prism('cabTop',DEEP,[[9.640,-1.12],[9.640,-.30],[9.97,-.30],[9.97,-1.10]],.345,.68,{flat:true,bevel:.002});
  // Cheek base beside the passage: closed to the floor, black edged, with its lid joint (hobidas 1).
  worktop(b,p,[[9.300,-.432],[9.300,-.262],[9.985,-.262],[9.985,-.432]],h0-.001);
  nosing(p,[[9.99,-.262],[9.293,-.262],[9.293,-.436],[9.430,-.436]],h0-.012);
  p.box('panel',INK,9.62,.40,-.2725,.006,.60,.004);p.box('metal',SATIN,9.334,.955,-.272,.016,.030,.008);
 }
 // Rolled front edge of the desk and its face.
 const zc=(zL+zR)/2,wd=zR-zL;
 b.skin('cabTop',TOP,[zL,zR].map(z=>[[9.66,h0+.003,z,1.05],[9.445,h0+.003,z,1.05],[9.426,h0-.001,z,1.1],[9.416,h0-.012,z,.95],[9.413,h0-.030,z,.70],[9.413,h0-.125,z,.62],[9.430,h0-.135,z,.4]]),{closed:false,uv:3,flip:false});
 b.quad('cabTop',FACE,[9.655,h0+.003,zL],[9.768,h0+.026,zL],[9.768,h0+.026,zR+.03],[9.655,h0+.003,zR+.03],[0,0,.3,3]);
 // ---- Main panel.
 const P=new Batch(mat),k=kit(P),M=plane(V(9.766,h0+.026,0),V(0,0,1),V(.231,.282,0)),dz=one?0:.022,gz=one?0:-.012;
 k.tag('annun',-1.088+dz,.184,.098,.186);P.bezel('panel',INK,-1.088+dz,.184,0,.106,.194,.006,[[0,0],[0,.004],[.004,.005],[.007,.001]],[0,0,0],{n:1});
 k.gauge('dialP',one?-.968:-.950,.229,.055);k.gauge('dialS',-.761+gz*3,.226,.056);
 P.bezel('panel',INK,-.865+gz*2,.303,0,.060,.040,.004,[[0,0],[0,.012],[.004,.013],[.010,.006]],[0,0,0],{n:1,fill:'panel',fillColor:0x6b3b22});
 P.bezel('panel',DEEP,-.864+gz*2,.176,0,.074,.074,.036,[[0,0],[.002,.001],[.004,-.004]],[0,0,0],{n:6,fill:'panel',fillColor:0x2c6b49});P.box('panel',DEEP,-.864+gz*2,.214,.0005,.028,.012,.001);
 k.tag('legend',-.865+gz*2,.074,.252,.078,.003);P.bezel('panel',INK,-.865+gz*2,.074,0,.262,.088,.004,[[0,0],[0,.006],[.004,.007],[.007,.002]],[0,0,0],{n:1});P.box('cabTop',FACE,-.783+gz*2,.026,.002,.100,.020,.004);for(const u of [-.828,-.738])k.screw(u+gz*2,.026,.004);
 const mu=one?-.482:-.520,mw=one?.246:.218;
 P.bezel('cabTop',DARK,mu,.176,0,mw+.090,.272,.010,[[0,0],[.002,.020],[.012,.024],[.040,.006]],[0,0,0],{n:2});k.tag('monitor',mu,.176,mw,mw*.75,.0065);
 for(const [u,v] of [[-1.206+dz*2,.27],[-1.175+dz,.020],[-.72,.020]])k.screw(u,v);
 p.stamp(P,M);needle(ctx,ctx.deskMatrix.clone().multiply(M),-.761+gz*3,.226,.056);
 // ---- Rear ledge and desk top.
 const L=new Batch(mat),l=kit(L),ML=plane(V(9.655,h0+.004,0),V(0,0,1),V(1,.20,0));
 for(const u of [-1.141,-1.072])l.knob(u,.080,.0135,.020);for(const u of [-.956,-.889,-.824,-.757])l.rocker(u,.060);
 l.button(-.624,.078,.013,0xd8d4c0,.018,false);l.button(-.559,.072,.015,0xc6cac8,.012);L.rod('panel',INK,-.489,.050,0,-.489,.050,.040,.012,14);L.rod('panel',INK,-.489,.050,.036,-.489,.050,.052,.017,16);
 for(const [u,w] of [[-1.105,.10],[-.90,.12],[-.79,.12],[-.60,.10]])l.tag('capDark',u,.106,w*.55,.010);p.stamp(L,ML);
 const D=new Batch(mat),d=kit(D),MD=plane(V(9.430,h0+.0032,0),V(0,0,1),V(1,0,0)); // u = z, v = forward of the desk edge
 D.plate('panel',0x141618,-1.018,.113,.001,.252,.164,.003,.004,[0,0,0],{n:1,back:false});for(const [u,v] of [[-1.137,.038],[-1.137,.188],[-.90,.038],[-.90,.188]])d.screw(u,v,.004);
 d.tag('scaleR',-1.088,.146,.058,.074,.003);d.tag('scaleM',-.945,.094,.084,.128,.003);
 D.rod('metal',BRIGHT,-1.119,.063,.002,-1.119,.063,.005,.029,28);D.rod('panel',INK,-1.119,.063,.004,-1.119,.063,.006,.011,18);D.box('metal',SATIN,-1.119,.063,.0065,.003,.014,.002);
 // Reverser: thin stalk with a ball. Power and brake handle: a bright stalk under a T grip with a square end.
 D.pipe('panel',INK,[[-1.104,.125,.002],[-1.107,.140,.045],[-1.110,.150,.082]],.0062,10,{bend:.02});
 {const c=[-1.111,.153,.094],R=[];for(let j=0;j<=8;j++){const a=-Math.PI/2+j*Math.PI/8;R.push(Array.from({length:14},(_,i)=>{const t=i/14*Math.PI*2,q=Math.max(.0005,.0155*Math.cos(a));return [c[0]+q*Math.cos(t),c[1]+q*Math.sin(t),c[2]+.0155*Math.sin(a)];}));}D.skin('panel',0x202428,R,{caps:false});}
 D.pipe('metal',0xb3b6b2,[[-.962,.070,.002],[-.957,.088,.052],[-.952,.104,.098]],[.0125,.0125],16);
 D.round('panel',0x25292d,-.950,.103,.116,.040,.052,.036,.010,3);D.round('panel',0x25292d,-.938,.116,.146,.118,.050,.030,.012,3);D.box('metal',BRIGHT,-.866,.116,.146,.020,.040,.024);
 d.tag('capWhite',-.812,.116,.130,.017);d.tag('capWhite',-.594,.105,.092,.024);d.tag('capWhite',-.502,.105,.092,.024);d.tag('capDark',-.700,.075,.040,.008);
 d.button(-.767,.196,.016,0xe0c02a,.014);D.rod('metal',BRIGHT,-.700,.120,0,-.700,.120,.012,.020,22);D.rod('panel',0xe3c42c,-.700,.120,.010,-.700,.120,.024,.0245,24);D.rod('panel',0xd3b322,-.700,.120,.024,-.700,.120,.028,.021,24);
 D.skin('metal',0xb2b5b2,[-.606,-.556].map(u=>[[u,.150,.001],[u,.152,.022],[u,.160,.036],[u,.176,.044],[u,.196,.046],[u,.215,.044],[u,.216,.001]]),{closed:false,flip:false});
 for(const u of [-.606,-.556])D.quad('metal',0x9fa2a0,...(u<-.58?[[u,.216,.001],[u,.215,.044],[u,.152,.022],[u,.150,.001]]:[[u,.150,.001],[u,.152,.022],[u,.215,.044],[u,.216,.001]]));
 // Black hand rest on two feet at the right.
 const gu=one?-.415:-.440;D.round('panel',0x1b1e21,gu,.090,.052,.150,.040,.022,.010,4);for(const u of [-.050,.050])D.box('panel',INK,gu+u,.086,.022,.022,.030,.044);
 p.stamp(D,MD);
 // Front edge: white ATS button on a small shelf, red button below it.
 const E=new Batch(mat),e=kit(E),ME=plane(V(9.412,h0-.05,0),V(0,0,1),V(0,1,0));
 E.prism('metal',0xa4a7a6,[[-.744,.044],[-.664,.044],[-.676,.012],[-.732,.012]],.012,.026,{bevel:.002});E.rod('panel',0xe4e5e1,-.704,.030,.022,-.704,.030,.042,.0165,24);E.tagdisc('ats',-.704,.030,.0424,.0145,0,1,24);
 E.rod('panel',INK,-.773,.010,0,-.773,.010,.004,.021,24);E.rod('panel',0xb3192f,-.773,.010,.002,-.773,.010,.012,.0155,24);E.tagdisc('down',-.773,.010,.0124,.0145,0,1,24);e.screw(-1.05,-.055,.005);e.screw(-.86,-.055,.005);e.screw(-.50,-.055,.005);p.stamp(E,ME);
 // Left cheek: six toggles in a black row. Its flat face leans outwards; the row is drawn in that plane.
 {const S=new Batch(mat),q=kit(S),A=one?V(9.45,h0+.045,-1.1725):V(9.49,h0+.045,-1.1215),MS=plane(A,one?V(.22,.02,-.004):V(.20,.018,0),one?V(.02,.25,-.082):V(.015,.25,-.034));
  S.plate('panel',INK,.105,.105,.002,.170,.060,.004,.003,[0,0,0],{n:1,back:false});for(let i=0;i<6;i++)q.toggle(.035+i*.028,.105,{w:.024,h:.056,up:i===0?0:1});for(const [u,v] of [[-.004,.215],[.010,.020],[.225,.055]])q.screw(u,v);p.stamp(S,MS);}
 return {at,CT,CO,h0};
}
/** Holder for the driver's timetable: a tall slanted tray with three black knobs, and a slotted bracket beside it. */
function timetable(p,mat,o,{w=.215,h=.575,bracket=true}={}){
 // o: matrix with the origin at the middle of its foot, X across, Y up the board, Z to the driver.
 const B=new Batch(mat),k=kit(B);B.plate('cabTop',DARK,0,h/2,-.010,w,h,.018,.006,[0,0,0],{n:1});for(const s of [-1,1])B.box('cabTop',0x5d666e,s*(w/2-.005),h/2,.012,.010,h,.030);B.box('cabTop',DARK,0,.008,.014,w,.016,.036);
 B.box('panel',INK,-w*.18,h/2,.0005,w*.46,h*.94,.001);k.tag('timetable',-w*.18,h*.50,w*.42,h*.88,.0016);
 for(const v of [.085,.275,.470].map(q=>q*h/.575)){B.rod('panel',INK,w*.26,v,0,w*.26,v,.008,.021,22);B.rod('panel',0x24282b,w*.26,v,.008,w*.26,v,.024,.010,14);}
 k.tag('capWhite',w*.20,.370*h/.575,w*.44,.026,.0018);
 if(bracket){const x=w/2+.090,y=h-.115;B.plate('panel',INK,x,y,.022,.130,.200,.004,.012,[0,0,0],{n:2});for(const u of [-.036,-.008,.020,.044])B.box('metal',0xc9ccc8,x+u*.9,y+.055,.0245,.009,.060,.001);for(const [u,v,l] of [[-.030,-.004,.045],[.030,-.004,.030],[-.022,-.045,.050],[.034,-.045,.028]])B.box('metal',0xc9ccc8,x+u,y+v,.0245,l,.009,.001);for(const u of [-.034,.010,.040])B.box('metal',0xc9ccc8,x+u,y-.075,.0245,.009,.036,.001);B.rod('panel',INK,x-.04,y-.09,.012,w/2-.02,y-.19,0,.008,10);}
 p.stamp(B,o);
}
/** Sun visor: a bar under the roof, a jointed bracket and the grey plate. */
function visor(p,x,h,z,{w=.70,d=1}={}){
 p.box('panel',INK,x,h+.105,z,.030,.020,w*1.05);for(const s of [-1,1])p.box('panel',INK,x,h+.135,z+s*w*.42,.018,.060,.018);
 p.rod('panel',INK,x,h+.10,z,x,h+.030,z,.012,10);p.box('metal',BRIGHT,x-d*.010,h+.012,z,.030,.034,.080);for(const s of [-1,1])p.rod('panel',INK,x-d*.026,h+.004,z+s*.022,x-d*.026,h+.028,z+s*.022,.011,12);
 const out=[[-w/2,-.085],[w/2,-.085],[w/2+.02,.055],[w/2-.03,.095],[-w/2+.03,.095],[-w/2-.02,.055]];const B=new Batch(p.mat);B.prism('cabTop',0x8e969d,out,0,.010,{bevel:.003});p.stamp(B,plane(V(x-d*.030,h-.060,z),V(0,0,d),V(d*.55,.84,0)));
}
function ceilingGrille(b,p,x,h,z,l,w){ // flat outlet with cross slats let into the ceiling (hobidas 3, うみねこFlying 10)
 b.box('base',0xd6d2bd,x,h,z,w,.012,l);p.box('panel',0x2b2e2d,x,h-.0065,z,w-.055,.003,l-.055);const n=Math.round((l-.06)/.022);for(let i=0;i<n;i++)p.box('base',0xcfcbb6,x,h-.010,z-l/2+.034+i*(l-.068)/(n-1),w-.058,.010,.008,0,0,0);p.box('base',0xd6d2bd,x,h-.010,z,w-.05,.011,.014);
}
/* ------------------------------------------------------------------ Kuro 383, panoramic end */
function cabOne(ctx){
 const {s,mat}=ctx,b=new Batch(mat),p=new Batch(mat);
 ctx.deskMatrix=new T.Matrix4().makeTranslation(-NOSE1,0,0);const {at,h0}=desk(ctx,b,p,1);
 // ---- Side console: two dials, warning lamp, radio, changeover switch, a row of toggles; aft of a joint the announcing set.
 {const C=new Batch(mat),k=kit(C),MC=plane(V(...at(0,0,h0)),V(-.953,0,.303),V(.095,.95,.297));
  k.gauge('dialV0',.135,.253,.050);k.gauge('dialV1',.254,.251,.050);C.box('panel',INK,.030,.235,.010,.050,.075,.020);
  C.bezel('panel',DEEP,.159,.104,0,.074,.078,.006,[[0,0],[.002,.001],[.006,-.003]],[0,0,0],{n:1,fill:'panel',fillColor:0x70787f});C.rod('metal',BRIGHT,.163,.103,0,.163,.103,.004,.027,24);C.rod('panel',0xb8323a,.170,.103,.004,.170,.103,.006,.018,20);k.tag('yellow',.150,.036,.100,.022);
  C.plate('base',0x7a838b,.312,.100,.004,.178,.112,.008,.006,[0,0,0],{n:2,back:false});k.tag('radio',.312,.100,.172,.106,.0086);for(const u of [.300,.336])k.knob(u,.062,.0075,.022);
  for(const [i,u] of [[0,.358],[1,.386]])k.toggle(u,.238,{w:.025,h:.060,up:i?-1:1});
  C.plate('panel',INK,.545,.232,.002,.262,.068,.004,.003,[0,0,0],{n:1,back:false});for(let i=0;i<8;i++){const wide=i===2||i===3,u=.434+i*.0325;k.toggle(u,.232,{w:wide?.031:.026,h:.066,up:i%3===1?-1:1,ink:i===5?0xb82a30:i===1?0xd8d3b4:INK});}
  C.plate('panel',INK,.472,.062,.003,.066,.084,.006,.003,[0,0,0],{n:1,back:false});k.tag('atsPlate',.472,.062,.060,.076,.0064);C.rod('panel',INK,.472,.062,.004,.472,.062,.026,.016,18);C.prism('panel',0x24282b,[[-.012,-.012],[-.012,.012],[-.060,.007],[-.074,0],[-.060,-.007]].map(([u,v])=>[.472+u,.058+v]),.030,.014,{bevel:.003});k.tag('capWhite',.466,.118,.056,.018);
  k.tag('pink',.612,.112,.024,.066);k.screw(.02,.02);k.screw(.60,.030);k.screw(.40,.022);
  C.box('panel',DEEP,.862,.165,.0006,.004,.310,.001);k.tag('volume',.752,.158,.108,.050);k.knob(.735,.094,.011,.022);C.rod('metal',BRIGHT,.796,.062,0,.796,.062,.030,.013,18);C.rod('metal',BRIGHT,.796,.062,.026,.796,.062,.046,.009,16);for(const [u,v] of [[.744,.288],[.758,.288],[.751,.278]])C.rod('panel',INK,u,v,0,u,v,.001,.0032,8);
  // Hand microphone on its hook.
  C.box('metal',SATIN,.850,.170,.010,.018,.030,.020);C.loft('panel',0x23272a,.034,[[.098,.852,.040,.024,.010],[.115,.850,.050,.034,.012],[.180,.846,.060,.040,.014],[.205,.846,.056,.034,.014],[.212,.846,.040,.022,.010]],4);C.rod('metal',0x8f9391,.838,.184,.052,.838,.184,.056,.013,18);C.box('panel',INK,.822,.150,.040,.012,.050,.030);
  k.tag('chime',.985,.262,.066,.015);C.plate('metal',0x8d9290,.985,.205,.003,.052,.080,.005,.003,[0,0,0],{n:1,back:false});C.rod('metal',BRIGHT,.990,.196,.006,.974,.222,.020,.006,10);C.rod('metal',BRIGHT,.985,.190,.005,.985,.190,.018,.010,14);k.tag('capDark',.945,.222,.020,.012);k.tag('capDark',.952,.145,.024,.012);C.rod('panel',INK,.980,.140,0,.980,.140,.008,.010,16);C.rod('metal',BRIGHT,.965,.102,0,.965,.102,.028,.016,20);C.rod('panel',INK,.965,.102,.026,.965,.102,.0285,.009,14);
  p.stamp(C,MC);
  const w=(u,v,z)=>{const q=V(u,v,z).applyMatrix4(MC);return [q.x,q.y,q.z];};coil(p,[w(.850,.100,.034),w(.850,.045,.060),w(.880,.014,.085),w(.930,.010,.080),w(.870,.010,.070),w(.810,.030,.060),w(.798,.062,.046)],{turns:30,r:.0095});
  p.box('metal',SATIN,...w(.33,.35,-.03),.050,.018,.022);}
 // ---- Its cupboard: telephone in a recess, an equipment door and a slotted panel, on the splayed front.
 {const C=new Batch(mat),k=kit(C),MC=plane(V(9.387-.012*.303,0,-.272+.012*.953),V(-.954,0,.301),V(0,1,0));
  C.bezel('panel',TRIM,.128,.522,0,.300,.330,.010,[[0,0],[.002,.003],[.008,.003],[.010,-.004]],[0,0,0],{n:1,fill:'panel',fillColor:DEEP});
  C.plate('panel',0xd9dcd8,.075,.520,.020,.060,.225,.030,.022,[0,0,.10],{n:3});for(const v of [.430,.612])C.round('panel',0xd9dcd8,.082,v,.052,.056,.052,.032,.014,3);C.skin('panel',0xe2e4e0,[.055,.108].map(u=>Array.from({length:9},(_,i)=>{const t=i/8,v=.425+t*.195;return [u,v,.050+.030*Math.sin(Math.PI*t)];})),{closed:false});C.plate('panel',0xe2e4e0,.0815,.5225,.062,.050,.170,.020,.010,[0,0,0],{n:3});
  C.box('panel',INK,.205,.540,.014,.085,.190,.024);coil(C,[[.140,.640,.030],[.150,.560,.040],[.148,.470,.036],[.165,.400,.030],[.200,.380,.030],[.200,.440,.026]],{turns:22,r:.0085});
  C.bezel('cabTop',DARK,.386,.505,0,.150,.350,.006,[[0,0],[0,.008],[.004,.010]],[0,0,0],{n:1,fill:'cabTop',fillColor:FACE,uv:3});k.tag('capDark',.386,.590,.042,.022,.0115);k.screw(.330,.36,.005);k.screw(.442,.36,.005);
  C.bezel('cabTop',FACE,.752,.540,0,.118,.310,.008,[[0,0],[0,.005],[.012,.006],[.020,.001]],[0,0,0],{n:2,fill:'panel',fillColor:DEEP});C.box('panel',INK,.752,.545,.0025,.030,.190,.003);C.box('panel',0xd6bf26,.752,.590,.0045,.028,.012,.001);C.rod('metal',BRIGHT,.752,.665,.001,.752,.665,.006,.006,12);
  k.screw(.56,.63);k.screw(.62,.12);k.screw(.90,.62);k.screw(.90,.12);C.pipe('panel',INK,[[.985,.60,.012],[.990,.40,.016],[.985,.16,.012]],.004,6);p.stamp(C,MC);}
 timetable(p,mat,plane(V(9.592,.722,-.352),V(.098,0,.215),V(.16,.56,-.075)),{});
 // ---- Assistant's side: one worktop from the console round under the glass and back along the wall, with a leg space.
 {
  // The outline goes round the front of the cowl, so the top is laid in convex pieces and edged once.
  const top=(q,h=h0-.002)=>b.prism('cabTop',TOP,q,h-.016,.032,{flat:true,bevel:.001,uv:3});
  top([[9.880,-.01],[9.880,.740],[10.330,.740],[10.375,.20],[10.375,-.10],[10.09,-.10]]);top([[9.880,.740],[9.725,1.000],[9.74,1.29],[9.96,1.238],[10.16,1.120],[10.29,.900],[10.330,.740]]);top([[9.33,1.030],[9.33,1.318],[9.74,1.290],[9.725,1.000]]);top([[10.09,-.10],[10.375,-.10],[10.375,-.30],[10.350,-.70],[10.26,-.98],[10.10,-1.14],[10.06,-1.10],[10.08,-.60]]);
  top([[9.62,.050],[9.42,.250],[9.42,.262],[9.88,.262],[9.90,-.02]]);
  const wall=(a,c)=>{const Q=[[a[0],0,a[1]],[a[0],h0-.02,a[1]],[c[0],h0-.02,c[1]],[c[0],0,c[1]]];b.quad('cabTop',DARK,...Q,[0,0,Math.hypot(c[0]-a[0],c[1]-a[1])*3,2.1]);};
  const run=[[9.330,1.318],[9.330,1.030],[9.725,1.000],[9.880,.740],[9.880,.262],[9.42,.262]];for(let i=1;i<run.length;i++)wall(run[i],run[i-1]),wall(run[i-1],run[i]);
  nosing(p,run,h0-.014,.013);p.box('panel',INK,9.876,.38,.50,.004,.60,.004);p.box('panel',INK,9.798,.38,.870,.004,.60,.004,0,-.54,0);p.rod('metal',SATIN,9.872,.42,.60,9.862,.42,.60,.014,16);
  }
 // ---- Behind the glass of the partition: a cupboard on either side of the way in, at the same level.
 const X0=s.cab.partition+NOSE1+.015;for(const [z0,z1,x1] of [[-1.300,-.330,8.055],[.330,1.300,8.035]]){worktop(b,p,[[X0,z0],[X0,z1],[x1-.03,z1],[x1,z1-.03],[x1,z0]],h0);const zi=z0<0?z1:z0;nosing(p,z0<0?[[x1+.004,z0],[x1+.004,zi+.004],[X0,zi+.004]]:[[x1+.004,z1],[x1+.004,zi-.004],[X0,zi-.004]],h0-.014);}
 for(const [z,w] of [[-.93,.55],[-.47,.20]]){p.bezel('cabTop',TOP,X0+.20,h0,z,.250,w,.010,[[0,-.001,.4],[.003,.0006,.35],[.005,.0016,1]],[-Math.PI/2,0,0],{n:1,fill:'cabTop',fillColor:TOP,uv:3});p.box('metal',SATIN,X0+.27,h0+.003,z,.012,.003,.044);}
 driverSeat(p,8.735,-.712);visor(p,9.30,1.6485,-.660,{w:.595});ceilingGrille(b,p,9.09,1.7935,-.10,.86,.22);
 // Left wall ahead of the crew door: a small plate with a white button and a key switch, and the tray of tags below the window.
 {const C=new Batch(mat),k=kit(C),MC=plane(V(9.235,.905,-1.332),V(1,0,.035),V(0,1,-.03));C.plate('cabTop',FACE,0,0,.003,.060,.250,.006,.004,[0,0,0],{n:1,back:false});k.button(.004,.062,.014,0xe7e5da,.026,false);k.tag('capDark',.004,.030,.030,.010,.0065);C.rod('metal',BRIGHT,.004,-.038,.005,.004,-.038,.014,.016,20);C.rod('panel',INK,.004,-.038,.013,.004,-.038,.0145,.008,14);k.tag('capDark',.004,-.074,.030,.010,.0065);p.stamp(C,MC);
  const B=new Batch(mat),q=kit(B),MB=plane(V(9.02,.42,-1.334),V(1,0,.012),V(0,1,-.04));B.plate('cabTop',DARK,0,.10,.004,.200,.190,.008,.004,[0,0,0],{n:1,back:false});for(const [i,id] of ['tagStop','tagATS','tagRadio','tagEB'].entries()){B.plate('base',i?0xeceee9:0xb01f2b,-.072+i*.048,.115,.012,.042,.165,.006,.002,[0,0,0],{n:1});q.tag(id,-.072+i*.048,.115,.038,.155,.0154);}p.stamp(B,MB);}
 for(const d of [-1,1])conductorPanel(p,mat,7.985,1.3225,d,1,true);
 ctx.b.stamp(b,ctx.deskMatrix);ctx.hi.stamp(p,ctx.deskMatrix);
}
/** Conductor's door switches on the wall just behind the crew door, one set on either side (383_7, 6 and うみねこFlying 9, Kuro 383). From the top:
 * dark window with a red mark, key switch over its label, yellow strip, and the panel: dark window over a small label towards the saloon, white plate
 * with the key switch towards the door, second label over a window with a red mark. `front` is the direction of the cab end along x;
 * `wall` adds what the same photograph shows between the panel and the partition: speaker, notice, inspection door. */
function conductorPanel(p,mat,x,z,d,front,wall){
 const C=new Batch(mat),k=kit(C),MC=plane(V(x,0,d*z),V(-d,0,0),V(0,1,0)),f=-d*front,y0=.957,y1=1.205,w=.186,screw=(u,v,r=.0040)=>C.rod('metal',BRIGHT,f*u,v,.0036,f*u,v,.0098,r,8);
 C.plate('cabTop',FACE,0,(y0+y1)/2,.004,w,y1-y0,.008,.006,[0,0,0],{n:2,back:false});C.bezel('panel',TRIM,0,(y0+y1)/2,0,w+.004,y1-y0+.004,.004,[[0,.001],[.0014,.001]],[0,0,0],{n:1});
 C.plate('panel',0xe2c421,0,y1+.018,.0015,.158,.013,.003,.002,[0,0,0],{n:1,back:false});
 const pane=(u,v,a,h,red,o=.0080)=>{C.bezel('panel',TRIM,f*u,v,o,a,h,.004,[[0,0],[.0012,.002],[.0040,.003],[.0055,-.004]],[0,0,0],{n:2,fill:'gloss',fillColor:0x22272a});if(red)C.plate('panel',0xb8232a,f*(u-.012),v+h*.27,o+.0012,a*.30,h*.30,.001,.002,[0,0,0],{n:1,back:false});};
 pane(-.036,1.171,.078,.044,false);k.tag('capWhite',f*-.036,1.128,.030,.026,.0092);
 C.plate('panel',0xeceeea,f*.040,1.067,.0095,.094,.070,.003,.003,[0,0,0],{n:2,back:false});C.rod('metal',BRIGHT,f*.044,1.078,.011,f*.044,1.078,.0155,.0135,22);C.rod('panel',INK,f*.044,1.078,.0155,f*.044,1.078,.0160,.0085,16);C.box('panel',0x8a8f91,f*.044,1.078,.0163,.0025,.012,.001);C.box('panel',0x4b5054,f*.020,1.060,.0112,.022,.0035,.0004);C.box('panel',0xa8322e,f*.044,1.052,.0112,.004,.004,.0004);
 k.tag('capWhite',f*-.032,1.024,.028,.024,.0092);pane(-.036,.984,.078,.042,true);
 for(const [u,v] of [[.080,1.192],[.074,.970],[-.080,1.075]])screw(u,v);
 pane(-.004,1.553,.146,.126,true,.003);
 C.rod('metal',SATIN,f*.012,1.381,.002,f*.012,1.381,.012,.0200,24);C.rod('metal',0x8b8f90,f*.012,1.381,.012,f*.012,1.381,.0145,.0130,18);C.box('panel',INK,f*.012,1.381,.0147,.0030,.013,.0008);k.tag('capWhite',f*.010,1.345,.040,.014,.0025);
 if(wall){
  // Joint of the column, upright inspection door with its little pane and lock, printed notice, speaker holes; screws round both boards.
  const e=-.118,m=-.262;C.box('panel',0x43494e,f*e,1.32,.0008,.0022,.98,.0016);for(const v of [1.262,1.540])C.box('panel',0x43494e,f*(e-.145),v,.0008,.290,.0022,.0016);
  C.plate('cabTop',FACE,f*(m+.012),1.055,.0020,.300,.398,.004,.004,[0,0,0],{n:1,back:false});C.bezel('panel',0x363b3f,f*m,1.060,.0038,.226,.334,.004,[[0,.001],[.0004,.0016],[.0008,-.0012]],[0,0,0],{n:1});C.plate('cabTop',0x656c72,f*m,1.060,.0052,.223,.331,.003,.004,[0,0,0],{n:1,back:false});
  for(const u of [-.055,.045])C.box('panel',INK,f*(m+u),1.2235,.0060,.050,.006,.002);
  C.bezel('panel',TRIM,f*(m-.040),.985,.0066,.066,.082,.006,[[0,0],[.0010,.002],[.0035,.002],[.0045,-.003]],[0,0,0],{n:2,fill:'gloss',fillColor:0x3b4145});C.rod('panel',0x3a3530,f*(m-.032),.918,.006,f*(m-.032),.918,.0125,.0135,18);
  for(const [u,v] of [[-.146,1.243],[-.020,1.243],[.124,1.243],[.126,1.06],[.126,.872],[-.146,.872]])screw(m+.012+u,v,.0034);
  k.tag('notice',f*(m-.010),1.405,.190,.150,.0016);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(Math.abs(i)+Math.abs(j)<5)C.rod('panel',INK,f*(m+.075+i*.011),1.640+j*.011,.0004,f*(m+.075+i*.011),1.640+j*.011,.0010,.0030,6);
 }
 p.stamp(C,MC);
}
/** Glazed screen between the Green saloon and the cab, with the door in its middle. */
function screen(ctx){
 const {s,b,hi}=ctx,x=s.cab.partition,F=x-.020,board=0xd9d8cf,alu=0xc3c5bf,H=.715,D=.300;
 for(const d of [-1,1]){
  const z0=d*D,z1=d*1.318,zc=(z0+z1)/2,w=Math.abs(z1-z0);
  b.box('laminate',board,x,H/2,zc,.038,H,w);b.box('metal',alu,x,H+.010,zc,.052,.024,w);hi.box('metal',alu,F-.002,H/2,d*(D+.016),.008,H,.026);hi.box('metal',0x8b8e89,F-.001,.030,zc,.006,.060,w);
  b.face('cabglass',0xfdffff,x,1.268,zc,w-.004,1.050,-1,0);for(const e of [-.0045,.0045])hi.box('metal',0xaab4b0,x+e,1.268,d*(D+.002),.002,1.050,.003);
  // Table over a footrest for the front row.
  wallTables(ctx,F,-1,d);
 }
 // Door: speckled board in a satin frame, white louvre in its foot, lever at the driver's side, glass above; a thin bright edge at either side.
 hi.box('laminate',board,x,H/2,0,.034,H,2*D-.014);hi.box('metal',alu,x,H+.008,0,.046,.022,2*D-.008);for(const d of [-1,1]){hi.box('metal',alu,F-.001,H/2,d*(D-.018),.010,H,.022);hi.box('metal',0xd7dad6,x,1.268,d*(D-.004),.010,1.050,.006);}
 b.face('cabglass',0xfdffff,x,1.268,0,2*D-.016,1.050,-1,0);
 hi.bezel('base',0xf0efe8,F-.003,.260,.035,.360,.420,.006,[[0,0],[0,.006],[.010,.007],[.014,-.004]],[0,-Math.PI/2,0],{n:1,fill:'base',fillColor:0x8f918c});for(let i=0;i<17;i++)hi.box('base',0xf3f2ec,F-.004,.070+i*.0238,.035,.012,.0165,.330,0,0,.55);
 hi.plate('metal',0xb7b9b4,F-.004,.560,-.215,.044,.130,.005,.014,[0,-Math.PI/2,0],{n:3});hi.pipe('bright',0xd4d6d1,[[F-.004,.590,-.215],[F-.046,.590,-.215],[F-.048,.588,-.100]],.0085,10,{bend:.018});
 for(const y of [.10,.62])hi.box('metal',0x6d706c,F-.004,y,D-.006,.012,.052,.014);
 hi.tag('glassNote',x-.012,H+.085,-.62,.300,.038,-1,0);
 // Head of the screen: speckled beam with a bright lower rail, following the vault . Above the glass a warm grey wall runs up to the vault, a beam stands out
 // below it, the door has a framed transom, and the information display hangs in the middle with a small grey box beside it (383_6, おでかけライフ 13).
 const wallTop=1.862,face=x-.030,zs=[0,.60,.66,.917,1.042,1.133,1.238,1.288,1.318];
 for(const d of [-1,1])for(let i=1;i<zs.length;i++){const [z0,z1]=[zs[i-1],zs[i]];for(const f of [-1,1]){const X=x+f*.030,q=[[X,wallTop,d*z0],[X,wallTop,d*z1],[X,crown(z1),d*z1],[X,crown(z0),d*z0]];if(d*f>0)q.reverse();b.quad(f<0?'laminate':'cabTop',f<0?PAINT.warm:DARK,...q,d*f>0?[z0*5,crown(z0)*5,z1*5,wallTop*5]:[z0*5,wallTop*5,z1*5,crown(z1)*5]);}}
 b.box('cabTop',DARK,x+.014,(1.795+wallTop)/2,0,.034,wallTop-1.795,2.62);
 for(const d of [-1,1]){hi.prism('laminate',PAINT.warm,[[face,wallTop+.004],[face-.030,wallTop+.002],[face-.034,wallTop-.004],[face-.034,1.803],[face-.030,1.797],[x,1.797],[x,wallTop+.004]],d*(D+1.318)/2,1.318-D,{bevel:.002});hi.box('metal',alu,face-.012,1.794,d*(D+1.318)/2,.048,.005,1.318-D);
  hi.box('metal',alu,face-.004,(1.795+wallTop)/2,d*(D-.011),.030,wallTop-1.795,.022);hi.box('base',0xf0efe9,face-.0015,(2.026+2.112)/2,d*D,.003,.086,.010);}
 hi.box('metal',alu,face-.004,1.8005,0,.030,.011,2*D);hi.box('metal',alu,face-.004,wallTop-.004,0,.030,.010,2*D);b.box('laminate',PAINT.warm,face+.006,(1.795+wallTop)/2,0,.030,wallTop-1.795,2*D-.02);hi.box('panel',INK,face-.026,wallTop-.004,.075,.016,.012,.170);
 infoDisplay(ctx,face,-1,'f',.028);hi.plate('base',0xcbcac2,face-.014,1.929,-.777,.104,.078,.028,.006,[0,-Math.PI/2,0],{n:2,back:false});for(const q of [-.030,.030])hi.rod('base',0x55574f,face-.028,1.929+q*.6,-.777+q,face-.0285,1.929+q*.6,-.777+q,.0035,8);
 baggageNote(ctx,face,-1);
 for(const d of [-1,1]){b.box('laminate',board,x,1.262,d*1.316,.060,1.090,.018);
  // Curtains of the end window, tied back: pale pleated cloth towards the saloon, thinner sage cloth on the cab side of the glass.
  // Drawn on both faces: through the glass each cloth is also seen from behind.
  const drape=(X,f,paint,W0,W1,zo,n,amp)=>{const N=n*6,R=[0,.12,.24,.31,.38,.52,.75,1].map(t=>{const y=.735+t*1.055,pull=Math.exp(-(((t-.31)/.10)**2)),w=(t<.31?W0+.030*(.31-t)/.31:W0+(W1-W0)*((t-.31)/.69)**1.35)*(1-.30*pull);return Array.from({length:N+1},(_,j)=>{const u=j/N,c=Math.cos(u*Math.PI*2*n+Math.sin(u*7)*.5);return [X+f*(.014+amp*c*(1-.35*pull)),y,d*(zo-w*u),.76+.24*(c+1)/2-.10*pull];});});for(const flip of [false,true])hi.skin('cover',paint,R,{closed:false,uv:6,flip});};
  drape(F-.030,-1,0xe2ded4,.110,.300,1.306,9,.013);drape(x+.018,1,0xb3beae,.075,.180,1.215,5,.009);
  hi.box('cover',0xdad6cb,F-.046,1.062,d*1.256,.050,.024,.096);hi.box('metal',0xa9aca7,F-.046,1.788,d*1.16,.018,.010,.300);}
}
/* ------------------------------------------------------------------ Kumoha 383, gangway end */
const SPIN6={x:-9.500,z:.900};
function cabSix(ctx){
 const {s,mat}=ctx,b=new Batch(mat),p=new Batch(mat);
 // Half a turn about the vertical: the driver keeps the left seat and the desk its hand.
 ctx.deskMatrix=new T.Matrix4().makeRotationY(Math.PI).setPosition(SPIN6.x+DESK.x,0,SPIN6.z+DESK.z);desk(ctx,b,p,6);
 timetable(p,mat,plane(V(9.500,1.020,-.480),V(.085,0,.215),V(.12,.56,-.02)),{w:.180,h:.43,bracket:false});p.pipe('panel',INK,[[9.525,.80,-.470],[9.525,1.10,-.470]],.013,8);p.pipe('panel',INK,[[9.63,1.02,-.375],[9.63,1.26,-.385],[9.585,1.30,-.42]],.014,8,{bend:.03});p.round('panel',INK,9.60,1.32,-.395,.060,.110,.050,.010,2);driverSeat(p,8.735,-.735);visor(p,9.66,1.660,-.75,{w:.56});
 ctx.b.stamp(b,ctx.deskMatrix);ctx.hi.stamp(p,ctx.deskMatrix);
 const B=ctx.b,hi=ctx.hi,front=-9.905,K=.4465,paint=DARK;
 // ---- Frame of the passage: posts either side of the inner door, lintel, and the folded canvas hood along the tunnel ahead of it.
 for(const d of [-1,1]){
  B.box('cabTop',paint,front,1.02,d*.505,.100,2.04,.160);hi.box('panel',TRIM,front+.045,.925,d*.424,.020,1.830,.012);
  const N=26,R=[.030,.55,1.10,1.60,1.885].map(y=>Array.from({length:N+1},(_,j)=>{const u=j/N,z=.402+.020*Math.cos(u*Math.PI*2*6.5);return [-10.262+u*.330,y,d*z,.76+.24*(1-(z-.382)/.040)];}));hi.skin('base',0x625e57,R,{closed:false,uv:2,flip:d<0});B.box('base',0x4f4c46,-10.095,.96,d*.436,.330,1.86,.024);
  B.box('cabTop',paint,-10.258,1.264,d*.436,.090,.978,.050);
 }
 B.box('cabTop',paint,front,1.955,0,.100,.190,.90);B.box('base',0x55524c,-10.245,1.975,0,.078,.170,.776);hi.box('base',0x575349,-10.09,1.880,0,.300,.030,.79);
 // Behind the outer doors: glass above and below the locking bar (383_37, hobidas 1), the slate foot of the leaves under it.
 B.box('base',0x8f918b,-10.272,1.050,0,.012,.034,.806);B.box('cabTop',DEEP,-10.262,1.195,0,.036,.965,.112);
 B.box('cabTop',DEEP,-10.250,.352,0,.016,.704,.800);B.rod('panel',INK,-10.225,1.060,-.40,-10.225,1.060,.40,.013,10);for(const z of [-.13,.13]){hi.box('panel',INK,-10.222,1.062,z,.034,.050,.060);hi.pipe('metal',BRIGHT,[[-10.240,1.30,z*.55],[-10.215,1.30,z*.55],[-10.215,1.40,z*.55],[-10.240,1.40,z*.55]],.006,8,{bend:.01});}
 // Treadplates of the passage.
 hi.box('metal',0x8d8b83,-10.10,.012,0,.33,.022,.80);hi.box('metal',0xa6a398,-9.955,.018,0,.050,.032,.80);
 for(let i=0;i<9;i++)for(let j=0;j<22;j++){const a=(i+j)&1?.70:-.70;hi.box('metal',0xaaa79d,-10.235+i*.032,.0238,-.378+j*.036,.022,.0016,.0055,0,a,0);}
 // Inner door, shut while this car leads: slate leaf, large rounded window in a black gasket, slide bolt on the assistant's side.
 {const D=new Batch(mat),w=.830,h=1.835,ww=.485,wh=1.030,wy=1.290,M=plane(V(front+.056,0,0),V(0,0,-1),V(0,1,0)),r=.075,N=6;
  // Leaf with a real opening: a ring of quads from the rounded pane to the edge.
  const inner=[],outer=[];for(let q=0;q<4;q++)for(let i=0;i<=N;i++){const a=(q+i/N)*Math.PI/2,sx=q===0||q===3?1:-1,sy=q<2?1:-1;inner.push([sx*(ww/2-r)+Math.cos(a)*r,wy+sy*(wh/2-r)+Math.sin(a)*r]);outer.push(i===0&&q%2===0||i===N&&q%2===1?[sx*w/2,wy+sy*(wh/2-r)]:i===0||i===N?[sx*(ww/2-r),sy>0?h:.012]:[sx*w/2,sy>0?h:.012]);}
  const n=inner.length;for(const z of [0,-.032])for(let i=0;i<n;i++){const j=(i+1)%n,q=[[...inner[i],z],[...outer[i],z],[...outer[j],z],[...inner[j],z]];if(z)q.reverse();D.quad('cabTop',FACE,...q,[inner[i][0]*3,inner[i][1]*3,outer[j][0]*3,outer[j][1]*3]);}
  D.bezel('panel',TRIM,0,wy,0,ww+.050,wh+.050,r+.025,[[0,0],[.002,.010],[.012,.013],[.026,.004],[.028,-.030]],[0,0,0],{n:6});const F=[];for(const [u,v] of inner)F.push([u,v]);{const g=D.use('cabglass'),o=g.p.length/3;for(const [u,v] of F){g.p.push(u,v,-.016);g.n.push(0,0,1);g.c.push(.86,.9,.9);g.uv.push(u,v);}for(let i=1;i<F.length-1;i++)g.i.push(o,o+i,o+i+1);}
  D.plate('metal',0xa8aaa7,.372,.640,.006,.110,.066,.010,.004,[0,0,0],{n:1});D.rod('metal',BRIGHT,.352,.615,.018,.352,.705,.018,.009,12);D.box('metal',SATIN,.405,.640,.016,.030,.040,.012);for(let i=0;i<4;i++)for(let j=0;j<4;j++)D.rod('panel',INK,.255+i*.012,1.735+j*.012,0,.255+i*.012,1.735+j*.012,.001,.0032,6);
  const g=D.finish(group(ctx.near,'gangway-door'),'leaf');M.decompose(g.position,g.quaternion,g.scale);g.position.x=station(6,front+.056);g.userData.part={role:'gangway-inner-door',hinge:[station(6,front+.05),-.415],opens:'inward',state:null,evidence:'estimate'};}
 hi.tag('walkCaution',front+.0515,1.395,-.505,.055,.135,1,0);
 // Its level meets the lower edge of the windscreen (hobidas 2).
 const TOP6=.850;
 // ---- Assistant's side: worktop to the glass with a hatch, black nosing, cupboard door in a gasket, strap on its hook.
 {const o=[[-9.735,-.545],[-9.700,-.590],[-9.700,-1.306],[-9.90,-1.290],[-10.02,-1.270],[-10.17,-1.200],[-10.265,-1.05],[-10.335,-.80],[-10.36,-.545]].map(([x,z])=>[x,z]);worktop(B,hi,o,TOP6);nosing(hi,[[-9.95,-.541],[-9.735,-.541],[-9.696,-.590],[-9.696,-1.318]],TOP6-.014,.013);
  hi.bezel('cabTop',TOP,-9.985,TOP6,-.905,.420,.560,.012,[[0,-.001,.4],[.003,.0008,.35],[.006,.0018,1]],[-Math.PI/2,0,0],{n:2,fill:'cabTop',fillColor:TOP,uv:3});hi.box('metal',SATIN,-9.835,TOP6+.003,-.90,.012,.003,.055);hi.box('panel',TRIM,-10.215,TOP6+.0015,-.85,.004,.002,.50);
  hi.bezel('panel',TRIM,-9.7115,.438,-.950,.620,.686,.006,[[0,0],[0,.006],[.005,.008],[.012,.004]],[0,Math.PI/2,0],{n:1,fill:'cabTop',fillColor:DARK});hi.box('metal',SATIN,-9.703,.470,-1.225,.008,.070,.016);
  hi.box('metal',BRIGHT,-9.708,TOP6-.057,-.605,.012,.040,.018);hi.pipe('panel',0xd9a227,[[-9.700,TOP6-.067,-.605],[-9.690,TOP6-.122,-.612],[-9.695,.50,-.606],[-9.692,.28,-.600]],.0065,8,{bend:.03});hi.round('panel',0xd9a227,-9.692,TOP6-.162,-.608,.020,.050,.030,.008,2);}
 // Housings over the windscreen and the tumble-home of the ceiling (hobidas 2).
 // A black board under the brow keeps the backs of the head lamps out of sight.
 for(const d of [-1,1]){B.box('cabTop',paint,-9.900,1.880,d*.85,.18,.110,.53,0,0,0);B.box('cabTop',INK,-9.996,1.838,d*.720,.010,.216,.275,0,0,0);}
 // Conductor's switches behind either crew door: arrangement taken over from the Kuro 383, no photograph of this end shows the place.
 for(const d of [-1,1])conductorPanel(hi,mat,-8.784,1.3225,d,-1,false);
 // ---- Cab bulkhead towards the deck: pale outside, slate inside, door in the middle, a window either side.
 bulkhead(ctx);
}
function bulkhead(ctx){
 const {s,b,hi,mat,near}=ctx,x=s.cab.partition,t=.036,pale=0xd9dad4,WY=[.800,1.700],WZ=[.520,1.120],DW=.400,skin=(z0,z1,y0,y1)=>{b.box('laminate',pale,x+t*.25,(y0+y1)/2,(z0+z1)/2,t*.5,y1-y0,Math.abs(z1-z0));b.box('cabTop',DARK,x-t*.25,(y0+y1)/2,(z0+z1)/2,t*.5,y1-y0,Math.abs(z1-z0));};
 for(const d of [-1,1]){
  skin(d*DW,d*1.322,0,WY[0]);skin(d*DW,d*1.322,WY[1],1.835);skin(d*DW,d*WZ[0],...WY);skin(d*WZ[1],d*1.322,...WY);
  // The top follows the vault.
  {const Z=[0,.60,.66,.917,1.042,1.133,1.238,1.288,1.318];for(let i=1;i<Z.length;i++){const [z0,z1]=[Z[i-1],Z[i]],lo=1.828;if(crown(z0)<lo+.004)continue;for(const f of [-1,1]){const X=x+f*t/2,q=[[X,lo,d*z0],[X,lo,d*z1],[X,Math.max(lo+.001,crown(z1)),d*z1],[X,crown(z0),d*z0]];if(d*f>0)q.reverse();b.quad(f>0?'laminate':'cabTop',f>0?pale:DARK,...q,[z0*3,lo*3,z1*3,2.1*3]);}}}
  const zc=d*(WZ[0]+WZ[1])/2,w=WZ[1]-WZ[0],h=WY[1]-WY[0],yc=(WY[0]+WY[1])/2;hi.bezel('metal',0xb4b7b2,x+t/2,yc,zc,w+.030,h+.030,.012,[[0,0],[0,.006],[.012,.007],[.016,0],[.016,-.030]],[0,Math.PI/2,0],{n:1});hi.bezel('panel',TRIM,x-t/2,yc,zc,w+.040,h+.040,.012,[[0,0],[0,.006],[.012,.007],[.020,0]],[0,-Math.PI/2,0],{n:1});b.face('cabglass',0xe4ecea,x,yc,zc,w,h,1,0);
  // Blue-grey curtain gathered at the outer edge on the cab side.
  const N=24,R=[0,.5,1].map(q=>Array.from({length:N+1},(_,j)=>{const u=j/N,c=Math.cos(u*Math.PI*2*5);return [x-.052-.012*c,.79+q*.94,d*(1.130-.120*u*(1-.15*Math.sin(q*3))),.8+.2*(1-(c+1)/2)];}));hi.skin('curtain1',0x59636c,R,{closed:false,uv:5,flip:d>0});
  hi.box('metal',0xbfc1bc,x+t/2+.002,.94,d*(DW+.013),.012,1.88,.030);hi.box('base',0x9fa19b,x+t/2+.001,.070,d*(DW+1.322)/2,.008,.140,1.322-DW);
  // Loop rail on the deck side under each window (抜け蔵 37).
  const a=DW+.11,e=1.17;hi.pipe('bright',0xcfd1cc,[[x+t/2,.42,d*a],[x+.062,.42,d*a],[x+.062,.735,d*a],[x+.062,.735,d*e],[x+.062,.42,d*e],[x+t/2,.42,d*e]],.0125,10,{bend:.045});
 }
 // Door: stroked laminate like the saloon doors, rectangular window in the upper half, pull at the driver's side.
 const D=new Batch(mat),w=DW*2-.012,wy=[.790,1.690],ww=.590,h=1.832;const leaf=(z0,z1,y0,y1)=>{D.face('doorFace',0xffffff,.015,(y0+y1)/2,(z0+z1)/2,z1-z0,y1-y0,1,0,[-z1*2.55,y0*2.55,-z0*2.55,y1*2.55]);D.box('cabTop',DARK,-.009,(y0+y1)/2,(z0+z1)/2,.012,y1-y0,z1-z0);};
 leaf(-w/2,w/2,.010,wy[0]);leaf(-w/2,w/2,wy[1],h);leaf(-w/2,-ww/2,...wy);leaf(ww/2,w/2,...wy);
 for(const q of [1,-1])D.bezel('metal',0xb9bcb7,q>0?.015:-.015,(wy[0]+wy[1])/2,0,ww+.028,wy[1]-wy[0]+.028,.006,[[0,0],[0,.005],[.011,.006],[.015,-.004]],[0,q*Math.PI/2,0],{n:1});D.face('cabglass',0xe4ecea,0,(wy[0]+wy[1])/2,0,ww,wy[1]-wy[0],1,0);
 D.pipe('bright',0xd2d4cf,[[.015,.86,.345],[.046,.86,.345],[.046,1.06,.345],[.015,1.06,.345]],.0075,8,{bend:.012});D.rod('metal',SATIN,.015,.74,.345,.020,.74,.345,.012,16);
 D.tag('crewOnly',.0165,.700,0,.110,.080,1,0);D.tag('note',.0012,.862,-.215,.115,.120,1,0);
 const g=D.finish(near,'cab-door');g.position.set(station(6,x),0,0);g.userData.part={role:'cab-bulkhead-door',hinge:[station(6,x),-DW],state:null,evidence:'estimate'};
}
/** Floor plates and low side boards inside the nose, common to both ends. */
function nose(ctx){
 const {s,b}=ctx,green=s.green;
 const edges=green?[[s.right,1.314],[9.48,1.296],[9.83,1.240],[10.29,1.055]]:[[-10.45,.75],[-10.35,.92],[-10.24,1.045],[-10.08,1.150],[-9.90,1.205],[s.left,1.238]];
 // On the gangway car the side boards step round the lamp housings.
 const boards=green?edges:[[-10.45,.53],[-10.262,.55],[-10.25,1.035],...edges.slice(3)];
 for(let i=1;i<edges.length;i++){const [a,l]=edges[i-1],[q,r]=edges[i];b.quad('base',0x505552,[a,0,-l],[a,0,l],[q,0,r],[q,0,-r]);}
 for(let i=1;i<boards.length;i++){const [a,l]=boards[i-1],[q,r]=boards[i];for(const d of [-1,1]){const ring=[[a,0,d*l],[q,0,d*r],[q,.612,d*r],[a,.612,d*l]];if(d===1)ring.reverse();b.quad('base',DARK,...ring);}}
 b.box('base',DARK,green?10.285:-10.259,.375,0,.032,.75,green?2.057:1.845);
}
export function cockpit(ctx){
 if(!ctx.s.cab)return;
 nose(ctx);if(ctx.s.green){screen(ctx);cabOne(ctx);}else cabSix(ctx);
}
