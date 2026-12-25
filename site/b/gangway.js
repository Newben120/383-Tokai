/** B • flexible inter-car assemblies and covered/exposed end couplers.
 * Half-gap 250 mm at each intermediate end. Faces at x=0 and -.5 are
 * attached to adjoining body matrices; their intervening vertices stretch
 * smoothly. Not a kinematic model of gangway/coupling tolerances. */
import * as T from 'three';
import {label,stock,put,pm,clamp} from './shop.js';
const GAP=.5;

function endCoupler(g,no){
  const cab=no===6,s=cab?-1:1;
  // Drawbar and two-pin suspension behind the skirt.
  const tip=cab?-10.725:10.452;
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
  if(!cab)return;
  // Lower electrical coupling: rolled bright shutter, dark guide casting.
  g.box('iron',x(.276),.556,0,.464,.297,.448,.035);
  g.box('sole',x(.202),.582,0,.29,.233,.386,.013);
  g.box('flange',x(.181),.711,0,.318,.059,.41,.009);
  g.box('stain',x(.281),.717,0,.096,.122,.353,.009);
  g.rod('silver',[x(.113),.553,-.149],[x(.113),.553,.149],.111,g.near?26:14);
  g.box('steel',x(.143),.466,0,.249,.034,.299,.005);
  // Bottom edge of the round shutter has the same face as the jaw.
  for(const d of pm){
    g.plate('plate',[[x(.257),.678],[x(.083),.677],[x(.011),.62],[x(.008),.493],
      [x(.059),.437],[x(.138),.428],[x(.284),.438]],.174*d,.056);
    g.pin('oiled',d,x(.088),.57,.199*d,.035,.023,11);
    if(g.mid){
      g.box('sole',x(.405),.652,.313*d,.167,.229,.104,.016);
      g.cable('rub',[[x(.198),.504,.175*d],[x(.394),.432,.245*d],[x(.698),.454,.261*d],
        [x(.818),.612,.298*d],[x(.999),.68,.349*d]],.026,7);
      g.rod('iron',[x(.489),.626,.187*d],[x(.633),.805,.359*d],.023,8);
      g.rod('edge',[x(.032),.986,.103*d],[x(.021),.986,.103*d],.014,6);
    }
    if(g.near){
      for(const y of [.477,.659])for(const q of [.073,.214])g.pin('flange',d,x(q),y,.197*d,.012,.011);
      for(const y of [.802,.901])g.rod('oiled',[x(.016),y,d*.124],[x(.009),y,d*.124],.011,6);
      g.turn('belt',[x(.113),.553,.148*d],[0,0,d],[[0,.096],[0,.118],[.02,.118],[.02,.096]],14);
      g.cable('iron',[[x(.157),.96,d*.162],[x(.15),.924,d*.261],[x(.184),.838,d*.338],[x(.279),.816,d*.374]],.015,6);
    }
  }
}

