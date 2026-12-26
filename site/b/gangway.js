/** B • flexible inter-car assemblies and covered/exposed end couplers.
 * Half-gap 250 mm at each intermediate end. Faces at x=0 and -.5 are
 * attached to adjoining body matrices; their intervening vertices stretch
 * smoothly. Not a kinematic model of gangway/coupling tolerances. */
import * as T from 'three';
import {label,stock,put,pm,clamp} from './shop.js';
import {JUMPERS,RING} from './car-end.js';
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

/** Two groups of cables low on the right of every joint, read off the six photographs of set A5 (2026-02-05). Joint 2-3 shows
 * them best and from two directions (photos 38 and 36: the lines of sight meet within 1 cm at |z| .95); on the others the same
 * bows show below and beside the boxes, shifted along the train by the figures in LOW. Three cables hang from a bar in front of
 * the beam of this car, one thick and two thin ones from the end of the next car; both groups dip under it.
 * Below y .15 they lie in the shadow: that they turn inwards there and rise behind the boxes is assumed. */
const LOW={1:[.13,.30],2:[0,0],3:[.06,.235],4:[.11,.25],5:[.17,.32]};
function lowCables(g,no){
  const [a,b]=LOW[no],n=g.near?9:5,X=v=>v-GAP/2,mix=(p,q,t)=>p+(q-p)*t;
  // Middle line of the three: along the train from the middle of the joint, height, distance from the centre line, direction across.
  const A=[[-.226+a,.640,.945,1,0],[-.226+a,.572,.946,1,0],[-.207+a,.468,.947,1,0],[-.212+a,.396,.948,.99,-.1],[-.236+a,.320,.947,.93,-.36],[-.296+a,.242,.942,.78,-.62],[-.368+a,.190,.930,.55,-.83],[-.460+a,.148,.910,.36,-.93],[-.590+a,.120,.850,.12,-.99],[-.720+a*.7,.122,.740,0,-1],[-.835+a*.4,.150,.590,0,-1],[-.905+a*.1,.190,.470,0,-1],[-.950,.300,.375,.6,-.6],[-.965,.500,.335,1,0],[-.970,.910,.325,1,0]];
  for(const [u0,w0,u1,w1] of [[-.038,.010,-.019,.016],[0,0,0,-.034],[.038,-.010,.019,-.002]])
    g.cable('rustGrey',A.map(([x,y,z,p,q],i)=>{const t=clamp((i-2)/5,0,1),u=mix(u0,u1,t);return [X(x+u*p),y+u*q,z+mix(w0,w1,t)];}),.0205,n,g.near?56:20);
  const B=[[-.602,.650,.940],[-.600,.572,.946],[-.597,.455,.946],[-.622,.340,.946],[-.688,.235,.938],[-.765,.198,.905],[-.880,.190,.810],[-.975,.190,.660],[-1.020,.205,.500],[-1.055,.310,.390],[-1.070,.500,.350],[-1.070,.910,.340]],
    k=i=>b*(i<5?1:i<9?.75-.15*(i-5):0);
  g.cable('rustGrey',B.map(([x,y,z],i)=>[X(x+k(i)),y,z]),.0205,n,g.near?46:16);
  if(g.mid)for(const j of [0,1])g.cable('rustGrey',B.map(([x,y,z],i)=>[X(x+k(i)+(i<9?.062+j*.046:.030+j*.024)-(i===3||i===4?.004+j*.004:0)),y+(i>3&&i<9?.018+j*.016:0),z+.004-j*.006]),.0105,g.near?7:5,g.near?40:14);
  if(!g.mid)return;
  // Bar over the three cables on a bent arm from the clamp of the thick hoses, and two blocks over the others.
  g.box('painted',X(-.226+a),.640,.945,.200,.044,.060,.003);g.box('painted',X(-.232+a),.667,.945,.222,.008,.072,.001);
  g.rod('painted',[X(-.135+a),.632,.950],[X(.350),.650,1.150],.017,6);
  for(const v of [-.600,-.515])g.box('painted',X(v+b),.642,.944,.044,.042,.056,.003);
  g.box('painted',X(-.555+b),.668,.944,.150,.008,.070,.001);
  g.box('painted',X(Math.min(-.300,-.575+b)),.790,.940,.044,.236,.040,.003);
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
      // Right-hand side: the thin jumper cables of the next car (they hang over its shelf, see car-end.js) cross to this one,
      // the air hoses run low from the beam of this car. The course in the middle of the gap is hidden and assumed.
      const n=g.near?8:5;
      for(let i=0;i<4;i++){const [x,y,z]=JUMPERS(i);g.cable('sole',[[-GAP+x,y,z],[-.385,y-.045,z-.055],[-.250,y-.066,z-.080],[-.110,y-.040,z-.062],[.040,y+.030,z-.020],[.085,.905,z-.004]],.0082,n,g.near?18:9);}
      // x=0 is the end wall of the car with the round fitting or hoses, its body lies towards +x. On cars 2 and 4 (no fitting)
      // the hoses run on beside the two thick ones, up behind the square plate (photos 37 and 38). Both ends go up into the floor.
      for(let i=0;i<3;i++)g.cable('rustGrey',[...(bus?[[-RING[0]-.030+i*.030,RING[1]+(i===1?.050:.041),RING[2]-.013]]:[[.590+i*.026,.905,.830],[.572+i*.026,.700,.836],[.470+i*.030,.505+i*.008,.862],[.330+i*.030,.385+i*.010,.905]]),[.225+i*.030,.372+i*.012,.955-i*.010],[.110+i*.034,.468+i*.004,.935-i*.022],[.010+i*.034,.588-i*.006,.900-i*.032],[-.120+i*.014,.636-i*.014,.780-i*.034],[-.290,.640-i*.014,.650-i*.034],[-.430,.680,.565-i*.034],[-.520,.760,.540-i*.034],[-.560,.905,.525-i*.034]],.0165,n,g.near?34:15);
    }
  }
  if(!half&&no)lowCables(g,no);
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
