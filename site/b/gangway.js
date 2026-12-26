/** B • flexible inter-car assemblies and covered/exposed end couplers.
 * Half-gap 250 mm at each intermediate end. Faces at x=0 and -.5 are
 * attached to adjoining body matrices; their intervening vertices stretch
 * smoothly. Not a kinematic model of gangway/coupling tolerances. */
import * as T from 'three';
import {label,stock,put,pm,clamp} from './shop.js';
import {JUMPERS,sleeved} from './car-end.js';
import {gateCoupler} from './gate-coupler.js';
import {headShift,station} from '../a/stations.js';
const GAP=.5;

function endCoupler(g,no){
  if(no===6)return gateCoupler(g);
  const s=1;
  // Drawbar and two-pin suspension behind the skirt.
  const tip=10.452;
  const x=u=>tip-s*u;
  g.box('sole',x(.917),.842,0,.724,.219,.412,.023);
  g.box('iron',x(.573),.875,0,.72,.147,.209,.016);
  g.rod('plate',[x(.834),.732,0],[x(.834),.992,0],.115,14);
  g.box('oiled',x(.243),.862,0,.259,.258,.32,.034);
  g.box('stain',x(.151),.889,0,.168,.249,.294,.015);
  for(const d of pm){
    const z=.135*d;
    g.box('iron',x(.129),.873,z,.218,.208,.052,.009);
    g.box('plate',x(.096),.873,z,.056,.181,.046,.006);
  }
  // Unequal mechanical jaws: recessed right socket and left projecting cone.
  g.box('vent',x(.062),.865,s*.052,.018,.134,.119);
  g.rod('flange',[x(.076),.864,-s*.061],[x(.011),.864,-s*.061],.078,4,.038);
  g.rod('vent',[x(.012),.865,-s*.061],[x(.007),.865,-s*.061],.022,10);
  g.box('plate',x(.128),.976,0,.193,.036,.337,.006);
  g.box('iron',x(.094),1.009,0,.127,.063,.089,.004);
  g.rod('sole',[x(.024),1.009,0],[x(.012),1.009,0],.023,9);
}

/** Under the coupler of every joint. x=0 is the Nagoya end wall of car no, x=-.5 the Nagano end wall of the next car, +z the right-hand
 * side. A flat bar lies across the track under the end of the next car: its long face is as dark as the ends of the boxes, only its
 * narrow end catches the sun, and its edges run towards the horizon point of the cross direction in photos 33, 35, 36, 37 and 38. A
 * square box hangs beside it and hoses go down from the bar in a flat bow. Depth from joint 4-5, which photos 35 and 37 show from
 * two sides (end of the bar |z| .55, box .42, thick hoses .36 at the top and .22 at the lowest point; about 5 cm). With these depths
 * the bar and the box of all five joints fall within 3 cm of each other, so all of them take the same figures.
 * Assumed: that the bar is alike on the left, its two straps, the arm of the box, and every hose beyond the part that shows. */
