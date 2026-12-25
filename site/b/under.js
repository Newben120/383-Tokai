/** B • floor-level equipment. Coordinates are longitudinal metres relative to
 * the coupling midpoint. The two sides are independent inventories, not mirror
 * copies. This is an observational envelope, not a maintenance/electrical plan.
 *
 * Types: S sectional inverter-style case, V converter pair, H transverse
 * heat-exchanger louvers, F fins, L nested vent, T pressure tank, W sloped
 * service tank, P compressor-shaped service module, D service cutout, B case.
 */
import {pm,put,label,stock} from './shop.js';
import {FORMATION} from '../spec.js';
import {eastInventory} from './observations.js';
import {screenLayout,drawScreenRim,addScreens} from './screens.js';

const leftM=[
  ['B',9.87,.41],['D',9.26,.47],['B',4.85,.79],['B',4.01,.78],['P',2.661,1.359],
  ['V',1.08,1.28],['B',0,.765],['V',-1.08,1.28],['H',-3.344,3.058],['D',-5.14,.37]
];
const left={
  1:[['D',4.63,.34],['B',3.93,.64],['H',1.735,3.1],['F',-.314,.654],['S',-2.62,3.58],
     ['B',-4.926,.779],['D',-5.589,.39],['B',-9.76,.514]],
  2:[...leftM,['B',-9.37,.47]],
  3:[['B',9.24,.463],['D',5.032,.308],['B',4.469,.385],['B',3.776,.54],
     ['H',1.871,3.053],['T',-1.135,1.48],['W',-2.823,1.804],['B',-4.504,.817],
     ['D',-5.182,.324],['B',-9.306,.463]],
  4:[...leftM,['B',-9.37,.47]],
  5:[['B',9.289,.463],['D',5.08,.308],['B',4.363,.694],['F',3.423,.601],['S',.979,3.577],
     ['H',-2.436,3.037],['B',-4.456,.817],['D',-5.134,.324],['B',-9.26,.463]],
  6:leftM
};
const right=Object.fromEntries(FORMATION.map(car=>[car.no,eastInventory(car.no,car.length)]));
export function inventory(no){return [left[no],right[no]];}

