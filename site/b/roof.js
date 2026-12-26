/** B • C-AU35S shell, C-PS27 power feed and cab aerials.
 * Side apertures and module intervals from the long side-view records;
 * service lids and corner inlets follow the A4 overhead view 2023-07-22;
 * fasteners, recess depths and the inner coil are illustrative, not measured. */
import {pm,stock,put,label,tone} from './shop.js';
import {crown as shape} from '../a/profile.js';
import {unstation} from '../a/stations.js';
const crown=(x,z,no)=>shape(unstation(no,x),z,no);
import {skin} from './gate-coupler.js';
import {cooler} from './cooler.js';

/** Pantograph end of cars 2, 4 and 6 (photos 49, 50 left; 33, 35, 36 right; 05, 88 from above): a plain sheet
 * covers the corrugation from x 6.5 to the coupled end; the grey can stands at x 9.29, z -.45 (27.5 x 36 cm,
 * inverted from both sides), its lead runs over a post to the terminal of the pantograph. */
const SHEET=6.50,CAN=[9.29,-.45];
function roofPanAux(g,end){
  const nx=g.near?20:g.mid?12:5,nz=g.mid?17:9,at=(i,n,a,b)=>a+(b-a)*i/(n-1);
  // Soiling: rust-brown under and around the collector, grey towards the edges and the coupling.
  const soil=(x,z)=>{const u=(x-7.95)/1.25,v=(z-.12)/.62,q=Math.exp(-u*u*u*u-v*v*.9),w=.5+.5*Math.sin(x*9.1+z*5.3)*Math.sin(x*3.7-z*11.9);return Math.min(.62,q*(.30+.34*w));};
  const P=Array.from({length:nx},(_,i)=>Array.from({length:nz},(_,j)=>{const x=at(i,nx,SHEET,end-.004),z=at(j,nz,-1.035,1.035);return [x,crown(x,z,2)+.007,z];}));
  skin(g,(i,j)=>tone('mat',0x7a5a3a,soil(P[i][j][0],P[i][j][2])),P,()=>[0,1,0],{ring:false});
  // Edge strip across the roof at the end of the corrugated sheet, and the rims of the plain one.
  for(let j=1;j<nz;j++){const a=P[0][j-1],b=P[0][j],w=.045,h=.012;
    g.face('roof',[[a[0]-w/2,a[1]+h,a[2]],[a[0]+w/2,a[1]+h,a[2]],[b[0]+w/2,b[1]+h,b[2]],[b[0]-w/2,b[1]+h,b[2]]],[0,1,0],1.02);
    for(const s of pm)g.face('roof',[[a[0]+s*w/2,a[1]+h,a[2]],[b[0]+s*w/2,b[1]+h,b[2]],[b[0]+s*w/2,b[1]-.022,b[2]],[a[0]+s*w/2,a[1]-.022,a[2]]],[s,0,0],.9);}
  for(let i=1;i<nx;i++)for(const j of [0,nz-1]){const a=P[i-1][j],b=P[i][j];g.face('mat',[a,b,[b[0],b[1]-.012,b[2]],[a[0],a[1]-.012,a[2]]],[0,0,j?1:-1],.9);}
  // The can: rolled sheet with a flat lid, dark recess with two studs at its foot on the outside.
  const [x,z]=CAN,n=g.near?40:g.mid?22:12,y=3.366,can=tone('castGrey',0x8f8f8b,.75);
  g.turn(can,[x,y,z],[0,1,0],[[0,.1375,.90],[.020,.1375],[.345,.1375],[.345,.141],[.358,.141],[.364,.136],[.364,0]],n);
  if(g.mid){
    const o=[-.52,-.854],p=[o[1],-o[0]],spot=(u,h,r)=>[x+o[0]*r+p[0]*u,y+h,z+o[1]*r+p[1]*u];
    g.face('soot',[spot(-.070,.022,.1385),spot(.070,.022,.1385),spot(.070,.092,.1385),spot(-.070,.092,.1385)],[o[0],0,o[1]]);
    for(const [u0,u1,h0,h1] of [[-.078,.078,.092,.100],[-.078,.078,.014,.022],[-.078,-.070,.014,.100],[.070,.078,.014,.100]])
      g.face(can,[spot(u0,h0,.1405),spot(u1,h0,.1405),spot(u1,h1,.1405),spot(u0,h1,.1405)],[o[0],0,o[1]],.9);
    for(const u of pm){const a=spot(u*.030,.056,.130),b=spot(u*.030,.056,.158);g.rod('pin',a,b,.015,g.near?10:6);if(g.near)g.rod('hoseBrown',b,spot(u*.030,.050,.180),.010,6);}
    // Lead: thin black tail of the can, then the grey hose over its post and up to the clamp (photo 50).
    g.cable('rub',[[9.170,3.708,-.420],[9.130,3.702,-.405],[9.100,3.660,-.385],[9.088,3.590,-.360],[9.092,3.530,-.335],[9.105,3.500,-.320]],.008,g.near?7:4,g.near?16:7);
    g.cable('hoseGrey',[[9.112,3.492,-.318],[9.066,3.555,-.308],[8.990,3.590,-.300],[8.945,3.560,-.300],[8.932,3.470,-.300],[8.905,3.400,-.300],[8.860,3.380,-.290],[8.770,3.379,-.210],[8.640,3.379,-.100],[8.545,3.400,-.020],[8.500,3.470,.022],[8.478,3.560,.050],[8.452,3.634,.070],[8.412,3.674,.086]],.017,g.near?9:5,g.near?44:20);
    g.rod('beamGrey',[9.004,3.368,-.300],[9.004,3.585,-.300],.013,g.near?8:5);g.box('beamGrey',9.004,3.374,-.300,.080,.014,.070,.002);g.box('beamGrey',8.990,3.586,-.300,.050,.016,.044,.002);
    g.turn('castDark',[8.770,3.366,-.210],[0,1,0],[[0,.040],[.022,.038],[.028,.020],[.028,0]],g.near?12:7);
  }
  // Leads of the can along the roof to the coupled end, held by saddles.
  const roofAt=(X,Z)=>crown(X,Z,2)+.007;
  for(const q of [-.395,-.505]){
    const line=[[9.450,.020],[9.560,.012],[9.760,.010],[9.980,.010],[10.160,.010],[10.290,.004]].map(([X,h])=>[X,roofAt(X,q)+h+.012,q]);
    g.cable('hoseBrown',[[9.420,3.436,q],...line],.014,g.near?8:5,g.near?18:8);
  }
  if(g.mid)for(const X of [9.640,9.900,10.130]){g.box('beamGrey',X,roofAt(X,-.45)+.014,-.45,.034,.030,.190,.003);if(g.near)for(const s of pm)g.rod('pin',[X,roofAt(X,-.45)+.026,-.45+s*.078],[X,roofAt(X,-.45)+.036,-.45+s*.078],.010,6);}
}
// Cross-team contract: seat both cab antennae in A's actual varying roof crown,
// not a single height copied from the tip of the cab. Seal follows the skin
// and the mast stands upright on a levelled cast pad (fasteners approximate).
export const AERIAL_SEAL_OVERLAP_M=.015; // reaches the floor of the roof grooves (.013)
export function aerialMount(no,secondary=false){
  const dir=no===1?1:-1,x0=no===1?7.610:-8.212;
  const x=secondary?x0+dir*(no===1?.254:.105):x0,z=secondary?(no===1?-.427:.48):.004,r=secondary?.052:.104;
  const corners=Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),z+r*Math.sin(i*Math.PI/16)]);
  const upper=Math.max(...corners.map(([xx,zz])=>crown(xx,zz,no)))+.006;
  return {x,z,r,upper};
}
function socket(g,no,{x,z,r,upper}){
  const n=g.near?28:g.mid?16:8,ring=[];
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,dx=r*Math.cos(a),dz=r*Math.sin(a),xx=x+dx,zz=z+dz;
    ring.push([[xx,crown(xx,zz,no)-AERIAL_SEAL_OVERLAP_M,zz],[xx,upper-.003,zz],[x+.975*dx,upper,z+.975*dz]]);
  }
  for(let i=0;i<n;i++){
    const a=ring[i],b=ring[(i+1)%n],d=[a[1][0]-x,0,a[1][2]-z];
    g.face('belt',[a[0],b[0],b[1],a[1]],d,.85);
    g.face('painted',[a[1],b[1],b[2],a[2]],[d[0],.09,d[2]],.90);
  }
  g.face('painted',ring.map(h=>h[2]),[0,1,0],.88);
}
// Radio aerials of the cabs (photos 14, 16, 58, 80, 81): a plain tapered mast on a bolted flange and, on the
// second position, a drum on a narrow foot with a clamped cap, an eye and a thin wire looping back to the roof.
// Sizes from photos 16 and 81 on cameras solved from the four headlamps (about 1 cm); car 6 has the same two (80).
function cabAerial(g,no){
  const a=aerialMount(no),b=aerialMount(no,true),{x,z}=a,y=a.upper,s=Math.sign(b.z),mast=tone('castGrey',0x75726a,.45);
  socket(g,no,a);socket(g,no,b);
  g.turn(mast,[x,y,z],[0,1,0],[[0,.095],[.011,.095],[.013,.091],[.014,.068],[.050,.066],[.210,.0575],[.213,.0555],[.222,.038],[.228,.018],[.230,0]],g.near?28:g.mid?14:8);
  if(g.mid)for(let i=0;i<6;i++){const t=(i+.5)*Math.PI/3;g.rod('iron',[x+.081*Math.cos(t),y+.011,z+.081*Math.sin(t)],[x+.081*Math.cos(t),y+.021,z+.081*Math.sin(t)],.009,6);}
  const Y=b.upper,n=g.near?24:g.mid?12:7;
  g.turn('castDark',[b.x,Y,b.z],[0,1,0],[[0,.040],[.024,.040]],n);
  g.turn(tone('castGrey',0x8d877b,.50),[b.x,Y+.022,b.z],[0,1,0],[[0,.030],[0,.068],[.004,.072],[.046,.072],[.050,.068],[.050,.030]],n);
  g.turn('castDark',[b.x,Y+.072,b.z],[0,1,0],[[0,.036],[.036,.036],[.037,.038],[.066,.038],[.070,.034],[.070,0]],n);
  if(!g.mid)return;
  for(let i=0;i<4;i++){const t=(i+.5)*Math.PI/2,c=b.x+.056*Math.cos(t),d=b.z+.056*Math.sin(t);g.rod('castDark',[c,Y+.072,d],[c,Y+.103,d],.0085,g.near?8:6);}
  g.rod('castDark',[b.x-.010,Y+.150,b.z],[b.x+.010,Y+.150,b.z],.009,g.near?10:6);
  const foot=[b.x-Math.sign(b.x)*.030,0,b.z+s*.125];foot[1]=crown(foot[0],foot[2],no)+.004;
  g.cable('hoseGrey',[[b.x,Y+.152,b.z],[b.x-.004,Y+.156,b.z+s*.035],[b.x-.010*Math.sign(b.x),Y+.148,b.z+s*.090],[foot[0],foot[1]+.090,foot[2]],foot],.0045,g.near?6:4,g.near?16:7);
}

export function mountRoof({body,car}){
  // The unit sits midway between the bogie centres (measured on cars 1-5, both sides).
  const origin=(car.bogies[0]+car.bogies[1])/2;
  const active=car.no===1||car.powered;
  const config=car.no===1?'A':car.no===6?'B':'M';
  const extra=g=>{if(car.powered)roofPanAux(g,car.no===6?10.475:10.4);if(car.no===1||car.no===6)cabAerial(g,car.no);};
  const shell=put(body,label(car,'C-AU35S'),stock('cooler',1,cooler),origin);
  const connections=active?put(body,label(car,'roof-terminals'),stock('roof-'+config,1,extra)):null;
  let a=1,b=1;
  return {shell,connections,update(lod,roofLOD){
    if(lod!==a){shell.geometry=stock('cooler',lod,cooler);a=lod;}
    if(active&&roofLOD!==b){connections.geometry=stock('roof-'+config,roofLOD,extra);b=roofLOD;}
  }};
}
