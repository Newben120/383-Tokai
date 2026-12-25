/** B • C-AU35S shell, C-PS27 power feed and cab aerials.
 * Side apertures and module intervals from the long side-view records;
 * service lids and corner inlets follow the A4 overhead view 2023-07-22;
 * fasteners, recess depths and the inner coil are illustrative, not measured. */
import {pm,stock,put,label} from './shop.js';
import {crown as shape} from '../a/profile.js';
import {unstation} from '../a/stations.js';
const crown=(x,z,no)=>shape(unstation(no,x),z,no);
import {insulator} from './collector.js';

function AC(g){
  // Recessed black seal, pale removable side and a darker cover.
  g.box('vent',0,3.366,0,4.731,.078,1.582,.011);
  g.box('plate',0,3.391,0,4.589,.047,1.726,.006);
  g.box('iron',0,3.506,0,2.746,.199,1.698,.025);
  g.box('roof',0,3.588,0,2.738,.067,1.677,.009);
  for(const s of pm){
    // Small clear through-vent cuts lip by lip, not a repeated side decal.
    const z=s*.879;
    if(g.mid){
      g.box('vent',0,3.5,s*.852,2.65,.195,.018,.004);
      for(const [x,w] of [[-1.105,.449],[0,1.079],[1.105,.449]])
        g.box('washed',x,3.502,z,w,.233,.045,.003);
      for(const a of pm){
        const u=a*.71;
        for(const [yy,h] of [[3.401,.031],[3.443,.025],[3.495,.027],[3.5625,.061]])
          g.box('washed',u,yy,z,.340,h,.045,.003);
        if(g.near)for(const x of [.318,.927,1.266])
          g.pin('flange',s,a*x,3.413,s*.9,.008,.006,8);
      }
    }else{
      g.box('washed',0,3.502,z,2.674,.233,.045);
      for(const a of pm)g.box('belt',a*.713,3.48,s*.905,.338,.114,.008);
    }
    g.box('edge',0,3.627,s*.837,2.653,.036,.104,.005);
    cowl(g,s);
  }
  // The full-width central field is a CLOSED pair of maintenance lids, not an
  // exposed condenser. Twin pronounced seams and bevelled outer flanges.
  g.box('sole',0,3.628,0,2.688,.050,1.63,.008);
  g.box('coolerLid',0,3.656,0,.428,.040,1.574,.005,.74);
  for(const side of pm){
    g.box('steel',0,3.665,.815*side,2.66,.041,.041,.008);
    lid(g,side);
    g.box('alum',side*.214,3.677,0,.041,.046,1.57,.008,.88);
    if(g.mid){
      for(const q of [.295,1.19])for(const f of pm){
        g.box('sole',side*q,3.687,f*.697,.081,.017,.081,.005);
        if(g.near){
          g.rod('pin',[side*q-.024,3.699,f*.7],[side*q+.018,3.707,f*.7],.006,5);
          g.rod('pin',[side*q+.019,3.689,f*.719],[side*q+.020,3.704,f*.698],.005,5);
        }
      }
    }
  }
}
// Stamped service lid wraps from a shallow crown to folded rain edges. The
// scalloped outer lip tapers around the rectangular end hatch, as seen in
// A4+A204 footage. Flutes, creases and bolts are not measured tooling data.
function lid(g,side){
  const u=g.mid?[0,.05,.21,.55,.84,.974,1]:[0,.82,1],
  zz=g.mid?[-.814,-.792,-.754,-.701,-.59,-.47,-.42,-.28,0,.28,.42,.47,.59,.701,.754,.792,.814]:[-.814,-.59,-.42,0,.42,.59,.814],
  end=z=>{const v=Math.abs(z);if(v<.42)return 1.455;if(v<.59)return 1.455-.106*(v-.42)/.17;if(v<.7)return 1.349;return 1.349+.106*(v-.7)/.114},
  point=(t,z)=>{
    const az=Math.abs(z),x=.235+t*(end(z)-.235);
    const chamfer=az>.753?.034*Math.pow((az-.753)/.061,1.5):0;
    const down=t>.972?.009*(t-.972)/.028:0;
    return[side*x,3.693-.012*(z/.814)**2-chamfer-down+Math.sin(Math.PI*t)*.006,z];
  };
  for(let i=1;i<u.length;i++)for(let j=1;j<zz.length;j++){
    const t=(u[i]+u[i-1])/2,z=(zz[j]+zz[j-1])/2;
    const pat=(.86+.06*(side>0)+.03*Math.sin(8.1*t+1.8*z))*(.99+.015*Math.cos(11*z)-.018*Math.cos(37*z+.8*t));
    g.face('coolerLid',[point(u[i-1],zz[j-1]),point(u[i],zz[j-1]),point(u[i],zz[j]),point(u[i-1],zz[j])],[0,1,0],pat);
  }
  for(const t of [0,1])for(let j=1;j<zz.length;j++){
    const a=point(t,zz[j-1]),b=point(t,zz[j]),drop=v=>[v[0],v[1]-.010,v[2]];
    g.face('steel',[a,b,drop(b),drop(a)],[t?side:-side,0,0],.74);
  }
  for(const z of [-.814,.814])for(let j=1;j<u.length;j++){
    const a=point(u[j-1],z),b=point(u[j],z);
    g.face('steel',[a,b,[b[0],b[1]-.013,b[2]],[a[0],a[1]-.013,a[2]]],[0,0,z],.72);
  }
}
// One naturally narrowing shell at each end. The four grille positions (two
// on each bonnet) are omitted from the skin topology, so shading and recess
// remain legible from low angles without a coincident textured rectangle.
function cowl(g,s){
  const profiles=[
    [1.336,3.65,.889],[1.366,3.669,.901],[1.45,3.674,.905],
    [2.124,3.674,.900],[2.184,3.667,.896],[2.243,3.654,.885],
    [2.298,3.628,.859],[2.353,3.57,.808],[2.398,3.501,.745],
    [2.425,3.449,.686],[2.438,3.413,.637]
  ];
  const zs=[-1,-.965,-.891,-.839,-.581,-.5,.5,.581,.839,.891,.965,1], low=3.366;
  const ht=z=>{const za=Math.abs(z);return za>.964?.036:za>.890?.013:za>.838?.005:za<.51?-.001:0;};
  const P=(r,z)=>[s*r[0],r[1]-ht(z),r[2]*z];
  if(!g.mid){
    const xs=[profiles[0],profiles[3],profiles[5],profiles[7],profiles.at(-1)],zz=[-1,-.84,.84,1];
    for(let i=1;i<xs.length;i++){
      for(let j=1;j<zz.length;j++)g.face('washed',[P(xs[i-1],zz[j-1]),P(xs[i],zz[j-1]),P(xs[i],zz[j]),P(xs[i-1],zz[j])],[0,1,0],.97);
      for(const h of pm){
        const a=P(xs[i-1],h),b=P(xs[i],h);
        g.face('washed',[a,b,[b[0],low,b[2]],[a[0],low,a[2]]],[0,0,h],.93);
      }
    }
    for(let j=1;j<zz.length;j++){
      const a=P(xs.at(-1),zz[j-1]),b=P(xs.at(-1),zz[j]);
      g.face('washed',[a,b,[b[0],low,b[2]],[a[0],low,a[2]]],[s,0,0],.90);
    }
    for(const h of pm)g.face('sole',[[s*1.46,3.677,.526*h],[s*2.12,3.677,.526*h],[s*2.12,3.677,.748*h],[s*1.46,3.677,.748*h]],[0,1,0],.9);
    g.face('roof',[[s*1.46,3.678,-.45],[s*2.12,3.678,-.45],[s*2.12,3.678,.45],[s*1.46,3.678,.45]],[0,1,0],.7);
    return;
  }
  for(let i=1;i<profiles.length;i++){
    const l=profiles[i-1],r=profiles[i];
    for(let j=1;j<zs.length;j++){
      const z0=zs[j-1],z1=zs[j];
      if(i===3&&(j===4||j===8||j===6))continue;
      g.face('washed',[P(l,z0),P(r,z0),P(r,z1),P(l,z1)],[0,1,0],.97);
    }
    for(const sign of pm){
      const f=(p,h)=>[s*p[0],h,p[2]*sign],lf=P(l,sign),rf=P(r,sign);
      g.face('washed',[lf,rf,f(r,low),f(l,low)],[0,0,sign],.93);
    }
  }
  for(const [r,dx] of [[profiles[0],-s],[profiles[profiles.length-1],s]]){
    for(let j=1;j<zs.length;j++){
      const a=P(r,zs[j-1]),b=P(r,zs[j]);
      g.face('washed',[a,b,[b[0],low,b[2]],[a[0],low,a[2]]],[dx,0,0],.86);
    }
  }
  const l=profiles[2],r=profiles[3];
  for(const [z0,z1,kind] of [[-.839,-.581,'grille'],[.581,.839,'grille'],[-.5,.5,'door']]){
    const rim=[P(l,z0),P(r,z0),P(r,z1),P(l,z1)],dy=kind==='door'?.009:.055;
    const floor=rim.map(([x,y,z])=>[x,y-dy,z]);
    g.face(kind==='door'?'roof':'vent',floor,[0,1,0],kind==='door'?.72:.72);
    for(let n=0;n<4;n++){
      const f=(n+1)%4;
      // Winding wanted toward open interior; canonical centroid to edge.
      const cen=[(s*(l[0]+r[0])/2-rim[n][0])*.6,0,(z0+z1)*.451-rim[n][2]];
      g.face('iron',[rim[n],rim[f],floor[f],floor[n]],cen,.83);
    }
    if(kind==='grille'){
      if(g.mid){
        const count=g.near?26:11,zw=.9025*(z1-z0)-.013;
        for(let i=0;i<count;i++){
          const x=s*(1.455+(i+.5)*.661/count);
          const z=(z0+z1)*.45125,u=.2*.66/count;
          g.face('iron',[[x-u,3.649,z-zw/2],[x+u,3.66,z-zw/2],[x+u,3.66,z+zw/2],[x-u,3.649,z+zw/2]],[0,1,0],.83);
        }
        if(g.near)g.box('flange',s*1.786,3.660,.9025*(z0+z1)/2,.652,.009,.012,0,.84);
      }
    }else if(g.mid){
      for(const sign of pm){
        g.box('flange',s*1.775,3.666,sign*.409,.586,.009,.014,0,.84);
        g.box('sole',s*1.565,3.672,sign*.235,.073,.019,.045,.004);
        g.rod('edge',[s*1.548,3.69,sign*.235],[s*1.589,3.69,sign*.235],.008,5);
        if(g.near)for(const d of [1.523,2.055])
          g.rod('pin',[s*d,3.667,sign*.348],[s*d,3.677,sign*.348],.009,6);
      }
    }
  }
  if(g.mid){
    g.box('belt',s*1.337,3.51,0,.014,.247,1.743,.005);
    for(const l of pm){
      g.box('steel',s*1.35,3.684,l*.736,.116,.028,.075,.006);
      if(g.near)g.pin('edge',l,s*1.964,3.519,.903*l,.009,.012,8);
    }
  }
}