// At normal viewing distance the horizontal hatches still break the silhouette.
// Their handles, keeper bolts, hinge blocks and dirt seals are only near-field.
function card(g,x,y,Z,w=.19,h=.057){
  const s=Math.sign(Z);
  g.box('stain',x,y,Z+.003*s,w,h,.007,0,.89);
  if(!g.near)return;
  g.box('id',x,y,Z+.007*s,w-.01,h-.009,.004,0,.75);
  // No unverified maintenance wording: small embossed field and rivets only.
  g.box('plate',x,y,Z+.01*s,w*.69,.012,.002);
  for(const i of pm)g.pin('steel',s,x+i*(w*.5-.008),y,Z+.009*s,.004,.003,6);
}
function inspection(g,x,y,Z,w,h,c='case',kind=0,k=1){
  const s=Math.sign(Z);
  g.box('sole',x,y,Z+s*.006,w,h,.024,.008);
  g.box(c,x,y,Z+s*.022,w-.019,h-.018,.027,.009,k);
  if(!g.near)return;
  for(const i of pm){
    const a=x+i*w*.356;
    if(kind===1||kind===2){
      g.rod('edge',[a,y+h*.459,Z+.043*s],[a+w*.082,y+h*.459,Z+.043*s],.012,8);
    }
    if(kind===0||kind===2){
      const dy=h*.123;
      g.wire('pin',[[a,y+dy,Z+s*.03],[a,y+dy,Z+.058*s],[a,y-dy,Z+.058*s],[a,y-dy,Z+.03*s]],.008,6);
      for(const b of pm)g.box('plate',a,y+b*dy,Z+.039*s,.032,.031,.014);
    }
    for(const j of pm)if(kind===2||j===-1){
      const X=x+i*(w*.5-.043), Y=y+j*(h*.5-.047);
      g.pin('edge',s,X,Y,Z+.036*s,.026,.006,8);
      g.pin('pin',s,X,Y,Z+.042*s,.014,.011,6);
    }
  }
}
function vents(g,x,y,Z,w,h,n){
  const s=Math.sign(Z),slt=h/n;
  g.box('vent',x,y,Z+.011*s,w,h,.027,.005);
  for(let i=0;i<n;i++){
    const yr=y-h*.5+(i+.48)*slt;
    if(g.near){
      const pts=[
        [x-w*.49,yr+slt*.29,Z+.025*s],[x+w*.49,yr+slt*.29,Z+.025*s],
        [x+w*.49,yr-slt*.18,Z+.064*s],[x-w*.49,yr-slt*.18,Z+.064*s]
      ];
      g.face('alum',pts,[0,1,s],.9);
      g.face('plate',[pts[3],pts[2],[x+w*.49,yr-slt*.256,Z+.064*s],[x-w*.49,yr-slt*.256,Z+.064*s]],[0,0,s]);
      g.face('iron',[pts[3],pts[2],pts[1],pts[0]],[0,-1,-s],.65);
    }else g.box('plate',x,yr,Z+.035*s,w-.011,slt*.53,.032);
  }
  for(const i of pm){
    g.box('edge',x+i*(w*.5+.009),y,Z+s*.035,.023,h+.027,.075,.004);
    g.box('flange',x,y+i*(h*.5+.006),Z+s*.036,w,.014,.068);
    if(g.near)for(const k of pm)g.pin('pin',s,x+i*(w*.5+.009),y+k*(h*.5-.039),Z+.072*s,.007,.008);
  }
}
// Short air cylinder with domed ends, retaining bands and fitted drain.
function receiver(g,x,y,z,w,r,lateral=false){
  const a=lateral?[0,0,1]:[1,0,0],v=[x,y,z],d=w/2;
  g.turn('case',v,a,[[-d,0],[-d,r*.42],[-d+.017,r*.8],[-d+.065,r],
    [d-.065,r],[d-.017,r*.8],[d,r*.42],[d,0]],g.near?22:g.mid?12:8);
  if(!g.mid)return;
  for(const i of pm){
    const p=i*w*.328;
    g.turn('belt',v,a,[[p-.021,r-.003],[p-.02,r+.009],[p+.02,r+.009],[p+.02,r-.003]],g.near?16:10);
    g.box('sole',x+(lateral?0:p),(y+.985)/2,z+(lateral?p:0),lateral?.072:.043,.985-y,lateral?.043:.072);
    if(g.near){
      const u=x+(lateral?0:i*d),b=z+(lateral?i*d:0);
      g.rod('iron',[u,y,b],[u+(lateral?0:i*.025),y,b+(lateral?i*.025:0)],.041,8);
    }
  }
  if(g.near){
    g.rod('edge',[x,y-r+.017,z],[x,y-r-.049,z],.03,7);
    g.box('stain',x,y-r-.059,z,.052,.026,.024,.005);
  }
}
function compressor(g,x,z,w){
  // Open service cluster observed on the second, production-side scan; the
  // internal type, make, valve topology and back side aren't confirmed.
  const low=.351;
  g.box('sole',x,.894,z,w,.088,.77,.015);
  for(const i of pm)g.box('edge',x+i*w*.332,.632,z-.163,.092,.571,.082,.007);
  g.box('iron',x+.204,low,z-.013,w*.587,.054,.606,.006);
  g.rod('iron',[x+.093,.586,z-.3],[x+.093,.586,z+.185],.213,g.mid?14:8);
  g.box('plate',x+.347,.497,z+.188,.346,.278,.338,.041);
  g.rod('belt',[x-.368,.622,z],[x-.368,.393,z],.113,10,.08);
  g.box('sole',x-.596,.613,z,.16,.452,.43,.032);
  if(g.mid){
    g.pin('edge',1,x+.093,.586,z+.185,.17,.033,12);
    g.pin('plate',1,x+.093,.586,z+.218,.113,.047,10);
    g.pin('sole',1,x+.361,.475,z+.357,.099,.016,9);
    g.pin('iron',1,x+.361,.475,z+.373,.077,.019,10);
    g.rod('pin',[x-.361,.671,z+.067],[x-.361,.424,z+.067],.084,11,.061);
    g.rod('belt',[x-.36,.466,z+.005],[x-.046,.478,z+.01],.033,6);
    for(const q of [-.28,-.206,-.132,-.058,.016,.09])
      g.rod('belt',[x+.093,.586,z+q],[x+.093,.586,z+q+.018],.231,10);
  }
  if(!g.near)return;
  for(let i=0;i<8;i++){
    const a=i*.785398;
    g.pin('pin',1,x+.361+Math.sin(a)*.083,.475+Math.cos(a)*.083,z+.37,.013,.021);
    g.box('flange',x+.408,.603+i*.016,z+.202,.244,.009,.313);
  }
  for(let i=0;i<4;i++){
    g.cable(i===0?'copper':'rub',[[x-.58+i*.027,.913,z+.34],[x-.53+i*.04,.75,z+.341],
      [x-.418+i*.039,.596,z+.29],[x-.343+i*.043,.562,z+.101]],.0095,6);
  }
  g.wire('pin',[[x-.477,.582,z+.169],[x-.477,.34,z+.169],[x-.262,.34,z+.169],[x-.262,.58,z+.169]],.01);
  g.cable('iron',[[x+.53,.556,z+.185],[x+.63,.58,z+.206],[x+.683,.785,z+.197],[x+.698,.97,z+.067]],.022);
}
// Side +Z of three A4 motor cars. Do not mirror this assembly to the opposite side.
// We model visible screen patterns and suspension, not unverified circuit names.
function screenedUnit(g,type,x,w){
  const panes=screenLayout(type,x,w);
  if(type==='L'){
    for(const a of panes){
      const bw=w*.302,h=.423;
      g.box('case',a.x,.504,.752,bw,h,.680,.019);
      g.box('flange',a.x,.711,.755,bw+.009,.019,.690,.005);
      if(g.mid){
        g.box('edge',a.x,.657,1.099,.061,.055,.022,.006);
        g.box('plate',a.x,.336,1.098,a.w,.035,.016,.003);
      }
      if(g.near)for(const side of pm)for(const y of [.344,.642]){
        g.pin('sole',1,a.x+side*bw*.427,y,1.092,.012,.014,9);
        g.pin('plate',1,a.x+side*bw*.427,y,1.106,.006,.005,6);
      }
      for(const s of pm){
        // Two independent visible suspension straps per enclosure; true gaps between cases.
        g.box('iron',a.x+s*bw*.347,.83,.845,.038,.30,.053,.007);
        g.box('sole',a.x+s*bw*.348,.969,.768,.077,.044,.318,.005);
        if(g.near)g.rod('pin',[a.x+s*bw*.346,.683,.846],[a.x+s*bw*.346,.71,.846],.025,7);
      }
      if(g.mid)drawScreenRim(g,a);
      else g.box('edge',a.x,a.y,a.z-.012,a.w,a.h,.021);
    }
  }else if(type==='H2'){
    // Two full-height intake apertures and three narrow ones beneath a solid central door.
    g.box('case',x,.601,.710,w,.697,.728,.022);
    g.box('plate',x,.929,.718,w+.034,.045,.752,.008);
    g.box('case',x,.696,1.075,w*.298,.281,.049,.011,.96);
    g.box('edge',x,.528,1.078,w*.289,.014,.053);
    if(g.near)card(g,x,.790,1.10,w*.137,.035);
    if(g.mid)for(const i of pm)g.box('edge',x+i*w*.046,.382,1.118,.017,.187,.019,.003);
    for(const s of pm){
      g.box('iron',x+s*w*.355,.931,.753,.083,.145,.11,.007);
      if(g.mid)g.box('edge',x+s*w*.474,.596,1.081,.031,.625,.028,.005);
      if(g.near)g.pin('pin',1,x+s*w*.153,.661,1.102,.009,.006,8);
    }
    for(const a of panes)if(g.mid)drawScreenRim(g,a);else g.box('sole',a.x,a.y,a.z-.013,a.w,a.h,.019);
  }else{
    // A smaller rectangular inlet, a slim grille, and a round-ended service cover.
    g.box('sole',x,.594,.694,w,.656,.624,.025);
    g.box('belt',x-w*.288,.556,.724,w*.376,.387,.594,.014);
    if(g.mid)g.box('case',x-w*.279,.529,1.01,w*.300,.303,.050,.011);
    g.box('belt',x-w*.008,.608,.75,w*.260,.566,.609,.016);
    const cx=x+w*.297;
    g.plate('iron',[[cx-w*.155,.404],[cx+w*.098,.404],[cx+w*.155,.451],[cx+w*.155,.771],
      [cx+w*.100,.833],[cx-w*.113,.833],[cx-w*.156,.778]],.836,.382);
    for(const s of pm)g.box('iron',x+s*w*.386,.933,.743,.068,.138,.159,.006);
    if(g.mid){
      for(const [yy,ww] of [[.597,.201],[.431,.168]])g.box('plate',cx,yy,1.038,w*ww,.092,.024,.008,.78);
      g.pin('edge',1,cx+w*.035,.343,1.03,.039,.028,10);
      g.pin('pin',1,cx+w*.035,.343,1.058,.017,.014,7);
      for(const a of panes)drawScreenRim(g,a);
    }else for(const a of panes)g.box('edge',a.x,a.y,a.z-.012,a.w,a.h,.018);
  }
}
function apparatus(g,[type,x,w],s,n){
  const XZ=x*s,v=.014*Math.sin(XZ*3+n),B=type==='B',P=type==='P';
  const trace=s>0&&(B||type==='D'||type==='W2');
  const h=trace?(type==='D'?.61:.644)+v*.6:B?.47+v*1.42:type==='D'?.405:type==='L'?.345:.548;
  const top=type==='L'?.781:.91+v*.58,y=top-h/2;
  const depth=type==='D'?.344:type==='V'?.972:B?.61:.811;
  const front=type==='F'||type==='L'?1.07:1.133+v*2,Z=s*front,z=s*(front-depth/2);
  if(s>0&&['L','F','H2'].includes(type))return screenedUnit(g,type,x,w);
  if(type==='T')return receiver(g,x,.713,-.66,w,.195);
  if(type==='T2')return receiver(g,x,.680,.676,.817,Math.min(.242,w*.42),true);
  if(type==='P2')return compressor(g,x,.682,w);
  if(type==='W'&&s>0){
    g.plate('case',[[x-w*.40,.918],[x+w*.40,.918],[x+w*.468,.372],[x+w*.484,.314],
      [x-w*.484,.314],[x-w*.472,.371]],.721,.77);
    g.box('plate',x,.315,.720,w,.052,.802,.010);
    g.box('edge',x,.434,1.107,w*.753,.015,.017,.003);
    g.box('edge',x,.918,.717,w*.838,.038,.817,.008);
    for(const k of pm){
      const u=x+k*w*.35;
      g.box('sole',u,.957,.736,.064,.09,.389,.006);
      if(g.near)g.pin('pin',1,u,.478,1.107,.011,.016,7);
    }
    return;
  }
  if(type==='W'){
    g.plate('plate',[[x-w/2,.937],[x+w/2,.937],[x+w*.395,.405],
      [x+w*.339,.381],[x-w*.39,.381],[x-w*.431,.397]],z,depth);
    if(g.mid)inspection(g,x,.612,Z,w*.716,.364,'case',1);
    if(g.near)g.box('iron',x,.368,z,w*.59,.038,.403,.01);
    return;
  }
  const topGrade=type==='S'||type==='H'||type==='V';
  const c=topGrade?'plate':type==='F'?'sole':type==='H2'?'edge':'case';
  if(!g.mid){
    g.box(c,x,y,z,w,h,depth,0,1+v*3);
    if(type==='H')for(const i of pm)g.box('sole',x+i*w*.327,y,Z,w*.162,h*.85,.03);
    return;
  }
  g.box('sole',x,(top+.997)/2,z,w-.026,.997-top,.16,.004);
  g.box(c,x,y,z,w,h,depth,.016,1+v*4);
  if(g.near){
    // Bolt-on cradle, bottom transverse angles, conduits into the inner spine.
    for(const i of pm){
      const u=x+i*(w*.5-.046);
      g.box('sole',u,.912,z,.049,.158,depth-.049,.006);
      g.box('plate',u,y-h*.5-.009,z,.045,.025,depth-.01,.005);
      g.rod('iron',[u,y-h*.5-.022,z+s*depth*.36],[u,y-h*.5-.036,z+s*depth*.36],.016,6);
    }
    if(w>.56)g.cable('rub',[[x,y+.04,z-s*(depth*.5-.013)],[x+.013,y+.063,s*.198],
      [x-.04,y+.115,s*.133],[x-.015,.95,s*.109]],.021,6);
  }
  if(type==='H'){
    for(const i of pm){
      const ax=x+i*w*.3265;
      vents(g,ax,y,Z,w*.148,h*.832,8);
      g.box('edge',ax+i*w*.111,y,Z+.026*s,.04,h-.034,.057,.003);
    }
    const cut=w*.398;
    g.plate('edge',[[x-cut*.5,y-h*.47],[x+cut*.5,y-h*.47],[x+cut*.5,y+h*.252],[x+cut*.43,y+h*.46],
      [x-cut*.43,y+h*.46],[x-cut*.5,y+h*.252]],Z+.017*s,.038);
    card(g,x,y+.023,Z+.037*s,.219,.06);
    if(n===3)for(const j of pm)g.box('sole',x,y+j*.096,Z+.038*s,cut-.024,.009,.01);
    for(const j of pm)if(g.near){
      const a=x+j*(w*.25);
      g.box('plate',a,y,Z+.03*s,.11,h-.027,.055,.006);
      for(const q of pm)g.pin('pin',s,a,y+q*h*.364,Z+.052*s,.019,.014);
    }
  }else if(type==='H2'){
    for(const i of pm){vents(g,x+i*w*.311,y+.012,Z,w*.211,h*.526,7);}
    g.box('case',x,y+.102,Z+.039*s,w*.29,h*.543,.091,.008);
    for(const j of pm)vents(g,x+j*w*.076,y-.155,Z,w*.109,.15,5);
  }else if(type==='V'){
    g.box('case',x,y+.039,Z+.009*s,w-.029,h-.109,.035,.01);
    g.box('belt',x,y-.227,Z+.012*s,w-.013,.082,.036,.006);
    if(g.near)for(const i of pm){
      g.pin('pin',s,x+i*w*.414,y-.183,Z+.029*s,.007,.013);
      g.pin('pin',s,x+i*w*.22,y-.183,Z+.029*s,.007,.013);
    }
  }else if(type==='S'){
    for(let i=0;i<3;i++){
      for(const j of pm)inspection(g,x+w*(i+.5)/6,y+j*h*.244,Z,w*.164,h*.462,'case',1);
      const dx=x-w*(i+.5)/6;
      inspection(g,dx,y,Z,w*.164,h*.941,'case',i===1?0:1,1+v*2);
      card(g,dx,y,Z+.037*s,i===1?.216:.137);
    }
  }else if(type==='W2'){
    inspection(g,x,y,Z,w*.911,h*.867,'case',1);
    for(const j of pm)g.box('edge',x+j*w*.42,y,Z+.05*s,.043,h,.032);
    g.pin('iron',s,x,y+.022,Z+.04*s,.129,.019,12);
    g.pin('plate',s,x,y+.022,Z+.059*s,.089,.046,11);
    if(g.near)for(let i=0;i<6;i++)g.pin('pin',s,x+Math.cos(i*1.047)*.108,y+.022+Math.sin(i*1.047)*.108,Z+.057*s,.013,.017);
  }else if(type==='L'){
    for(let i=-1;i<=1;i++){
      const u=x+w*i/3; inspection(g,u,y,Z,w*.316,h-.017,'plate',1);
      vents(g,u,y-.023,Z+.033*s,w*.247,h*.426,4);
    }
  }else if(type==='F'||P){
    if(P){
      const dx=x-w*.187;
      inspection(g,dx,y,Z,w*.606,h-.016,'case',2);
      card(g,dx,y,Z+.036*s);
    }
    for(const j of pm) {
      const a=x+(P?.31:.22)*w*j;
      if(!P||j===1)vents(g,a,y,Z,Math.min(.21,w*.273),h*.756,11);
    }
  }else{
    inspection(g,x,y,Z,w*.913,h*.919,B?'case':'plate',n%3,1+v*4);
    if(B||g.near)card(g,x,y+.024,Z+s*.036,Math.min(.235,w*.402),.061);
    if(g.near&&w>.93)g.box('edge',x,y-.153,Z+.039*s,w-.133,.011,.01);
  }
}