function joint(g,wide,half){
  const h=wide?.46:.435,len=half?.25:GAP;
  // Visual double-walled gaiter. Aperture matches A’s endwall. Repeated
  // angular folds are actual shell surfaces, not transparent cards.
  const steps=half?(g.mid?10:4):(g.mid?20:8);
  const fold=(j)=>g.mid?(j%2?.053:.007):(j%2?.035:.005);
  const sections=[];
  for(let j=0;j<=steps;j++){
    const f=fold(j),x=-j*len/steps,b=h+.078+f,lo=1.012-f,hi=3.167+f,q=.069;
    sections.push([[-b,lo+q],[-b,hi-q],[-b+q,hi],[b-q,hi],[b,hi-q],[b,lo+q],[b-q,lo],[-b+q,lo]]
      .map(([z,y])=>[x,y,z]));
  }
  for(let j=1;j<=steps;j++){
    const a=sections[j-1],b=sections[j];
    for(let k=0;k<8;k++){
      const q=(k+1)%8,d=[0,a[k][1]+a[q][1]-4.18,a[k][2]+a[q][2]];
      g.face(j%2?'belt':'rub',[a[k],a[q],b[q],b[k]],d,j%2?.86:1);
    }
  }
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
      // Two broad anti-fall flaps with rounded rubber tips and plate clamps.
      g.box('edge',x(.025),2.051,s*1.316,.056,1.59,.082,.008);
      g.box('plate',x(.046),2.054,s*1.367,.079,1.581,.03,.005);
      g.box('alum',x(.128),2.06,s*1.358,.164,1.555,.039,.009);
      g.rod('flange',[x(.21),1.283,s*1.355],[x(.21),2.838,s*1.355],.024,9);
      if(s===1)g.box('sole',x(.083),.887,0,.181,.171,.256,.018);
      if(s===1)g.rod('oiled',[x(.078),.901,0],[x(.248),.901,0],.085,8);
      if(g.mid){
        g.box('iron',x(.022),2.126,s*(h+.098),.034,2.128,.041,.006);
        g.box('spring',x(.024),1.095,s*.925,.037,.185,.192,.002);
        g.box('iron',x(.05),.722,s*.691,.147,.116,.119,.008);
        if(g.near){
          g.rod('sole',[x(.068),1.259,s*1.357],[x(.068),2.848,s*1.357],.009,7);
          for(const y of [1.338,1.802,2.274,2.776])g.pin('pin',s,x(.023),y,s*1.376,.009,.011);
          for(let j=0;j<5;j++)g.pin('flange',s,x(.019),1.176+j*.462,s*(h+.104),.014,.024);
        }
      }
    }
    if(!half){
      for(let j=0;j<(g.near?3:1);j++){
        const z=s*(.674+j*.081);
        g.cable(j===2?'plate':'rub',[[.21,.839,z],[.079,.718,z],[-.022,.565,z],[-.156,.423-j*.035,z*1.051],
          [-.27,.399-j*.03,z*1.088],[-.406,.503,z*1.076],[-.555,.751,z*1.045],[-.706,.821,z]],j===1?.018:.026,7);
      }
    }
  }
  g.box('stain',-.238,.861,0,half?.024:.123,.227,.303,.019);
  if(g.mid){
    g.box('iron',-.239,3.194,0,half?.018:.04,.047,2*h+.152,.007);
    g.box('flange',-.236,1.016,0,half?.026:.081,.089,2*h+.147,.007);
    if(!half){
      g.box('iron',-.216,3.229,.839,.446,.144,.16,.015);
      g.rod('oiled',[.02,3.204,.793],[-.514,3.204,.793],.038,10);
      for(const s of pm)g.rod('plate',[-.249+.227*s,3.204,.793],[-.249+.227*s,3.331,.793],.042,7);
    }
  }
}

// Separate crew steps: the panoramic cab has a short step adjacent to the
// bogie, not the hanging open-frame stirrup visible on the other Mc.
function steps(g,no){
  const x=no===6?-9.172:8.196;
  for(const s of pm){
    if(no===1){
      g.box('iron',x,.624,s*1.052,.189,.06,.329,.006);
      g.box('plate',x,.606,s*1.183,.219,.018,.112,.004);
      g.box('sole',x,.711,s*1.031,.087,.251,.104,.005);
      if(g.near)for(let i=-3;i<=3;i++)g.box('flange',x+.021*i,.655,s*1.121,.007,.006,.17);
    }else{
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
  const full=l=>stock(wide?'GC-bellows':'bellows',l,g=>joint(g,wide,false));
  const half=(dir,l)=>{const green=(dir>0?car.no===2:car.no===1);return stock(green?'GC-hose':'hose',l,g=>joint(g,green,true));};
  const cab=car.no===1||car.no===6;
  const head=l=>stock('coupler-'+car.no,l,g=>{endCoupler(g,car.no);steps(g,car.no);});
  const nose=cab?put(body,label(car,'cab-coupler',car.no===1?'A':'B'),head(1)):null;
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