function roofPanAux(g){
  const x=9.155, y=3.363, z=-.30;
  g.box('belt',x,y+.033,z,.424,.078,.311,.009);
  g.turn('iron',[x,y,z],[0,1,0],[[.058,0],[.058,.114,.76],[.08,.113],[.094,.107],
    [.104,.106],[.114,.114],[.27,.113],[.299,.119],[.323,.114],[.329,.093],[.332,0]],g.near?24:10,.92);
  if(g.mid){
    for(const sign of pm){
      g.box('plate',x+sign*.116,y+.101,z,.019,.121,.17,.005);
      g.rod('pin',[x+sign*.151,y+.063,z],[x+sign*.151,y+.089,z],.015,6);
    }
    g.rod('iron',[x,3.679,z],[x-.064,3.679,z],.026,8);
    g.cable('belt',[[x-.04,3.68,z],[x-.183,3.651,z],[x-.21,3.547,z],[x-.31,3.538,z],[x-.344,3.57,z],[x-.343,3.621,z]],.009,6);
    g.box('alum',x,3.55,z-.113,.076,.028,.006,0,.81);
    for(const q of [6.59,8.282,8.786,9.617,10.015]){
      g.box('plate',q,3.384,z,.061,.067,.23,.006);
      g.rod('steel',[q,3.407,z-.069],[q,3.435,z-.069],.025,7);
      g.rod('steel',[q,3.407,z+.06],[q,3.425,z+.06],.025,7);
    }
    g.rod('plate',[x-.336,3.369,z],[x-.336,3.606,z],.013,7);
    insulator(g,x-.336,3.369,z,.181,.053);
    for(const q of [7.07,7.95]){
      g.rod('silver',[q,3.61,-.334],[q,3.614,-.481],.018,8);
    }
  }
  for(const d of pm){
    const off=z+.063*d;
    g.cable('iron',[[10.178,3.354,off],[10.131,3.415,off],[9.98,3.439,off],[9.726,3.437,off],[9.286,3.431,off]],.019,7);
    g.cable('oiled',[[x-.091,3.441,off],[8.637,3.448,off],[8.576,3.51,off],[8.505,3.614,off],[8.457,3.633,off],[8.144,3.642,off],[8.02,3.666,off]],.012,7);
  }
  if(g.mid){
    g.cable('rub',[[6.506,3.349,.263],[6.645,3.461,.239],[6.777,3.407,.236],[6.937,3.55,.266],[7.107,3.597,.283]],.016,7);
    g.cable('belt',[[8.664,3.36,-.389],[8.19,3.456,-.377],[8.095,3.636,-.385],[8.014,3.652,-.396],[7.795,3.682,-.399]],.014,7);
    g.box('steel',9.89,3.387,.004,.649,.04,.47,.012);
    if(g.near)for(const q of [9.611,9.815,10.02,10.171])for(const side of pm)
      g.rod('pin',[q,3.4,side*.204],[q,3.423,side*.204],.011,6);
  }
}
// Cross-team contract: seat both cab antennae in A's actual varying roof crown,
// not a single height copied from the tip of the cab. Seal follows the skin
// and the mast stands upright on a levelled cast pad (fasteners approximate).
export const AERIAL_SEAL_OVERLAP_M=.004; // includes analytic vs tessellated A-shell discrepancy
export function aerialMount(no,secondary=false){
  const dir=no===1?1:-1,x0=no===1?7.610:-8.212;
  const x=secondary?x0+dir*(no===1?.254:.105):x0,z=secondary?(no===1?-.427:.48):.004,r=secondary?.066:.119;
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
function cabAerial(g,no){
  const a=aerialMount(no),b=aerialMount(no,true),{x,z}=a,y=a.upper+.014;
  socket(g,no,a);socket(g,no,b);
  g.turn('iron',[x,y-.014,z],[0,1,0],[[0,.104],[.018,.104],[.04,.089],[.043,.063],[.23,.054],[.239,.046],[.24,0]],g.near?24:10);
  g.rod('belt',[x,y+.043,z],[x,y+.07,z],.068,14);
  const y2=b.upper;
  g.turn('alum',[b.x,y2,b.z],[0,1,0],[[0,.057],[.008,.061],[.019,.061],[.021,.05]],g.mid?11:8);
  g.turn('belt',[b.x,y2+.01,b.z],[0,1,0],[[.011,0],[.012,.052],[.077,.046],[.081,.054],[.093,.052],[.102,.034],[.127,.027],[.128,0]],g.near?15:8);
  if(g.near){
    const route=[0,.31,.72,1].map(t=>{const xx=x+(b.x-x)*t,zz=z+(b.z-z)*t;return[xx,crown(xx,zz,no)+.017+.007*Math.sin(t*Math.PI),zz]});
    g.cable('belt',route,.008,6);
    for(const i of pm)for(const j of pm)g.rod('pin',[x+.058*i,y+.006,z+.058*j],[x+.058*i,y+.028,z+.058*j],.009,6);
  }
}

export function mountRoof({body,car}){
  const origin=[0,-.45,-.11,-.11,-.11,-.11,.012][car.no];
  const active=car.no===1||car.powered;
  const config=car.no===1?'A':car.no===6?'B':'M';
  const extra=g=>{if(car.powered)roofPanAux(g);if(car.no===1||car.no===6)cabAerial(g,car.no);};
  const shell=put(body,label(car,'C-AU35S'),stock('cooler',1,AC),origin);
  const connections=active?put(body,label(car,'roof-terminals'),stock('roof-'+config,1,extra)):null;
  let a=1,b=1;
  return {shell,connections,update(lod,roofLOD){
    if(lod!==a){shell.geometry=stock('cooler',lod,AC);a=lod;}
    if(active&&roofLOD!==b){connections.geometry=stock('roof-'+config,roofLOD,extra);b=roofLOD;}
  }};
}