// Hoses of every joint: outer thick, inner thick, thin, and (not seen at joint 1-2) a thicker one farther in. [along the train, height, |z|],
// traced on photos 36, 38, 35, 37 and 33 from the bar to where they pass behind the tank or the next box; the last three to five points
// of each, up to the underframe, are assumed, and the depth of the fourth hose too.
const BOW={
 1:[[[-.656,.560,.480],[-.664,.470,.428],[-.683,.374,.374],[-.725,.264,.323],[-.727,.162,.263],[-.622,.114,.234],[-.496,.127,.228],[-.377,.169,.239],[-.264,.241,.267],[-.179,.329,.304],[-.104,.502,.370],[-.043,.698,.427],[.000,.905,.470]],
   [[-.632,.560,.470],[-.630,.470,.424],[-.638,.380,.382],[-.652,.289,.341],[-.628,.194,.291],[-.515,.159,.257],[-.399,.184,.251],[-.293,.238,.271],[-.197,.320,.307],[-.118,.404,.347],[-.054,.554,.390],[-.002,.725,.427],[.035,.905,.455]],
   [[-.558,.476,.401],[-.557,.426,.380],[-.544,.379,.360],[-.517,.338,.341],[-.477,.305,.327],[-.357,.295,.288],[-.247,.350,.280],[-.200,.475,.292],[-.075,.640,.330],[-.030,.905,.360]]],
 2:[[[-.723,.591,.500],[-.782,.494,.439],[-.832,.381,.377],[-.849,.266,.325],[-.830,.163,.263],[-.720,.125,.233],[-.595,.148,.232],[-.476,.192,.248],[-.353,.251,.271],[-.244,.315,.297],[-.142,.492,.366],[-.059,.693,.425],[.000,.905,.470]],
   [[-.699,.592,.506],[-.754,.503,.450],[-.801,.399,.392],[-.814,.294,.343],[-.771,.201,.296],[-.662,.166,.269],[-.550,.190,.257],[-.440,.232,.269],[-.325,.284,.290],[-.223,.339,.315],[-.115,.509,.371],[-.027,.701,.419],[.035,.905,.455]],
   [[-.638,.557,.430],[-.629,.455,.392],[-.620,.355,.349],[-.605,.255,.307],[-.528,.186,.300],[-.408,.176,.288],[-.298,.231,.280],[-.222,.356,.292],[-.075,.640,.330],[-.030,.905,.360]],
   [[-.718,.425,.200],[-.641,.362,.200],[-.566,.297,.200],[-.490,.232,.200],[-.343,.214,.194],[-.216,.252,.196],[-.118,.420,.225],[-.055,.640,.270],[-.010,.905,.310]]],
 3:[[[-.753,.606,.500],[-.793,.489,.435],[-.821,.360,.368],[-.845,.237,.309],[-.834,.134,.248],[-.705,.097,.233],[-.569,.121,.227],[-.439,.168,.238],[-.309,.238,.265],[-.209,.326,.303],[-.121,.500,.370],[-.050,.697,.427],[.000,.905,.470]],
   [[-.682,.596,.506],[-.729,.497,.446],[-.776,.386,.386],[-.779,.277,.335],[-.716,.189,.288],[-.595,.159,.265],[-.475,.178,.256],[-.362,.226,.266],[-.252,.296,.296],[-.163,.375,.333],[-.080,.534,.382],[-.013,.714,.423],[.035,.905,.455]],
   [[-.627,.542,.427],[-.626,.450,.390],[-.610,.360,.352],[-.558,.285,.319],[-.473,.239,.300],[-.353,.229,.288],[-.243,.284,.280],[-.199,.409,.292],[-.075,.640,.330],[-.030,.905,.360]],
   [[-.835,.456,.200],[-.776,.393,.200],[-.717,.330,.200],[-.657,.267,.200],[-.460,.249,.194],[-.289,.287,.196],[-.158,.420,.225],[-.055,.640,.270],[-.010,.905,.310]]],
 4:[[[-.734,.571,.487],[-.801,.458,.419],[-.851,.324,.351],[-.856,.196,.286],[-.770,.122,.238],[-.614,.122,.229],[-.472,.159,.236],[-.338,.218,.258],[-.208,.301,.293],[-.098,.391,.335],[-.057,.545,.389],[-.024,.720,.435],[.000,.905,.470]],
   [[-.688,.573,.494],[-.752,.469,.430],[-.808,.347,.368],[-.808,.228,.311],[-.722,.156,.261],[-.580,.159,.243],[-.448,.195,.255],[-.325,.252,.277],[-.201,.326,.310],[-.093,.403,.347],[-.039,.554,.390],[.004,.724,.427],[.035,.905,.455]],
   [[-.659,.548,.429],[-.642,.450,.390],[-.614,.357,.350],[-.548,.281,.318],[-.458,.228,.300],[-.338,.218,.288],[-.228,.273,.280],[-.192,.398,.292],[-.075,.640,.330],[-.030,.905,.360]],
   [[-.703,.337,.200],[-.622,.297,.200],[-.539,.262,.200],[-.453,.236,.200],[-.317,.218,.194],[-.199,.256,.196],[-.109,.420,.225],[-.055,.640,.270],[-.010,.905,.310]]],
 5:[[[-.738,.565,.483],[-.806,.453,.416],[-.862,.320,.350],[-.886,.193,.283],[-.822,.101,.238],[-.669,.080,.233],[-.524,.099,.226],[-.384,.145,.232],[-.247,.218,.258],[-.140,.311,.295],[-.081,.489,.365],[-.034,.691,.424],[.000,.905,.470]],
   [[-.698,.566,.490],[-.757,.453,.422],[-.809,.322,.357],[-.829,.197,.291],[-.765,.117,.243],[-.614,.103,.238],[-.473,.129,.234],[-.339,.181,.249],[-.210,.259,.281],[-.105,.350,.321],[-.046,.516,.375],[.001,.705,.420],[.035,.905,.455]],
   [[-.598,.509,.414],[-.604,.436,.384],[-.606,.363,.352],[-.592,.292,.322],[-.546,.233,.300],[-.426,.223,.288],[-.316,.278,.280],[-.229,.403,.292],[-.075,.640,.330],[-.030,.905,.360]],
   [[-.808,.423,.200],[-.765,.378,.200],[-.724,.331,.200],[-.684,.283,.200],[-.479,.265,.194],[-.301,.303,.196],[-.164,.420,.225],[-.055,.640,.270],[-.010,.905,.310]]]
};
function crossBar(g,no){
  const n=g.near?9:5;
  g.soil=.60;
  // Bar and its straps up to the underframe of the next car, box with a bolt in each corner on an arm from the coupler.
  g.box('painted',-.668,.628,0,.080,.084,1.092,.005);
  if(g.mid)for(const s of pm){g.box('painted',-.668,.790,s*.230,.060,.250,.012,.002);for(const d of pm)if(g.near)g.pin('edge',s,-.668+d*.020,.640,s*.546,.008,.007,6);}
  g.box('painted',-.288,.578,.386,.212,.240,.066,.005);
  if(g.near)for(const i of pm)for(const j of pm)g.pin('edge',1,-.288+i*.086,.578+j*.098,.419,.0095,.007,6);
  if(g.mid){g.box('painted',-.262,.752,.386,.046,.120,.022,.002);g.box('painted',-.262,.800,.262,.046,.024,.260,.002);}
  if(no===1&&g.near)g.pin('castDark',1,-.288,.590,.419,.020,.022,8);
  g.soil=.50;
  // The two thick hoses leave the bar in sleeves; on cars 2 and 4 they rise in sleeves again, on the trailers they pass behind the
  // round fitting and the tank. The thin one starts under the bar.
  const [o,i,c,d]=BOW[no].map((l,k)=>[[[-.680,.625,.505],[-.650,.625,.495],[-.650,.600,.440],[-.690,.600,.215]][k],...l]),f=no===1?.44:no===5?.40:.30;
  for(const l of [o,i])sleeved(g,'rustGrey',l,.0145,.0215,no%2?[[0,f]]:[[0,f],[.64,.90]],n,g.near?52:22);
  g.cable('rustGrey',c,.0140,n,g.near?40:16);if(d)g.cable('rustGrey',d,.0215,n,g.near?36:14);
}
function joint(g,wide,half,bus=false,no=0){
  const h=wide?.46:.435,len=half?.25:GAP;
  // Grey outer skin as seen through the gap between the fairings (Moha383-7, Saha383-7, Moha383-107): nearly plain, with
  // shallow waves, up to about 3.3 m under a paler capping. Aperture matches A’s endwall.
  const steps=half?(g.mid?10:4):(g.mid?20:8);
  const fold=(j)=>g.mid?(j%2?.008:.002):.005;
  const sections=[];
  for(let j=0;j<=steps;j++){
    const f=fold(j),x=-j*len/steps,b=h+.078+f,lo=1.012-f,hi=3.274+f,q=.050;
    sections.push([[-b,lo+q],[-b,hi-q],[-b+q,hi],[b-q,hi],[b,hi-q],[b,lo+q],[b-q,lo],[-b+q,lo]]
      .map(([z,y])=>[x,y,z]));
  }
  g.plain=true;
  for(let j=1;j<=steps;j++){
    const a=sections[j-1],b=sections[j];
    for(let k=0;k<8;k++){
      const q=(k+1)%8,d=[0,a[k][1]+a[q][1]-4.28,a[k][2]+a[q][2]];
      g.face('skirt',[a[k],a[q],b[q],b[k]],d,j%2?.93:1);
    }
  }
  g.plain=false;
  // Inner liner, floor bridge and transverse metal strips; no tread dip.
  g.box('deck',-len*.5,1.076,0,len,.088,h*2+.032,.003);
  g.box('inner',-len*.5,3.119,0,len,.049,h*2+.036,.003);
  for(const s of pm){
    g.box('inner',-len*.5,2.108,(h+.022)*s,len,1.99,.054,.003,.96);
    g.box('flange',-len*.5,1.161,(h-.01)*s,len,.109,.028,.005);
    if(g.mid){
      for(let i=1;i<steps/2;i++){
        const x=-i*len*2/steps;
        g.box('plate',x,2.107,s*(h-.004),.012,1.867,.011,.003);
        if(g.near&&s===1)g.box('steel',x,1.121,0,.014,.004,h*1.8);
      }
    }
  }
  g.box('silver',-.245,1.121,0,half?.009:.046,.006,2*h-.05,.002);
  g.box('belt',-.244,3.088,0,half?.01:.023,.022,2*h-.016,.002);
  const ends=half?[1]:pm;
  for(const s of pm){
    g.box('flange',-.243,2.116,(h-.018)*s,half?.014:.036,1.922,.045,.006);
    for(const d of ends){
      const x0=d>0?0:-GAP;
      const x=q=>x0-d*q;
      g.box('steel',x(.013),2.111,(h+.042)*s,.036,2.096,.094,.003);
      if(s===1)g.box('sole',x(.083),.887,0,.181,.171,.256,.018);
      if(s===1)g.rod('oiled',[x(.078),.901,0],[x(.248),.901,0],.085,8);
      if(g.mid){
        g.box('iron',x(.022),2.126,s*(h+.098),.034,2.128,.041,.006);
        if(g.near){
          for(let j=0;j<5;j++)g.pin('flange',s,x(.019),1.176+j*.462,s*(h+.104),.014,.024);
        }
      }
    }
    if(!half&&s>0&&g.mid){
      // Right-hand side: the thin jumper cables of the next car (they hang over its shelf, see car-end.js) cross to this one.
      // The course in the middle of the gap is hidden and assumed.
      const n=g.near?8:5;
      for(let i=0;i<4;i++){const [x,y,z]=JUMPERS(i);g.cable('sole',[[-GAP+x,y,z],[-.385,y-.045,z-.055],[-.250,y-.066,z-.080],[-.110,y-.040,z-.062],[.040,y+.030,z-.020],[.085,.905,z-.004]],.0082,n,g.near?18:9);}
    }
  }
  if(!half&&no)crossBar(g,no);
  g.box('stain',-.238,.861,0,half?.024:.123,.227,.303,.019);
  if(g.mid){
    g.box('cover',-len*.5,3.285,0,len-.03,.030,2*h+.215,.006);
    g.box('flange',-.236,1.016,0,half?.026:.081,.089,2*h+.147,.007);
    if(!half){
      // Jumper hose over the roofs from the pantograph car: seen on joints 6-5, 4-3 and 2-1 of A5 (2026), not on 5-4 and 3-2.
      if(bus)g.cable('hoseBrown',[[-.90,3.352,.80],[-.72,3.382,.80],[-.52,3.430,.79],[-.30,3.478,.77],[-.06,3.482,.74],[.16,3.436,.71],[.34,3.392,.70],[.52,3.388,.70]],.036,g.near?12:7,g.near?24:12);
    }
  }
}

