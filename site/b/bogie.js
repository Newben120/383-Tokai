/** B • C-DT61A / C-TR245A exhibition assemblies.
 * Nominal dimensions .810 / 2.250m; actual steering stiffness, details of
 * the swinging bolster and linkage dimensions are not manufacturer data. */
import * as T from 'three';
import {frame,label,pm,put,stock,V} from './shop.js';
import {WHEEL_R} from '../e/track.js';
import {jumper} from './leads.js';
import {castFrame} from './castframe.js';
const RW=WHEEL_R,HALF_WB=1.125,X=V(1,0,0);
const az=[0,0,1],up=[0,1,0];
// A profile operated on radial layers; nonrotating components live on the
// separate axlebox and the axle mesh carries only the wheel, disc and spindle.
function wheel(g,motor){
  const n=g.near?36:g.mid?22:14;
  g.rod('axle',[0,0,-.826],[0,0,.826],.086,g.near?14:8);
  for(const s of pm){
    const axis=[0,0,s],o=[0,0,0];
    if(!g.mid){
      g.turn('iron',o,axis,[[.497,0],[.497,.399],[.637,.401],[.637,0]],n);
      continue;
    }
    g.turn('axle',o,axis,[[.46,.074],[.46,.151],[.51,.165],[.542,.22,.76],
      [.54,.329],[.595,.349],[.587,.303],[.59,.225,.82],[.63,.161],[.655,.14],[.655,.074]],n);
    g.turn('flange',o,axis,[[.501,.326],[.501,.417],[.506,.43],[.515,.434],[.526,.427],
      [.531,.41],[.54,.405],[.54,.324],[.501,.326]],n);
    // Only the rail contact band is burnished. The exposed vertical rim face
    // is weathered, not a radial mirror of the green exhibition verge.
    g.turn('rimwall',o,axis,[[.539,.332],[.54,.405]],n);
    g.turn('rim',o,axis,[[.54,.405],[.55,.405],[.608,.405],[.626,.401],[.635,.393]],n);
    g.turn('rimwall',o,axis,[[.635,.393],[.635,.342],[.595,.325],[.539,.332]],n);
    g.turn('iron',o,axis,[[.599,.302],[.605,.342],[.636,.342],[.636,.307],[.599,.302]],n);
    if(!motor){
      g.turn('sole',o,axis,[[.301,.082],[.301,.292],[.359,.292],[.359,.082]],g.near?24:14);
      if(g.near){
        g.turn('flange',o,axis,[[.296,.121],[.296,.285],[.301,.285],[.301,.121]],24);
        g.turn('flange',o,axis,[[.36,.121],[.36,.285],[.365,.285],[.365,.121]],24);
      }
    }
    if(g.near){
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3,X=.148*Math.cos(a),Y=.148*Math.sin(a);
        g.pin('stain',s,X,Y,.613*s,.014,.022);
        g.pin('sole',s,.24*Math.cos(a+.23),.24*Math.sin(a+.23),.582*s,.026,.013,9);
      }
      // A single witness mark makes rotation readable without cutting a hole.
      g.box('id',0,.365,s*.636,.024,.034,.002);
    }
  }
}
function axlebox(g,motor,dir,s,index){
  const x=dir*HALF_WB,z=s*.883,first=index===0;
  // A4 2025, both sides: outer cover families differ on M and T; the
  // inner/outer journals are not mirrored copies. This is visual identity,
  // not a claim about sensors or instrumentation behind a cover.
  const flat=dir*s===1,shield=!motor&&flat,plug=motor?!flat:!flat&&(s>0)===first;

  const n=g.near?20:g.mid?11:7;
  const o=[x,RW,z],ax=[0,0,s];
  g.turn('sole',o,ax,[[-.232,0],[-.232,.152],[-.098,.192],[.065,.187],[.089,.172],[.089,0]],n);
  g.plate('iron',[[-.30,-.173],[-.136,-.154],[-.12,-.094],[-.126,.113],[-.083,.164],
    [.086,.164],[.129,.11],[.135,-.102],[.151,-.15],[.296,-.158],[.33,-.216],[.129,-.212],
    [.109,-.187],[-.109,-.188],[-.169,-.211],[-.336,-.197]].map(([a,b])=>[x+a,RW+b]),z-s*.037,.193,1.08);
  g.pin('edge',s,x,RW,z+s*.067,shield?.157:.131,.049,n);
  if(!g.mid)return;
  if(shield){
    const profile=[[-.132,-.116],[-.093,-.162],[.067,-.166],[.144,-.095],[.148,.08],
      [.077,.154],[-.079,.157],[-.146,.085]].map(([u,v])=>[x+u,RW+v]);
    g.plate('iron',profile,z+s*.125,.08,.98);
    g.pin('castLip',s,x,RW,z+s*.163,.129,.009,g.near?22:11);
  }else if(plug){
    g.turn('plate',o,ax,[[.109,0],[.109,.102],[.121,.105],[.14,.080],[.155,.065],[.16,0]],n);
  }else{
    g.turn('rub',o,ax,[[.099,0],[.099,.107],[.112,.115],[.141,.114],[.151,.104],[.151,.078]],n);
    g.turn('painted',o,ax,[[.144,0],[.144,.087],[.154,.09],[.161,.082],[.161,0]],n);
    if(g.near){
      g.pin('ochre',s,x,RW,z+s*.161,.025,.005,13);
      for(const i of pm)g.pin('pin',s,x+i*.052,RW+.018,z+s*.160,.017,.007,7);
      for(const d of pm)g.pin('oxide',s,x+d*.059,RW-.043,z+s*.162,.012,.006,7);
    }
    
  }
  for(const d of pm){
    // Annular laminated rubber pads, not conventional helical coil springs.
    const X=x+d*.269;
    g.turn('painted',[X,.223,z-.043*s],up,[[0,0],[0,.100],[.017,.121],[.043,.124],[.084,.119],[.141,.123],[.153,.131],[.157,0]],g.near?20:10);
    g.turn('spring',[X,.377,z-.043*s],up,[[0,0],[0,.128],[.028,.124],[.06,.115],[.078,.126],[.096,.126],[.097,0]],g.near?18:10);
    g.rod('plate',[X,.224,z-.043*s],[X,.26,z-.043*s],.131,9);
    g.rod('plate',[X,.465,z-.043*s],[X,.493,z-.043*s],.151,9);
    if(g.near){
      for(let i=0;i<3;i++){
        const y=.259+i*.045,r=.123+i*.0017;
        g.turn('castLip',[X,y,z-.043*s],up,[[0,r-.006],[.003,r+.003],[.008,r+.002],[.013,r-.005]],16);
      }
      g.box('painted',X,.518,z-.028*s,.25,.064,.25,.011);
      for(const j of pm)g.pin('pin',s,X+j*.083,.521,z+s*.098,.013,.015);
    }
  }
  if(g.near){
    const n=shield?4:6;
    for(let i=0;i<n;i++){
      const ang=(i+(shield?.5:0))*2*Math.PI/n,r=shield?.161:.118;
      g.pin('edge',s,x+r*Math.cos(ang),RW+r*Math.sin(ang),z+(shield?.138:.095)*s,.016,.020);
    }
    if(shield){
      g.box('sole',x+dir*.139,.46,z+s*.125,.088,.087,.06,.012);
      // The pronounced U return is apparent on the trailing-cap cover.
      g.cable('belt',[[x+dir*.164,.466,z+s*.135],[x+dir*.246,.365,s*1.021],
        [x+dir*.216,.158,s*1.046],[x+dir*.072,.115,s*1.049],[x-dir*.110,.145,s*1.026],
        [x-dir*.272,.292,s*.983],[x-dir*.286,.508,s*.935]],.0165,7);
    }else if(plug){
      g.pin('oiled',s,x,RW,z+s*.16,.043,.015,10);
      g.plate('plate',[[x-.04,.454],[x+.073,.452],[x+.097,.402],[x-.039,.38]],z+s*.173,.040);
      // The short inboard return crosses to a frame terminal; the long
      // flexible body jumper is modelled separately and follows body roll.
      g.cable('hoseGrey',[[x+.018*dir,.434,z+s*.176],[x-.124*dir,.488,s*1.040],
        [x-.178*dir,.592,s*1.029],[x-.257*dir,.605,s*1.024],
        [x-.352*dir,.551,s*1.025],[x-.489*dir,.425,s*1.010],[x-.596*dir,.426,s*.99],
        [x-.691*dir,.450,s*.968]],.010,6);
    }
  }

}
function motorBlock(g,dir){
  const x=dir*HALF_WB,xi=x-dir*.458,z=.387*dir;
  // Split wheel gearcase, torque tube, traction motor and mounting bracket.
  g.turn('sole',[x,RW,z],az,[[-.118,0],[-.118,.258],[-.09,.302],[.104,.303],[.126,.28],[.126,0]],g.near?19:11);
  // MMC 155 kW induction motor: asymmetrical casing, explicit terminal box,
  // driving-side intake / non-driving-side outlet (Mitsubishi 1995, p.72).
  // A4 air duct profiles and fastener positions are not fabrication drawings.
  const cy=.467,cz=-.048*dir,ax=[0,0,dir],base=[xi,cy,cz];
  g.turn('cast',base,ax,[[-.31,0],[-.312,.146],[-.306,.18],[-.272,.223],
    [-.228,.234],[.205,.237],[.229,.231],[.254,.226],[.285,.18],
    [.300,.151],[.300,.091],[.312,.088],[.313,.064]],g.near?24:12,.8);
  // Right-angle gearbox and short motor shaft: gear-end viewer sees a dark seal,
  // reduced cylindrical shaft and separate brake-grey casing ring.
  g.turn('iron',base,ax,[[.300,.072],[.304,.11],[.316,.111],[.320,.076],[.32,.061]],g.near?16:9);
  g.rod('oiled',[xi,cy,cz+dir*.304],[xi,cy,dir*.417],.055,10);
  g.plate('iron',[[x,RW-.208],[x+dir*.074,RW+.221],[xi,RW+.243],[xi-dir*.151,RW+.088],[xi,RW-.084]],z,.167);
  // Raised terminal box with overhanging lid on two mounting feet. The three
  // sealed round entries are visible in the manufacturer's public photograph.
  const boxZ=cz-dir*.036, face=xi-dir*.134;
  g.box('oxide',xi,cy+.218,boxZ,.246,.098,.244,.011);
  g.box('painted',xi,cy+.273,boxZ,.264,.084,.261,.01);
  g.box('castLip',xi,cy+.32,boxZ,.286,.023,.283,.007);
  const exhaustZ=cz-dir*.25;
  g.box('sole',xi,cy+.117,exhaustZ,.162,.125,.121,.012);
  g.box('case',xi,cy+.18,exhaustZ,.198,.042,.15,.009);
  for(const h of pm){
    g.box('iron',xi+dir*.188,cy+.141,cz+dir*h*.179,.114,.117,.13,.007);
    // The top-side cradle ears extend beyond the smooth main barrel.
    if(g.mid)g.plate('cast',[[xi-dir*.203,cy+.014],[xi-dir*.096,cy+.04],[xi-dir*.052,cy+.155],
      [xi-dir*.114,cy+.20],[xi-dir*.189,cy+.152]],cz+dir*h*.156,.055,.80);
  }
  if(g.near){
    g.rod('edge',[x,RW,z-.023],[x,RW,z+.026],.313,19);
    for(let i=0;i<9;i++){
      const angle=(i+.5)*Math.PI*2/9;
      g.pin('flange',dir,xi+.129*Math.cos(angle),cy+.129*Math.sin(angle),cz+dir*.3,.012,.011,6);
    }
    for(const h of [-1,0,1]){
      const zp=boxZ+h*.068;
      g.turn('flange',[face,cy+.266,zp],[-dir,0,0],[[0,.021],[.007,.026],[.017,.026],[.019,.019]],10,.86);
      g.rod('rub',[face-dir*.013,cy+.266,zp],[face-dir*.022,cy+.266,zp],.017,9);
    }
    // Raised intake lip and two shallow vent recesses adjacent to the driven
    // end, not a solid rectangular VVVF cabinet mistaken for a traction motor.
    for(const h of pm){
      const dx=.115*h;
      g.box('vent',xi+dx,cy+.2,cz+dir*.216,.054,.017,.076,.004);
      for(const d of pm)g.box('flange',xi+dx+d*.03,cy+.209,cz+dir*.216,.006,.015,.081,0,.79);
    }
    g.cable('rub',[[face-dir*.022,cy+.266,boxZ-.066],[face-dir*.122,cy+.244,boxZ-.09],
      [face-dir*.205,cy+.198,boxZ-.15],[xi-.355*dir,.573,-dir*.425],[0,.871,-dir*.472]],.017,7);
    for(const h of pm)for(const f of pm)
      g.rod('pin',[xi+h*.103,cy+.331,boxZ+f*.112],[xi+h*.103,cy+.342,boxZ+f*.112],.009,6);
  }
}
function braking(g,dir,s,motor){
  const bx=dir*1.566,z=s*.569;
  g.box('sole',bx,.424,z,.064,.232,.093,.011);
  g.rod('edge',[bx,.39,z],[bx+.011*dir,.606,s*.756],.034,7);
  if(!motor){
    g.box('sole',dir*.851,.43,s*.328,.23,.226,.198,.019);
    g.rod('iron',[dir*.677,.43,s*.328],[dir*.817,.43,s*.328],.09,8);
    if(g.near)for(const k of pm)g.box('stain',dir*.888,.446,s*.328+k*.062,.148,.124,.041,.009);
  }
  if(g.near){
    g.rod('plate',[bx,.452,z],[bx,.46,s*.87],.034,8);
    g.cable('iron',[[bx,.464,s*.83],[dir*1.633,.702,s*.861],[dir*1.554,.785,s*.794],[dir*1.167,.756,s*.731]],.011,6);
  }
}

