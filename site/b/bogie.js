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
/** Which cover a journal carries. Read from all twelve sides: on the diagonal dir*s=1 the trailer
 * cars and the right side of car 6 have a flat eight-sided cover with a hose, the other motor
 * bogies a round cap with three sockets; the opposite diagonal has cable glands or plain caps. */
export function journal(motor,dir,s,index,odd=false){
  const flat=dir*s===1,shield=flat&&(!motor||(odd&&s>0)),plug=motor?!flat:!flat&&(s>0)===(index===0);
  return {flat,shield,plug};
}
const bridge=[[-.052,.138],[-.054,.166],[-.066,.178],[-.096,.178],[-.112,.166],[-.121,.120],[-.124,.030],[-.138,-.010],[-.166,-.070],[-.205,-.112],[-.243,-.120],[-.243,-.146],[-.286,-.146],[-.286,-.120],[-.408,-.120],[-.408,-.160],[-.360,-.200],[-.270,-.219],[-.130,-.219],[-.070,-.202],[0,-.194]];
function axlebox(g,motor,dir,s,index,odd){
  const x=dir*HALF_WB,{shield,plug}=journal(motor,dir,s,index,odd);
  // Cap and frame face lie in one plane, |z| = .95 (their spacing is the same from both ends
  // of the car); the eight-sided cover stands at 1.04 and the cable glands at 1.07.
  const n=g.near?28:g.mid?14:7,ax=[0,0,s];
  g.turn('sole',[x,RW,s*.883],ax,[[-.232,0],[-.232,.152],[-.098,.150],[.030,.120],[.030,0]],n);
  if(!g.mid){
    // From afar: two round springs on the low cradle, the bridge over the bore and the round journal cover, with the wheel seen between them.
    g.box('painted',x,.244,s*.842,.80,.055,.235);
    for(const d of pm){g.turn('springDust',[x+d*.275,.272,s*.842],up,[[0,0],[0,.125],[.150,.121],[.158,.092],[.185,.092]],9);g.box('painted',x+d*.275,.510,s*.852,.285,.110,.25);}
    g.plate('painted',[[-.27,-.215],[.27,-.215],[.165,-.07],[.122,.12],[.066,.178],[-.066,.178],[-.122,.12],[-.165,-.07]].map(([a,b])=>[x+a,RW+b]),s*.878,.112,1.03);
    if(shield)g.turn('castLip',[x,RW,s*.985],ax,[[0,.150],[.056,.146],[.056,0]],8,1);
    else{g.turn('soot',[x,RW,s*.936],ax,[[0,.127],[.004,0]],12);g.turn('castGrey',[x,RW,s*.938],ax,[[0,.098],[.036,.092],[.046,.076],[.046,0]],12,1.08);}
    return;
  }
  // Axlebox casting: bridge under both springs, eared flange around the bore.
  const outline=bridge.concat(bridge.slice(0,-1).reverse().map(([a,b])=>[-a,b])).map(([a,b])=>[x+a,RW+b]);
  g.plate('painted',outline,s*.878,.112,1.03);
  for(const i of pm)g.box('painted',x+i*.275,.262,s*.842,.262,.060,.235,.008);
  g.turn('painted',[x,RW,s*.934],ax,[[-.01,.128],[.006,.127],[.010,.122],[.010,.117],[-.030,.116]],n,1.06);
  if(g.near)for(const i of pm){
    for(const v of [.0965,-.118])g.pin('edge',s,x+i*.106,RW+v,s*.934,.0105,.009);
    g.pin('soot',s,x+i*.0815,RW+.152,s*.9342,.0095,.0012,10);
  }
  if(shield){
    const P=[[-.150,-.098],[-.106,-.142],[.092,-.142],[.134,-.094],[.134,.086],[.094,.130],[-.102,.130],[-.150,.088]];
    g.plate('iron',P.map(([u,v])=>[x+dir*(u*1.05-.012),RW+v*1.05]),s*.968,.045,.94);
    g.plate('castLip',P.map(([u,v])=>[x+dir*u,RW+v]),s*1.014,.054,1.0);
    if(g.near){
      for(const [u,v] of [[-.120,-.092],[.104,-.092],[.104,.084],[-.120,.084]])g.pin('edge',s,x+dir*u,RW+v,s*1.041,.011,.007);
      g.box('sole',x-dir*.142,.228,s*1.012,.085,.075,.080,.012);g.rod('edge',[x-dir*.130,.222,s*1.03],[x-dir*.105,.180,s*1.052],.026,9);
    }
    // Sensor hose: down from the gland on the inner corner, under the box, up on its outer side and round to the foot of
    // the arch that leads to the body (leads.js), which it joins (photo 38).
    g.cable('hoseDark',[[x-dir*.105,.185,s*1.052],[x-dir*.060,.110,s*1.066],[x+dir*.045,.082,s*1.072],[x+dir*.165,.125,s*1.066],[x+dir*.262,.240,s*1.052],[x+dir*.264,.310,s*1.050],[x+dir*.222,.372,s*1.046],[x+dir*.172,.418,s*1.042],[x+dir*.150,.470,s*1.034]],.0115,g.near?8:5,g.near?34:0);
  }else if(plug){
    g.turn('plate',[x,RW,s*.94],ax,[[-.01,0],[-.01,.106],[.022,.100],[.044,.082],[.058,.078],[.058,0]],n);
    g.plate('castDark',[[-.052,.092],[.060,.072],[.088,.010],[.052,-.070],[-.040,-.076],[-.088,-.012],[-.090,.050]].map(([u,v])=>[x+u,RW+v]),s*1.010,.026,1.1);
    g.box('castDark',x-dir*.036,RW-.018,s*1.034,.105,.074,.040,.012,1.15);
    g.turn('oiled',[x-dir*.020,RW-.016,s*1.050],ax,[[0,.040],[.012,.044],[.030,.042],[.032,.030],[.032,0]],g.near?14:8);
    g.turn('gold',[x-dir*.020,RW-.016,s*1.076],ax,[[0,.028],[.012,.028],[.016,.020],[.016,0]],g.near?12:7,.9);
    if(g.near){
      for(const i of [0,1,2]){const a=i*2.094+.5;g.pin('pin',s,x+.064*Math.cos(a),RW+.058*Math.sin(a),s*1.022,.011,.010,6);}
      g.box('castDark',x+dir*.055,RW+.082,s*1.025,.060,.075,.055,.010,1.1);
    }
    // Short inboard return over the spring to a terminal inside the frame. Cars 2, 4 and 6 only (photos 36, 35, 33, 50, 49, 43; not
    // in 34, 38, 37, 47 and 52).
    if(motor)g.cable('hoseDark',[[x-dir*.030,.405,s*1.036],[x-dir*.066,.462,s*1.046],[x-dir*.118,.530,s*1.050],[x-dir*.175,.610,s*1.040],[x-dir*.255,.625,s*1.030],
      [x-dir*.345,.560,s*1.030],[x-dir*.455,.440,s*1.015],[x-dir*.590,.424,s*.995],[x-dir*.720,.446,s*.960],[x-dir*.800,.450,s*.900]],.0105,g.near?7:5);
  }else{
    // Round cap, recessed in the bore with a dark clearance all round; three bolt heads on washers stand on it.
    // The three marks and the clearance are read from Kuro383-2 (photo 74); the height of the heads is an estimate.
    g.turn('spring',[x,RW,s*.906],ax,[[.036,.1165],[0,.1165],[0,.0]],n,.55);
    g.turn('castGrey',[x,RW,s*.916],ax,[[0,.095],[.026,.095],[.036,.090],[.036,.084],[.030,.082],[.030,.080],[.050,.079],[.056,.072],[.056,0]],n,1.08);
    if(g.near)for(const i of [0,1,2]){const a=i*2.094+Math.PI/2,c=[x+.043*Math.cos(a),RW+.043*Math.sin(a),s*.972];g.turn('castGrey',c,ax,[[0,.0205],[.0028,.0205],[.0036,.0195],[.0036,.0]],14,.86);g.pin('edge',s,c[0],c[1],s*.9756,.0125,.0085,6);}
  }
  for(const d of pm){
    // Conical rubber spring of the axle guide: bonded rings under a coat of dust, neck, seat plate and
    // the clamp block below the arm; the end of the centre bolt hangs under the casting.
    const X=x+d*.275,z=s*.842,m=g.near?24:12,L=[[0,0],[0,.124]];
    [[.002,.048],[.052,.040],[.094,.046]].forEach(([y,h],i)=>{const r=.127-i*.002;if(g.near)L.push([y,r-.004],[y+.003,r],[y+h-.003,r],[y+h,r-.004]);else L.push([y,r],[y+h,r]);});
    L.push([.144,.098],[.158,.092],[.182,.092],[.182,0]);g.turn('springDust',[X,.284,z],up,L,m);
    g.box('painted',X,.480,z+s*.012,.285,.026,.250,.005);g.box('iron',X,.532,z+s*.014,.252,.078,.246,.007,1.06);
    g.turn('plate',[X,.186,z],[0,-1,0],[[0,.072],[.010,.072],[.014,.046],[.040,.044],[.044,.034],[.044,0]],g.near?14:8);
    if(g.near){g.box('castDark',X,.536,z+s*.139,.120,.052,.008,.002,1.2);g.box('soot',X,.557,z+s*.1435,.104,.007,.002);for(const j of pm){g.pin('edge',s,X+j*.043,.530,z+s*.143,.009,.006,6);g.pin('edge',s,X+j*.108,.545,z+s*.138,.010,.006,6);}}
    // Shallow dome on the arm above the spring.
    if(g.near)g.turn('painted',[X,.723,z],up,[[0,.150],[.012,.150],[.030,.128],[.042,.080],[.046,0]],18);
  }
  // Stop between arm and box, in the gap between the two ears.
  g.box('soot',x,.566,s*.912,.100,.040,.08);if(g.near)g.box('iron',x+dir*.012,.628,s*.968,.024,.036,.014,.003);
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

function carrier(g,motor,index,odd,lead){
  g.box('sole',0,.232,0,.508,.187,1.701,.029);
  for(const s of pm){
    const z=.86*s,F=s*.965;
    castFrame(g,s,z);
    if(!g.mid){g.box('sole',0,.42,z,.40,.18,.156);continue;}
    for(const a of pm){
      // Round plug welds: two in the web of every bogie, one on each arm of the trailer bogies.
      g.turn('castLip',[a*.261,.220,F],[0,0,s],[[0,.072],[.004,.070],[.005,.064],[.002,.061],[.002,0]],g.near?26:12,1.02);
      if(!motor)g.turn('castLip',[a*.480,.531,F],[0,0,s],[[0,.052],[.003,.050],[.004,.045],[.0015,.042],[.0015,0]],g.near?20:10);
      else if(g.near)for(const [X,Y] of [[.512,.496],[.386,.394],[.490,.338],[.440,.244]]){
        // Motor bogies: four bolts through each arm where the motor and brake brackets sit behind it.
        g.pin('castLip',s,a*X,Y,F,.027,.005,12);g.pin('edge',s,a*X,Y,F+s*.004,.019,.014,6);g.pin('pin',s,a*X,Y,F+s*.016,.009,.009,6);
      }
      g.rod('cast',[a*.375,.52,z],[a*.375,.555,-.039*s],.076,8);
      if(g.near){
        // End of the side frame: oblique weld seam and the thickened lug around the eye.
        g.wire('castLip',[[a*1.475,.722,F],[a*1.545,.578,F]],.0045,5);
        g.turn('cast',[a*1.577,.652,F],[0,0,s],[[-.004,.060],[.010,.058],[.012,.052],[.012,.037],[-.01,.036]],20,1.05);
        // Pipe laid along the arm.
        g.wire('hoseBrown',[[a*.76,.730,s*.93],[a*.90,.746,s*.92],[a*1.14,.750,s*.915],[a*1.36,.734,s*.90]],.010,6);
      }
    }
    if(lead){ // Foot step on the outer end of the leading bogie, below the crew door of car 1.
      const X=1.554;g.box('plate',X,.630,s*1.085,.208,.016,.235,.003,1.25);g.plate('cast',[[X-.125,.638],[X+.125,.638],[X+.095,.690],[X-.075,.690]],s*.975,.022);
      if(g.near){for(let i=-4;i<=4;i++)g.box('castLip',X+i*.021,.6405,s*1.085,.006,.005,.215);for(const i of pm)g.face('cast',[[X+i*.085,.622,s*.975],[X+i*.085,.622,s*1.17],[X+i*.085,.565,s*.975]],[i,0,0],.9);}
    }
    // Bolster end behind the web: rubber blocks between two brackets on a pan with four oblong pockets.
    g.box('castDark',0,.394,s*.852,.545,.094,.140,.010,1.25);g.box('castDark',0,.357,s*.850,.44,.040,.120,.008,1.1);
    for(const k of pm)for(const [q,w] of [[.060,.098],[.170,.078]])if(g.near)g.plate('soot',Array.from({length:12},(_,i)=>{const a=(i+.5)*Math.PI/6;return [k*q+Math.sign(Math.cos(a))*(w/2-.022)+.022*Math.cos(a),.394+.023*Math.sin(a)];}),s*.922,.0012);
    for(const k of pm){g.box('rub',k*.148,.515,s*.862,.112,.155,.100,.006,1.25);g.box('castDark',k*.232,.590,s*.868,.085,.090,.130,.006,1.35);g.box('castDark',k*.262,.500,s*.840,.045,.130,.100,.005,1.2);}
    g.plate('castDark',[[-.098,.440],[.098,.440],[.074,.655],[-.074,.655]],s*.880,.070,.95);
    if(g.near)g.box('soot',0,.596,s*.9155,.070,.014,.002);
    g.box('box',0,.52,s*.62,.86,.24,.03,.006,.62);
    // Fork that takes the yaw damper, on an arm out of the bolster; its eye stands .24 m proud of the frame.
    const e=index===0?1:-1,q=TRUCK_EYE,D=s*q.z,Y=q.y;
    g.box('castDark',e*.150,.640,s*1.02,.30,.050,.30,.012,1.35);g.box('castGrey',e*.120,Y-.002,D,.070,.105,.115,.008);
    for(const k of pm)g.plate('castGrey',[[-e*.036,Y-.022],[-e*.020,Y-.038],[e*.092,Y-.042],[e*.092,Y+.046],[-e*.020,Y+.040],[-e*.036,Y+.022]],s*(q.z+k*.052),.022,1.1);
    if(g.near){
      g.rod('edge',[0,Y,s*(q.z-.068)],[0,Y,s*(q.z+.070)],.020,12);
      g.box('castGrey',e*.172,Y-.004,D,.036,.112,.135,.004,1.12);g.box('soot',e*.172,Y,s*(q.z+.0685),.014,.070,.001);
      for(const i of pm)g.pin('pin',s,e*.120,Y+i*.030,s*(q.z+.0575),.009,.008,6);
      g.plate('castGrey',[[e*.190,Y+.012],[e*.305,Y+.012],[e*.305,Y-.050],[e*.190,Y-.062]],D,.016,1.05);g.plate('soot',Array.from({length:10},(_,i)=>[e*.245+.028*Math.cos(i*.628),Y-.018+.014*Math.sin(i*.628)]),s*(q.z+.0085),.001);
      // Cross-shaped clip that ties the cable to the frame: left side, outer end of the motor bogies next to the gland.
      if(motor&&s*e<0){const c=e*.375;for(const k of pm)g.wire('rub',[[c-k*.075,.360,s*.985],[c,.265,s*.992],[c+k*.075,.170,s*.985]],.013,5);}
    }
  }
  for(const dir of pm){
    g.box('sole',dir*1.549,.605,0,.114,.115,1.60,.016);
    g.box('iron',dir*.55,.520,0,.147,.104,1.66,.016);
    if(motor&&g.mid)motorBlock(g,dir);
    for(const s of pm){
      axlebox(g,motor,dir,s,index,odd);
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
    const xx=(index===0?-1:1)*BODY_EYE.x,outer=s*BODY_EYE.z,ey=BODY_EYE.y;
    // Hanger under the sill: .30 m wide at its bolted head, tapering to the damper pin.
    for(const zz of [-.052,.052])
      g.plate('hanger',[[xx-.118,.905],[xx+.118,.905],[xx+.100,.868],[xx+.050,ey+.055],[xx+.040,ey-.040],[xx+.022,ey-.058],[xx-.022,ey-.058],[xx-.040,ey-.040],[xx-.050,ey+.055],[xx-.100,.868]],outer+zz,.022);
    g.box('hanger',xx,(.86+ey+.075)/2,outer,.085,.105,.090,.006,.94);g.box('hanger',xx,.912,outer,.310,.020,.170,.004,1.04);
    g.box('sole',xx,.955,outer-s*.10,.26,.07,.30,.006);
    g.pin('castGrey',s,xx,ey,outer+s*.060,.034,.024,12);
    if(g.near)for(const k of pm)for(const j of pm)g.rod('steel',[xx+k*.132,.900,outer+j*.055],[xx+k*.132,.886,outer+j*.055],.013,6);
    // White junction box under the sill, outboard of the bogie centre, on its pale back plate, and the
    // rod with two ball ends that follows the height of the bolster.
    const w=(index===0?1:-1);
    g.box('boxPale',w*.432,.826,s*1.238,.190,.112,.016,.004,.95);g.box('junction',w*.425,.842,s*1.262,.143,.080,.034,.010);
    g.box('boxPale',w*.432,.888,s*1.19,.21,.012,.11,.003,.8);
    if(g.near){for(const i of pm)g.pin('edge',s,w*.425+i*.048,.815,s*1.279,.007,.005,6);g.rod('pin',[w*.520,.772,s*1.238],[w*.520,.735,s*1.238],.008,6);
      g.rod('pin',[w*.308,.690,s*1.19],[w*.308,.835,s*1.17],.0065,6);for(const [y,d] of [[.690,1.19],[.832,1.17]])g.pin('castGrey',s,w*.308,y,s*(d-.014),.015,.028,10);
      g.cable('light',[[w*.335,.846,s*1.262],[w*.290,.858,s*1.25],[w*.235,.862,s*1.22]],.006,5);}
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
export const EYE_A=.103,EYE_B=.773;
// Eyes triangulated from right-side (2026) and left-side (2010, 2008) photographs and read off the broadside
// of Kuro 383-2: the damper hangs straight below the sill, |z| = 1.19, .67 m between pins, bracket towards the car centre.
export const TRUCK_EYE={x:0,y:.698,z:1.190},BODY_EYE={x:.670,y:.698,z:1.190};
function bearingEye(g,x){
  g.plate('castGrey',[[x-.055,-.032],[x-.036,-.050],[x+.036,-.050],[x+.055,-.032],[x+.055,.034],[x+.036,.050],[x-.036,.050],[x-.055,.034]],0,.074);
  g.rod('sole',[x,0,-.042],[x,0,.042],.032,g.near?15:8);
}
const Xa=X.toArray();
function damperBody(g){
  bearingEye(g,EYE_A);
  g.turn('barrel',[0,0,0],Xa,[[.140,0],[.140,.030],[.162,.034],[.166,.050],[.204,.050],[.208,.042],[.208,0]],g.near?20:11,.9);
  // Dust bellows with fine even pleats, .19 m long and .112 m across.
  const L=[[.206,.040]],k=g.near?22:3;for(let i=0;i<k;i++){const x=.210+i*.192/k,h=.192/k;if(g.near)L.push([x,.0525],[x+h*.5,.056]);else L.push([x,.0545],[x+h*.9,.0545]);}
  L.push([.402,.0525],[.404,.040]);g.turn('sleeve',[0,0,0],Xa,L,g.near?22:11);
}
function damperRod(g){
  // Cylinder end: keeps its size and slides under the bellows as the body tilts.
  g.turn('barrel',[0,0,0],Xa,[[.300,0],[.300,.0465],[.716,.0465],[.726,.041],[.728,.028],[.742,.026],[.742,0]],g.near?22:10);
  if(g.near)g.turn('barrel',[0,0,0],Xa,[[.700,.0465],[.702,.049],[.716,.049],[.718,.044]],20,.92);
  bearingEye(g,EYE_B);
}
function damper(g){damperBody(g);damperRod(g);}
function guard(g){
  // V-shaped blade ahead of the leading axle, hung on two boxed legs, with a rubber flap over each rail.
  // Side elevation from the broadside of Kuro 383-2; the depth of the V is estimated.
  for(const s of pm){
    g.plate('castDark',[[1.700,.722],[1.790,.722],[1.850,.548],[1.924,.252],[1.700,.252]],.905*s,.105,1.35);
    if(g.near)g.box('castDark',1.702,.487,s*.955,.014,.470,.030,.002,1.5);
    const P=[[1.690,1.050],[1.80,.955],[2.325,0]],lo=[.112,.108,.139],hi=[.246,.250,.284];
    for(let i=1;i<3;i++){
      const [a,b]=[P[i-1],P[i]],q=(p,y,o=0)=>[p[0]-o,y,s*p[1]];
      g.face('beamDark',[q(a,lo[i-1]),q(b,lo[i]),q(b,hi[i]),q(a,hi[i-1])],[1,0,s],1);g.face('beamDark',[q(a,lo[i-1],.018),q(b,lo[i],.018),q(b,hi[i],.018),q(a,hi[i-1],.018)],[-1,0,-s],.7);
      g.face('beamDark',[q(a,hi[i-1]),q(b,hi[i]),q(b,hi[i],.10),q(a,hi[i-1],.10)],[0,1,0],1.2);g.face('beamDark',[q(a,lo[i-1]),q(b,lo[i]),q(b,lo[i],.10),q(a,lo[i-1],.10)],[0,-1,0],.7);
    }
    // Rounded rear end of the blade.
    const E=Array.from({length:g.near?9:5},(_,i,)=>{const a=-Math.PI/2+Math.PI*i/(g.near?8:4);return [1.690-.034*Math.cos(a),.179+.067*Math.sin(a)];}),zE=x=>s*(1.050+(1.690-x)*.864);
    g.face('beamDark',E.map(([x,y])=>[x,y,zE(x)]),[1,0,s],1);g.face('beamDark',E.map(([x,y])=>[x-.018,y,zE(x)]),[-1,0,-s],.7);
    for(let i=1;i<E.length;i++){const [a,b]=[E[i-1],E[i]];g.face('beamDark',[[a[0],a[1],zE(a[0])],[b[0],b[1],zE(b[0])],[b[0]-.018,b[1],zE(b[0])],[a[0]-.018,a[1],zE(a[0])]],[-1,(a[1]+b[1])/2-.179,.8*s],.9);}
    g.box('rub',1.870,.072,s*.745,.100,.095,.028,.003);g.box('castDark',1.870,.118,s*.745,.130,.028,.050,.003);
    g.rod('sole',[1.61,.505,s*.739],[2.02,.20,s*.40],.032,7);
    if(g.near)for(const y of [.60,.67])g.pin('pin',s,1.735,y,s*.957,.014,.014);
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
  const odd=car.no===6,lead=car.no===1&&!index,carrierFor=l=>stock(model+(odd?'-6':lead?'-1':'')+'-frame-'+end,l,g=>carrier(g,motor,index,odd,lead));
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
      // The authored bearing eyes are at EYE_A and EYE_B, not at mesh x=0/1.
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