// Separate crew steps: the panoramic cab has a short step adjacent to the
// bogie, not the hanging open-frame stirrup visible on the other Mc.
function steps(g,no){
  const x=no===6?-9.172:station(1,8.196); // the 6-car part is moved as a whole below
  for(const s of pm){
    if(no===1)continue; // The step of car 1 sits on the bogie frame (Kuro 383-2 broadside, A5 and A7), see bogie.js.
    else{
      const z=s*1.131;
      for(const u of pm){
        const x0=x+u*.089;
        g.rod('iron',[x0,.435,z],[x0,.866,z],.011,8);
        g.rod('sole',[x0,.451,z],[x0,.458,s*.939],.01,7);
        g.rod('iron',[x0,.452,s*.939],[x0,.858,s*.864],.011,7);
        g.box('edge',x0,.835,s*1.092,.038,.045,.135,.003);
        if(g.near)g.pin('flange',s,x0,.828,z,.011,.035);
      }
      for(const y of [.438,.681]){
        g.box('edge',x,y,s*1.108,.191,.019,.07,.003);
        g.box('iron',x,y,s*.984,.187,.018,.042,.002);
        for(const d of pm)g.box('iron',x+d*.076,y,s*1.063,.012,.014,.163);
      }
    }
  }
}
function deform(mesh,source,m,xEnd){
  // Source in object coordinates, destination in the upper car's body.
  // The cofactor matrix transports normals through the ruled deformation.
  const dst=mesh.geometry.attributes,src=source.attributes, p=src.position.array,n=src.normal.array;
  const d=dst.position.array,r=dst.normal.array;
  const a=m.elements, dx=a[12]+a[0]*(xEnd+GAP),dy=a[13]+a[1]*(xEnd+GAP),dz=a[14]+a[2]*(xEnd+GAP);
  for(let j=0;j<p.length;j+=3){
    const x=p[j],y=p[j+1],z=p[j+2], t=clamp(-x/GAP,0,1),dt=x<0&&x>-GAP?-1/GAP:0;
    const u=(a[0]-1)*x+a[4]*y+a[8]*z+dx,
      v=a[1]*x+(a[5]-1)*y+a[9]*z+dy, w=a[2]*x+a[6]*y+(a[10]-1)*z+dz;
    d[j]=x+t*u; d[j+1]=y+t*v; d[j+2]=z+t*w;
    const A=1+t*(a[0]-1)+dt*u,B=t*a[1]+dt*v,C=t*a[2]+dt*w,
      D=t*a[4],E=1+t*(a[5]-1),F=t*a[6],G=t*a[8],H=t*a[9],I=1+t*(a[10]-1);
    const nx=n[j],ny=n[j+1],nz=n[j+2];
    const i=nx*(E*I-F*H)+ny*(H*C-I*B)+nz*(B*F-C*E),
      k=nx*(F*G-D*I)+ny*(I*A-G*C)+nz*(C*D-A*F),
      l=nx*(D*H-E*G)+ny*(G*B-H*A)+nz*(A*E-B*D);
    const mag=1/(Math.hypot(i,k,l)||1);
    r[j]=i*mag;r[j+1]=k*mag;r[j+2]=l*mag;
  }
  dst.position.needsUpdate=dst.normal.needsUpdate=true;
  mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
}
export function mountLink(ctx){
  const {car,body,cars}=ctx;
  const next=cars?.[car.no],wide=car.no===1;
  const bus=car.no%2===1,full=l=>stock('bellows-'+car.no,l,g=>joint(g,wide,false,bus,car.no));
  const half=(dir,l)=>{const green=(dir>0?car.no===2:car.no===1);return stock(green?'GC-hose':'hose',l,g=>joint(g,green,true));};
  const cab=car.no===1||car.no===6;
  const head=l=>stock('coupler-'+car.no,l,g=>{endCoupler(g,car.no);steps(g,car.no);});
  const nose=cab?put(body,label(car,'cab-coupler',car.no===1?'A':'B'),head(1),car.no===6?headShift(6)-.004:0):null; // coupling face at the published 10.725 m
  const loc=-(car.length-GAP)/2;
  const geometry=new Map();
  function dynamic(l){
    if(!geometry.has(l)){
      const g=full(l).clone();g.name='B/bellows-'+car.no+'-'+l;
      g.attributes.position.setUsage(T.DynamicDrawUsage);
      g.attributes.normal.setUsage(T.DynamicDrawUsage);
      geometry.set(l,g);
    }
    return geometry.get(l);
  }
  const hose=next?put(body,label(car,'flexible-joint','B'),dynamic(1),loc):null;
  const stubs={};
  let lastL=1,lastB=NaN,lastK=NaN,lastR=NaN,lastOther=NaN,lastJ=-1,lastS=-1;
  const mat=new T.Matrix4();
  function update(state,lod,jlod=lod){
    const solo=!!state.solo||!cars?.[car.no-1]||cars.length===1;
    if(nose&&lod!==lastL)nose.geometry=head(lod);
    if(solo&&!Object.keys(stubs).length){
      for(const d of pm){
        if(d>0?car.no===1:car.no===6)continue;
        const stub=put(body,label(car,'single-bellows',d>0?'A':'B'),half(d,jlod),-loc*d);
        if(d>0)stub.rotation.y=Math.PI;
        stubs[d]=stub;
      }
    }
    for(const k in stubs){
      stubs[k].visible=solo;
      if(solo&&lastS!==jlod)stubs[k].geometry=half(+k,jlod);
    }
    lastL=lod; if(solo)lastS=jlod;
    if(hose)hose.visible=!solo;
    if(!hose||solo){lastJ=-1;return;}
    const m=state.motion,b=m?.bank||0,k=m?.k||0,r=m?.cars?.[car.no-1]?.roll||0,other=m?.cars?.[car.no]?.roll||0;
    if(jlod===lastJ&&b===lastB&&k===lastK&&r===lastR&&other===lastOther)return;
    if(jlod!==lastJ)hose.geometry=dynamic(jlod);
    hose.updateWorldMatrix(true,false);next.body.updateWorldMatrix(true,false);
    mat.copy(hose.matrixWorld).invert().multiply(next.body.matrixWorld);
    deform(hose,full(jlod),mat,(next.car.length-GAP)/2);
    lastB=b;lastK=k;lastR=r;lastOther=other;lastJ=jlod;
  }
  return {hose,nose,stubs,update};
}