function carrier(g,motor,index){
  g.box('sole',0,.245,0,.508,.187,1.701,.029);
  for(const s of pm){
    const z=.86*s;
    castFrame(g,s,z);
    if(g.mid){
      g.box('painted',0,.152,.93*s,.49,.024,.044,.006);
      // Raised curved sill, axle guard stops and casing bolts.
      for(const a of pm){
        // Recessed cast plugs are broad, almost flush circles, not raised bolt heads.
        const xo=a*.258;
        g.turn('painted',[xo,.222,s*.963],[0,0,s],[[0,0],[0,.067],[.008,.068],[.010,.061],[.010,0]],g.near?20:12);
        if(g.near)g.turn('castLip',[xo,.222,s*.966],[0,0,s],[[0,.051],[.007,.060],[.007,.069],[0,.073]],20);
        g.rod('cast',[a*.375,.531,z],[a*.375,.565,-.039*s],.076,8);
        g.box('painted',a*.51,.748,z,.114,.054,.213,.009);
        if(g.near){
          for(const [X,Y,S] of [[.421,.266,.030],[.489,.359,.032],[.572,.473,.031],[1.474,.593,.022]]){
            g.pin('castLip',s,a*X,Y,s*.962,S+.011,.008,12);
            g.pin('painted',s,a*X,Y,s*.97,S,.012,6);
          }
          // Replace the old, wide free-floating cap by a narrow casting lip.
          g.box('castLip',a*1.068,.742,s*.868,.798,.013,.182,.003);
          g.box('sole',a*.508,.778,s*.844,.157,.044,.185,.004);
          g.box('flange',a*.508,.806,s*.831,.106,.024,.147,.003);
          g.rod('painted',[a*.145,.291,s*.948],[a*.102,.205,s*.951],.013,8);
        }
      }
    }
    if(!g.mid){g.box('sole',0,.474,z,.39,.177,.156);continue;}
    // Registered 006/007 views: two dark bridged stacks can be seen BELOW
    // the damper and one broad bellows ABOVE it. Their hidden attachments are
    // approximations; do not equate this visible outline to a mechanism diagram.
    for(const k of pm){
      const xx=k*.117,zz=s*.84;
      g.turn('spring',[xx,.39,zz],up,[[0,0],[0,.069],[.029,.083],[.068,.083],
        [.085,.073],[.126,.076],[.161,.08],[.178,.071],[.179,0]],g.near?16:9);
      g.rod('castLip',[xx,.384,zz],[xx,.406,zz],.091,g.near?14:8);
      if(g.near){
        for(const yy of [.418,.443,.471,.524,.554])g.rod('rub',[xx,yy,zz],[xx,yy+.008,zz],.084,12);
        g.pin('pin',s,xx,.402,s*.939,.024,.016);
      }
    }
    g.box('painted',0,.394,z,.434,.034,.203,.009);
    g.box('sole',0,.518,z,.139,.204,.155,.016);
    g.box('plate',0,.6,.91*s,.167,.058,.096,.011);
    if(g.near)g.box('vent',0,.601,.963*s,.095,.021,.018,.005);
    const nearEnd=index===0?1:-1, x=nearEnd*.305;
    // Bogie-end clevis and crosspin on the black, gaitered end of the damper.
    for(const q of pm){
      g.plate('painted',[[x-.066,.496],[x+.052,.502],[x+.067,.667],[x+.048,.714],
        [x-.036,.715],[x-.059,.684]],s*.991+q*.055,.038);
      if(g.near)g.pin('stain',s,x,.676,s*(1.059+q*.009),.023,.008);
    }
  }
  for(const dir of pm){
    g.box('sole',dir*1.549,.605,0,.114,.129,1.698,.016);
    g.box('iron',dir*.55,.531,0,.147,.104,1.715,.016);
    if(motor&&g.mid)motorBlock(g,dir);
    for(const s of pm){
      axlebox(g,motor,dir,s,index);
      if(g.mid)braking(g,dir,s,motor);
    }
  }
}
function cradle(g,index){
  g.box('iron',0,.839,0,.56,.082,1.773,.023);
  g.box('sole',0,.923,0,.283,.105,1.533,.011);
  for(const s of pm){
    if(!g.mid){g.rod('spring',[0,.77,.73*s],[0,.905,.73*s],.22,8);continue;}
    // Broad annular upper bellows and a separate lower mounting pan are visible
    // above the damper; do not mount them at wheel-centre height.
    g.turn('spring',[0,.762,s*.748],up,[[0,0],[0,.18],[.024,.227],[.048,.249],[.087,.252],[.127,.229],[.133,.192],[.134,0]],g.near?24:g.mid?15:9);
    g.rod('painted',[0,.744,s*.748],[0,.773,s*.748],.23,g.near?18:9);
    const xx=(index===0?-1:1)*.597, outer=s*.994;
    // Body-side triangular hanger, on the bright piston end; two ears and
    // their pin follow the tilting shell rather than the truck casting.
    for(const zz of [-.052,.052]){
      g.plate('painted',[[xx-.122,.915],[xx+.122,.915],[xx+.09,.874],[xx+.048,.66],[xx+.032,.637],
        [xx-.035,.637],[xx-.051,.659],[xx-.083,.862]],outer+zz,.028);
    }
    g.box('plate',xx,.928,outer,.295,.037,.184,.008);
    g.pin('castLip',s,xx,.687,outer+s*.055,.046,.025,12);
    if(g.near)for(const k of pm){g.rod('steel',[xx+k*.10,.928,outer-.041],[xx+k*.10,.957,outer-.041],.013,7);}
    g.box('edge',0,.912,s*.817,.373,.067,.191,.012);
    if(!g.mid)continue;
    // Half-leaves of the rocking guide. Their arc centres are on the vehicle
    // pivot, never at the track origin. Not an engineering section.
    for(const i of pm){
      const x=i*.242;
      const pts=[];
      for(let j=0;j<8;j++){
        const th=(.165+j*.081)*s;
        pts.push([x,2-1.355*Math.cos(th),1.355*Math.sin(th)]);
      }
      g.wire('iron',pts,.039,g.near?9:6);
      if(g.near){
        g.wire('pin',pts.map(([x,y,z])=>[x,y-.023,z+.021*s]),.014,6);
        g.rod('edge',[x,.731,s*.43],[x,.863,s*.49],.036,7);
      }
    }
    g.box('edge',0,.672,s*.407,.381,.142,.147,.012);
  }
}
const EYE_A=.103,EYE_B=.898;
// Derived with the registered 2008 still + A4 side checks, not factory data.
export const TRUCK_EYE={x:.305,y:.676,z:.991}, BODY_EYE={x:.597,y:.687,z:.994};
function bearingEye(g,x){
  g.plate('edge',[[x-.079,-.043],[x-.051,-.069],[x+.047,-.070],[x+.076,-.046],
    [x+.076,.047],[x+.05,.068],[x-.047,.069],[x-.077,.044]],0,.083);
  g.rod('sole',[x,0,-.054],[x,0,.054],.049,g.near?15:8);
  if(g.near)for(const s of pm){
    g.pin('steel',s,x,0,.054*s,.035,.013,12);g.pin('edge',s,x,0,.066*s,.022,.006,6);
  }
}
function damperBody(g){
  bearingEye(g,EYE_A);
  g.turn('sole',[0,0,0],X.toArray(),[[.135,0],[.135,.031],[.187,.045],
    [.203,.067],[.269,.067],[.295,.057],[.544,.056],[.549,.067],[.568,.067],[.578,.055],[.578,0]],g.near?20:11);
  // Flexible corrugated protective gaiter between the union and cylinder.
  const pleats=[];
  const n=g.near?16:4;
  for(let i=0;i<=n;i++){
    const x=.305+i*.239/n;pleats.push([x,.060]);
    if(i<n)pleats.push([x+.239/n*.51,.071]);
  }
  g.turn('rub',[0,0,0],X.toArray(),pleats,g.near?14:8);
  if(g.near){
    for(const d of [.199,.242,.297,.549])g.rod('painted',[d,0,0],[d+.014,0,0],.071,16);
    g.box('plate',.376,.05,-.043,.10,.025,.055,.006);
    g.box('iron',.371,.057,-.071,.074,.024,.027,.006);
    for(const i of pm){g.rod('pin',[.376+i*.037,.061,-.046],[.376+i*.037,.071,-.046],.009,6);}
  }
}
function damperRod(g){
  // The polished section translates into the gland; it does not scale its
  // diameter, eyes or gaiter at close LOD. Nominal overlap allows overtravel.
  g.turn('flange',[0,0,0],X.toArray(),[[.201,0],[.201,.039],[.669,.039],[.686,.047],
    [.805,.047],[.832,.04],[.872,.037],[.872,0]],g.near?16:9);
  g.rod('silver',[.491,0,0],[.788,0,0],.056,g.near?19:9);
  g.rod('iron',[.810,0,0],[.848,0,0],.063,g.near?16:8);bearingEye(g,EYE_B);
}
function damper(g){damperBody(g);damperRod(g);}
function guard(g){
  for(const s of pm){
    g.plate('iron',[[1.537,.71],[1.683,.729],[1.782,.172],[1.727,.071],[1.62,.075],[1.593,.287]],.854*s,.14);
    const quad=(a,b,c,d,v,t)=>g.face('case',[a,b,c,d],v,t);
    const a=[1.706,.061,s*1.076],b=[2.163,.073,0],c=[2.143,.278,0],d=[1.702,.234,s*1.076];
    const [A,B,C,D]=[a,b,c,d].map(([x,y,z])=>[x-.017,y,z]);
    quad(a,b,c,d,[1,0,s],.78);quad(A,B,C,D,[-1,0,-s],.61);
    quad(a,b,B,A,[0,-1,0],.66);quad(d,c,C,D,[0,1,0],.93);quad(a,d,D,A,[0,0,s],.72);
    g.rod('edge',a,b,.016,6);
    g.rod('edge',c,d,.018,6);
    g.rod('sole',[1.61,.489,s*.739],[1.92,.15,s*.529],.036,7);
    if(g.near)for(const y of [.54,.612])g.pin('pin',s,1.622,y,s*.924,.016,.018);
  }
}
// A4 series-production asymmetric passive steering (vehicle outer axles
// soft, inner axles stiff). Position follows the circular track locus. As
// no stiffness/load data were found for this set, use two geometric limiting
// cases, radial vs frame-aligned; do not claim measured creep/steering angles.
function setWheel(ax,x,k,bank,soft){
  const a=-k*x,half=Math.sin(.5*a),sag=k?2*half*half/k:0;
  const sn=soft?half:0;ax.quaternion.set(0,sn*Math.cos(bank),-sn*Math.sin(bank),soft?Math.cos(.5*a):1);
  ax.position.set(0,RW,0).applyQuaternion(ax.quaternion);
  ax.position.x+=k?-Math.sin(a)/k:x;ax.position.y+=Math.sin(bank)*sag;ax.position.z+=Math.cos(bank)*sag;
}
export function mountTruck({body,root,car},index){
  const motor=car.powered, longitudinal=car.bogies[index],end=index===0?'A':'B',
    model=motor?'C-DT61A':'C-TR245A';
  const id=(part,side='C',n=1)=>label(car,part,end,side,n);
  const truck=frame(root,id(model),longitudinal);
  const carrierFor=l=>stock(model+'-frame-'+end,l,g=>carrier(g,motor,index));
  const wheelFor=l=>stock(model+'-wheels',l,g=>wheel(g,motor));
  const damperFor=l=>l===0?stock('yaw-damper-barrel',0,damperBody):stock('yaw-damper',l,damper);
  const pistonFor=()=>stock('yaw-damper-piston',0,damperRod);
  const cradleFor=l=>stock('rocking-guide-'+end,l,g=>cradle(g,index));
  const carrierNode=put(truck,id('frame'),carrierFor(1));
  const guide=put(body,id('swing-bolster'),cradleFor(1),longitudinal);
  const guardNode=(car.no===1&&!index)||(car.no===6&&index)?
    put(truck,id('track-guard'),stock('track-guard',1,guard)):null;
  if(guardNode&&index)guardNode.rotation.y=Math.PI;
  const bogiePairs=pm.map((s,i)=>{
    const ax=frame(truck,id('steering','C',i+1),s*HALF_WB,RW,0);
    const rotating=put(ax,id('wheelset','C',i+1),wheelFor(1));
    const damperNode=put(truck,id('yaw-damper',s>0?'R':'L'),damperFor(1),-.52*s,.742,s*1.002,false);
    const soft=index===0?s>0:s<0;ax.userData.support=soft?'outer-soft':'inner-stiff';
    return {s,ax,soft,rotating,damperNode,piston:null};
  });
  const leads=jumper(truck,id,car,index,longitudinal);
  let detail=1,lastYaw=NaN,lastRoll=NaN,lastBank=NaN,lastK=NaN;
  const target=V(0,0,0),qInv=new T.Quaternion(),joint=V(0,0,0);
  function update(motion,pose,lod){
    const b=pose?.bogies?.[index],roll=pose?.roll||0,bank=motion?.bank||0,k=motion?.k||0;
    const yaw=b?.yaw||0;
    const switched=lod!==detail;
    if(switched){
      detail=lod;carrierNode.geometry=carrierFor(lod);guide.geometry=cradleFor(lod);
      if(guardNode)guardNode.geometry=stock('track-guard',lod,guard);
      for(const p of bogiePairs){
        p.rotating.geometry=wheelFor(lod);p.damperNode.visible=lod<2;
        if(lod<2)p.damperNode.geometry=damperFor(lod);
        if(lod===0&&!p.piston)p.piston=put(truck,id('damper-piston',p.s>0?'R':'L'),pistonFor(),0,0,0,false);
        if(p.piston)p.piston.visible=lod===0;
      }
    }
    for(const p of bogiePairs)p.rotating.rotation.z=motion?.wheel||0;
    if(!switched&&yaw===lastYaw&&roll===lastRoll&&bank===lastBank&&k===lastK)return;
    if(b){
      truck.position.set(b.x,b.y||0,b.z||0);
      if(Number.isFinite(b.qw))truck.quaternion.set(b.qx,b.qy,b.qz,b.qw);
      else truck.rotation.y=yaw;
    }
    qInv.copy(truck.quaternion).invert();leads.update(lod,roll,qInv);
    for(const {s,ax,soft,damperNode:dam,piston} of bogiePairs){
      setWheel(ax,s*HALF_WB,k,bank,soft);
      const towardEnd=index===0?1:-1;
      joint.set(towardEnd*TRUCK_EYE.x,TRUCK_EYE.y,s*TRUCK_EYE.z);
      target.set(longitudinal-towardEnd*BODY_EYE.x,BODY_EYE.y-car.pivotY,s*BODY_EYE.z).applyAxisAngle(X,roll);
      target.y+=car.pivotY;target.sub(truck.position).applyQuaternion(qInv).sub(joint);
      // The authored bearing eyes are at 0.103 and 0.898 m, not at mesh x=0/1.
      // Align the two eyes with their moving mount pins on both sides and on curves.
      const distance=target.length();target.normalize();
      dam.scale.x=lod===0?1:distance/(EYE_B-EYE_A);
      dam.quaternion.setFromUnitVectors(X,target);dam.position.copy(joint).addScaledVector(target,-EYE_A*dam.scale.x);
      if(lod===0&&piston){
        piston.quaternion.copy(dam.quaternion);
        piston.position.copy(joint).addScaledVector(target,distance-EYE_B);
      }
    }
    lastYaw=yaw;lastRoll=roll;lastBank=bank;lastK=k;
  }
  return {truck,guide,bogiePairs,leads,update};
}