// The same car number and hardware are visible on the MoHa 383-4 photo
// published 2014-01-24 and the A4 left side record of 2025. The long plain
// left+right panels and recessed narrower central hatch belong to ONE unit;
// the three observations remain in inventory as silhouette measurements.
function mainDriveCabinet(g){
  const z=-.772,y=.622,w=3.455,front=-1.153,cut=.786;
  g.box('sole',0,.899,z,w-.046,.128,.716,.013);
  g.box('plate',0,y,z,w,.508,.721,.023,.94);
  g.box('sole',0,.378,z,w-.076,.059,.739,.010);
  for(const h of pm){
    const x=h*1.033;
    g.box('case',x,.639,front,1.228,.420,.057,.014,.99);
    g.box('oxide',x,.414,front-.009,1.231,.032,.046,.005,.85);
    if(g.mid){
      g.box('iron',h*.404,.644,front+.006,.048,.465,.087,.005);
      g.box('iron',h*1.685,.645,z,.057,.499,.745,.007);
      g.box('iron',h*1.303,.927,z,.124,.111,.52,.011);
      if(g.near)for(const d of pm)g.pin('oxide',-1,x+.504*d,.459,-1.185,.009,.008);
    }
  }
  g.box('belt',0,.639,-1.125,cut,.444,.057,.011,.88);
  g.box('case',0,.641,-1.153,cut-.045,.409,.042,.012,.88);
  if(g.mid){
    for(const h of pm){
      g.box('oxide',h*.325,.619,-1.179,.027,.185,.018,.004);
      if(g.near){
        g.box('plate',h*.322,.629,-1.193,.017,.143,.018,.003);
        for(const j of pm)g.pin('iron',-1,h*.335,.62+j*.101,-1.178,.008,.008);
      }
    }
  }
  // The historical photograph does not resolve the words. Depict three
  // rows of worn maintenance paint without inventing a current nameplate.
  if(g.near){
    for(const [i,width] of [[0,.188],[1,.165],[2,.210]]){
      for(let j=0;j<5;j++)g.box('id',(j-2)*width/5,.685-i*.031,-1.177,width/6.8,.011,.004,0,.72);
    }
    for(const h of pm){
      g.box('sole',h*1.55,.375,z,.112,.055,.684,.006);
      g.cable('rub',[[h*1.565,.593,-.425],[h*1.648,.591,-.338],[h*1.665,.746,-.24],[h*1.66,.91,-.148]],.024,7);
    }
  }
}

function chassis(g,car){
  const x0=-car.length/2+(car.no===6?1.325:.277), x1=car.length/2-(car.no===1?1.650:.277);
  const len=x1-x0,mid=(x1+x0)/2;
  // Deep edge beams, with a shallower central run above the steerable trucks.
  // Both cabs draw in below the waist, so the chassis edge does too.
  const runs=car.no===6?[[-8.05,x1,1.202],[x0,-8.05,1.150]]:car.no===1?[[x0,7.6,1.202],[7.6,x1,1.170]]:[[x0,x1,1.202]];
  for(const [a,b,w] of runs)g.box('sole',(a+b)/2,1.001,0,b-a,.047,2*w+.042,.008);
  for(const s of pm){
    for(const [a,b,w] of runs){
    g.box('iron',(a+b)/2,.956,s*w,b-a,.072,.044,.004);
    g.box('plate',(a+b)/2,.919,s*w,b-a,.021,.128,.003);
    }
    if(!g.mid)continue;
    g.box('sole',mid,.958,.305*s,len,.051,.095);
    g.rod('iron',[-5.515,.836,.058*s],[5.571,.836,.058*s],.025,7);
    g.rod('belt',[-5.515,.737,.054*s],[5.571,.737,.054*s],.017,6);
    if(g.near){
      for(let i=-7;i<=7;i++){
        const a=i*.726;
        g.box('edge',a,.967,s*.674,.053,.047,1.07);
        g.box('sole',a,.851,s*.101,.038,.209,.022);
        g.box('edge',a,.709,s*.056,.04,.029,.147);
      }
      // Do not add identical body-to-body loops at all eight axleboxes.
      // Photo-observed lead sides are modelled with moving end eyes in leads.js.
    }
  }
  if(g.mid){
    for(const b of car.bogies)g.box('iron',b,.963,0,.367,.079,2.15,.009);
    for(const a of [-5.453,5.453]){
      g.box('sole',a,.913,0,.094,.132,2.026,.006);
      g.rod('belt',[a,.822,-.972],[a,.822,.972],.033,7);
    }
  }
}
export function mountUnder({car,body}){
  const tray=l=>stock('chassis-'+(car.no===1?'Tc':car.no===6?'Mc':'M'),l,g=>chassis(g,car));
  const rack=(i,l)=>stock('floor-'+i+'-'+(i===0&&car.no===4?2:car.no),l,g=>{
    const combined=car.powered&&i===0;
    inventory(car.no)[i].forEach((entry,j)=>{
      if(combined&&(entry[0]==='V'||(entry[0]==='B'&&entry[1]===0)))return;
      apparatus(g,entry,pm[i],j);
    });
    if(combined)mainDriveCabinet(g);
  });
  const beam=put(body,label(car,'solebar'),tray(1));
  const sides=pm.map((s,i)=>put(body,label(car,'underframe','C',s>0?'R':'L'),rack(i,1)));
  const screens=car.powered?addScreens(body,label(car,'mesh-guards','C','R'),right[car.no]):null;
  const last=[1,1];let detail=1;
  return {beam,sides,screens,update(lod,other=lod){
    if(screens)screens.visible=other<2;
    if(detail!==lod){beam.geometry=tray(lod);detail=lod;}
    for(let i=0;i<2;i++){
      const l=i===0?lod:other;
      if(l!==last[i]){sides[i].geometry=rack(i,l);last[i]=l;}
    }
  }};
}
