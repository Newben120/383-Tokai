/** Phase 2.5 • boxes below the floor, both sides of all six cars, from photographs of the
 * same side rectified onto the plane of the box fronts. Right side: A5, 2026-02-05 (six
 * photographs, one per car). Left side: A7, 2010-05-01 (cars 1-4) and A101/A110 family,
 * 2008-10-19 (cars 2, 5, 6). Cameras solved on body features, longitudinal residue taken out
 * with the bogie centres; edges good to about 3 cm, box fronts to about 4 cm in depth (from
 * the shadow of the sill and, for cars 2/4/6, two photographs from opposite ends).
 * Order and widths agree with the A4 pass of 2025-09-13 in observations.js. What a box
 * contains is stated only where the type is documented; nothing is lettered. Method and
 * sources: docs/phase25/REFERENCE_CATALOG.md. */
import {pm,GRIME} from './shop.js';

export const FRONT=1.08;
const U=(kind,a,b,lo,hi,o={})=>({kind,a,b,lo,hi,z:FRONT,d:.62,...o});
// Families that repeat from car to car. Offsets of the fittings are from the middle of the box.
const J=(a,o)=>U('box',a,a+1.255,.25,.815,{top:1,strap:[-.44,.44],grip:[-.30,.29],card:[0,-.03,.34,.044],latch:[-.50,0,.50],...o});
const M=(a,o)=>U('box',a,a+.61,.25,.77,{top:1,rim:1,strap:[-.165,.165],grip:[-.18,.165],card:[0,-.03,.26,.05],latch:[-.18,.165],...o});
const N=(a,o)=>U('box',a,a+.495,.285,.82,{top:1,strap:[-.155,.155],card:[0,-.06,.12,.05],latch:[-.19,.19],...o});
const X=(a,o)=>U('box',a,a+.64,.285,.82,{cut:.05,flat:[-.20,.185],card:[-.01,.025,.19,.055],latch:[-.27,.25],...o});
const S=(a,o)=>U('box',a,a+1.40,.305,.84,{z:1.125,pale:1,disc:[-.45,.45],card:[0,0,.25,.075],rail:1,...o});
const K=(a,b,o)=>U('box',a,b,.24,.75,{cut:-.09,knob:1,card:[.03,-.09,.20,.018],...o});
const E=(a,o)=>U('box',a,a+.275,.25,.655,{strap:[-.075,.065],card:[0,-.06,.24,.055],latch:[-.085,.075],small:1,...o});
const G=(a,o)=>U('box',a,a+.44,.28,.86,{bolts:1,plate:[0,-.03,.19,.10],...o});
const reactors=(a,o)=>U('reactors',a,a+1.73,.29,.64,o),fans=(a)=>U('fans',a,a+1.24,.27,.92),fuse=(a)=>U('box',a,a+.325,.24,.715,{bolts:1,card:[0,.10,.23,.055],fins:1,d:.78});
const cooler=(a)=>U('cooler',a,a+1.555,.25,.82,{d:.80});
const LB1=(a)=>U('box',a,a+.77,.31,.76,{side:-1,strap:[-.24,.24],latch:[-.24,.24]}),LB2=(a)=>U('box',a,a+.76,.24,.79,{strap:[-.29,.29],latch:[-.29,0,.29]});
const cover=(a)=>U('cover',a,a+1.30,.25,.80,{z:1.19}),duct=(a)=>U('duct',a,a+3.08,.24,.78,{z:1.09,d:.80});
const LE=(a)=>U('box',a,a+.33,.25,.72,{flat:[-.08,.09],small:1}),slim=(a,hi=.78)=>U('slim',a,a+.27,.22,hi);
const F5=(a,o)=>U('box',a,a+.78,.24,.72,{big:[-.17,.19],latch:[-.29,.30],tag:-.02,...o});
const driveLeft=[LB1(4.45),LB2(3.62),U('box',3.12,3.58,.25,.80,{z:.91,d:.45}),slim(2.84),U('box',2.2,2.78,.23,.77,{z:.91,d:.45,latch:[-.18,.12]}),
  cover(.42),U('bay',-.42,.38,.26,.70,{z:1.0,d:.55}),cover(-1.74),duct(-4.83),LE(-5.20)];

/** [left, right]; x in body metres, + towards Nagano. `hole` [y,z]: hand hole with its bright edge on
 * the end towards Nagano, only where a photograph shows it (A5, right side; end faces rectified). */
export const UNITS={
 1:[[U('box',4.42,4.73,.24,.77,{strap:[-.10,.10],latch:[0],small:1}),U('box',3.53,4.15,.26,.79,{strap:[-.19,.19]}),duct(.19),U('box',-.38,.17,.25,.74,{z:.95,d:.5}),
    slim(-.72,.74),U('inverter',-4.28,-.74,.26,.77,{z:1.05,d:.78}),F5(-5.08,{z:1.03,tag:.0}),LE(-5.55),G(-9.87)],
   [U('hitch',-10.105,-9.405,.342,.742,{z:1.105}),E(-5.10),K(-4.78,-4.24),N(-4.20),X(-3.51),S(-2.86),U('box',-1.04,-.33,.25,.81,{step:1,flat:[-.20,.19],card:[0,-.03,.28,.05],latch:[-.27],hole:[.333,.985]}),
    U('air',-.05,1.62,.25,.85),J(1.72),M(3.40),U('tank',4.47,4.93,.36,.82),E(4.95)]],
 2:[[...driveLeft,G(9.03),U('box',9.80,10.14,.33,.78,{z:.88,d:.4,latch:[0]}),G(-9.54,{plate:0}),U('stirrup',-9.72,-9.48,.42,.86)],
   [U('box',-9.592,-8.925,.192,.804,{z:1.0,d:.095,cut:.09,flat:[-.20,.185],card:[-.01,.025,.19,.055],latch:[-.27,.25]}),J(-4.52,{hole:[.38,.95]}),U('valves',-3.12,-2.86,.45,.84),M(-2.78,{hole:[.33,.95]}),U('blower',-1.98,-1.48,.30,.80),reactors(-1.46),fans(.92),fuse(2.85),cooler(3.31),E(5.22),
    U('box',9.10,9.48,.25,.77,{bolts:1}),U('desk',9.50,10.13,.26,.78)]],
 3:[[U('box',5.08,5.42,.27,.79,{z:.9,d:.4,latch:[0]}),U('box',4.27,4.62,.25,.78,{bolts:1}),U('box',3.54,4.08,.31,.80,{z:1.04,strap:[-.17,.17],latch:[-.17,.17]}),duct(.24),
    U('vessel',-1.875,-.395,.52,.91,{z:.66}),U('waste',-3.73,-1.92,.31,.93,{z:1.0}),F5(-4.72,{z:1.0,tag:.05}),U('box',-5.03,-4.74,.28,.76,{z:.93,d:.45}),
    G(9.05),U('stirrup',9.56,9.80,.42,.86),U('cock',9.90,9.98,.55,.80),G(-9.41,{plate:0})],
   [U('hitch',-9.655,-8.955,.342,.745,{z:1.105}),E(-4.77),K(-4.46,-3.66),U('waste',-2.0,-1.09,.28,.75,{seam:1}),X(-1.07,{hole:[.44,.99]}),U('loop',-.40,.20,.60,.86),J(.45,{hole:[.435,.955]}),M(2.11),S(2.70),N(4.24,{hole:[.408,.975]}),E(5.21),
    U('stirrup',9.62,9.86,.42,.86)]],
 4:[[...driveLeft,G(9.05),U('stirrup',9.56,9.80,.42,.86),U('box',9.84,10.16,.33,.78,{z:.88,d:.4,latch:[0]}),G(-9.47,{plate:0})],
   [J(-4.55,{hole:[.388,.945]}),U('valves',-3.18,-2.90,.52,.84),M(-2.80,{hole:[.345,.985]}),U('blower',-2.02,-1.52,.30,.80),reactors(-1.50),fans(.88),fuse(2.82),cooler(3.28),E(5.20),X(9.20,{cut:0,d:.43,hole:[.383,.97]}),U('stirrup',9.70,9.92,.42,.86)]],
 5:[[LE(4.74),U('box',4.17,4.72,.29,.74,{strap:[-.17,.17]}),slim(3.33,.76),U('inverter',-.64,2.90,.24,.77,{z:1.06,d:.78}),duct(-3.84),F5(-4.85,{tag:.20}),LE(-5.46),G(9.09),U('stirrup',9.56,9.80,.42,.86),
    G(-9.46),U('brakepipe',-10.2,-9.55,.27,.64)],
   [U('hitch',-9.660,-8.960,.342,.745,{z:1.105}),E(-4.83),K(-4.50,-3.72),J(-3.55,{hole:[.428,.95]}),M(-1.83,{hole:[.348,.965]}),N(-.72,{flask:1,hole:[.408,.99]}),X(.07),S(.71),U('air',2.72,4.40,.25,.85),U('tank',4.56,5.03,.36,.82),E(5.20),
    U('box',9.05,9.37,.34,.82,{bolts:1,card:[0,.09,.26,.055]}),U('stirrup',9.44,9.66,.42,.86),U('box',9.66,10.15,.25,.725,{d:.31,top:1,flat:[-.17,.15],strap:[-.17,.15],latch:[-.17,.15],hole:[.33,.988]})]],
 6:[[...driveLeft,G(9.08),U('box',9.84,10.16,.31,.75,{z:.88,d:.4,latch:[0]}),U('stirrup',-9.12,-8.90,.42,.86)],
   [J(-4.49,{hole:[.413,.985]}),U('valves',-3.22,-2.92,.52,.84),M(-2.77,{cut:.07}),X(-2.12,{cut:.12}),reactors(-1.45),U('box',.29,.98,.29,.665,{z:1.09,pale:1,bolts:1,plate:[0,-.05,.10,.09],hat:1}),fans(.985),fuse(2.86),cooler(3.32),E(5.25),
    X(9.37,{cut:0,d:.43}),U('stirrup',9.86,10.08,.42,.86)]]
};

// ---------------------------------------------------------------- fittings
const lin=v=>((v/255+.055)/1.055)**2.4,DUST={r:lin(0x82),g:lin(0x72),b:lin(0x5e)};
function coat(g,k,plain=true){g.soil=k;g.dust=DUST;g.plain=plain;g.shade=true;g.grime=GRIME;}
function strap(g,x,y,Z,s){
  g.box('box',x,y-.092,Z+.010*s,.026,.135,.012,.003,1.08);g.box('soot',x-.004,y-.018,Z+.016*s,.034,.034,.028,.004);
  g.pin('soot',s,x,y-.150,Z+.010*s,.011,.010,6);
}
function grip(g,x,y,Z,s,h=.11,c='edge'){const d=.036*s;g.wire(c,[[x,y+h/2,Z],[x,y+h/2,Z+d],[x,y-h/2,Z+d],[x,y-h/2,Z]],.0068,5);}
function flatGrip(g,x,y,Z,s){
  g.box('soot',x,y,Z+.004*s,.040,.128,.006);g.box('box',x,y,Z+.036*s,.030,.124,.008,.002,.9);
  for(const i of pm)g.box('box',x,y+i*.055,Z+.018*s,.030,.012,.036,0,.95);
}
function latch(g,x,y,Z,s){g.pin('box',s,x,y,Z+.002*s,.022,.007,9);g.box('soot',x,y,Z+.013*s,.034,.011,.010);}
function disc(g,x,y,Z,s){g.pin('box',s,x,y,Z,.040,.006,14);g.pin('soot',s,x,y,Z+.006*s,.031,.0015,14);g.box('edge',x,y,Z+.012*s,.050,.012,.010,.002);g.pin('edge',s,x,y,Z+.008*s,.012,.012,8);}
function bolt(g,x,y,Z,s){g.pin('sole',s,x,y,Z,.0085,.006,6);}
function field(g,x,y,Z,s,w,h){g.box('cardGrey',x,y,Z+.0025*s,w,h,.005);}
/** Hand hole in the end plate of a box, about .07 across by .13 high, with a turned lip towards the front. */
function handHole(g,x,y,z,s){
  g.box('soot',x+.0015,y,s*(z-.042),.004,.132,.064);g.box('box',x+.009,y,s*z,.018,.145,.020,0,1.18);
}
/** Slats with real gaps: pitch and depth in metres. */
function slats(g,x,y,Z,s,w,h,n,c='box',open=.52){
  const p=h/n;g.box('soot',x,y,Z-.030*s,w,h,.006);
  for(let i=0;i<n;i++){
    const v=y+h/2-(i+.5)*p,t=p*open;
    if(g.near){
      g.face(c,[[x-w/2,v+t*.75,Z-.022*s],[x+w/2,v+t*.75,Z-.022*s],[x+w/2,v-t*.1,Z+.002*s],[x-w/2,v-t*.1,Z+.002*s]],[0,1,s],1.05);
      g.face(c,[[x-w/2,v-t*.1,Z+.002*s],[x+w/2,v-t*.1,Z+.002*s],[x+w/2,v-t*.5,Z+.002*s],[x-w/2,v-t*.5,Z+.002*s]],[0,0,s]);
      g.face(c,[[x-w/2,v-t*.5,Z+.002*s],[x+w/2,v-t*.5,Z+.002*s],[x+w/2,v+t*.2,Z-.022*s],[x-w/2,v+t*.2,Z-.022*s]],[0,-1,-s],.7);
    }else g.box(c,x,v,Z-.012*s,w,t,.022);
  }
}
function rim(g,x,y,Z,s,w,h,b=.03,c='box',d=.014){
  for(const i of pm){g.box(c,x+i*(w/2+b/2),y,Z+d*.5*s,b,h+2*b,d,.003,1.05);g.box(c,x,y+i*(h/2+b/2),Z+d*.5*s,w,b,d,.003,1.03);}
}
/** Prism of a z-y section between two stations. */
function prism(g,c,zy,x0,x1,t=1){
  const n=zy.length,cz=zy.reduce((a,p)=>a+p[0],0)/n,cy=zy.reduce((a,p)=>a+p[1],0)/n;
  zy.forEach((p,i)=>{const q=zy[(i+1)%n];g.face(c,[[x0,p[1],p[0]],[x1,p[1],p[0]],[x1,q[1],q[0]],[x0,q[1],q[0]]],[0,(p[1]+q[1])/2-cy,(p[0]+q[0])/2-cz],t);});
  for(const [x,d] of [[x0,-1],[x1,1]])g.face(c,zy.map(([z,y])=>[x,y,z]),[d,0,0],t*.97);
}
function hang(g,u,s,n=2){
  if(u.hi>.90)return;
  const w=u.b-u.a-(u.step?.27:0),back=Math.min(.17,u.d*.55);for(let i=0;i<n;i++){
    const x=u.a+w*(n===1?.5:.14+.72*i/(n-1));
    g.box('sole',x,(u.hi+.965)/2,s*(u.z-back),.05,.965-u.hi,.055,.005);
    if(g.near){g.box('sole',x,u.hi+.012,s*(u.z-back),.095,.016,.10);g.pin('pin',1,x+.030,u.hi+.028,s*(u.z-back)-.004,.010,.008,6);}
  }
}

// ---------------------------------------------------------------- families
const kinds={
 box(g,u,s,Z,x,y,w,h){
  const c=u.pale?'boxPale':'box',zc=s*(u.z-u.d/2),k=1+.05*Math.sin(u.a*7+u.b*3);
  let xy=null;
  if(u.cut>0)xy=[[u.a,u.lo],[u.b,u.lo],[u.b,u.hi-u.cut],[u.b-u.cut*1.35,u.hi],[u.a,u.hi]];
  if(u.cut<0)xy=[[u.a,u.lo],[u.b,u.lo],[u.b,u.hi],[u.a-u.cut*1.5,u.hi],[u.a,u.hi+u.cut]];
  if(u.step)xy=[[u.a,u.lo],[u.b-.11,u.lo],[u.b-.10,.35],[u.b,.375],[u.b,.625],[u.b-.18,.725],[u.b-.27,u.hi],[u.a,u.hi]];
  // Car 1: the stepped outline is only a thin cover; the box behind it is square and ends .27 short of it (photo 34).
  if(u.step){g.plate(c,xy,s*(u.z-.012),.024,k);g.box(c,u.a+(w-.27)/2,y,s*(u.z-.020-u.d/2),w-.27,h-.012,u.d,.010,k*.98);}
  else if(xy)g.plate(c,xy,zc,u.d,k);else g.box(c,x,y,zc,w,h,u.d,.012,k);
  if(!g.mid)return;
  // Lid: the door stands a few millimetres off the shell inside a narrow rim.
  const m=u.rim?.045:.016,top=u.top?.045:.014;
  if(!xy)g.box(c,x-(u.rim?.016:0),y-(top-.014)/2,Z+.004*s,w-m*1.3,h-top-.016,.010,.004,k*1.03);
  if(u.top)g.box(c,x-(xy&&u.cut>0?u.cut*.6:0),u.hi-.020,Z+.007*s,w-.012-(xy&&u.cut>0?u.cut*1.3:0),.012,.016,0,.86);
  if(u.rail){
    g.box(c,x+.05,u.lo-.018,Z-.020*s,w-.10,.014,.05,.003,1.02);g.box(c,x+.05,u.lo-.044,Z-.030*s,w-.10,.012,.06,.003,.9);
    if(g.near)for(const i of [-.44,-.15,.15,.44])g.box(c,x+.05+i*w*.97,u.lo-.026,Z-.02*s,.022,.050,.05,.003);
  }
  if(u.card)field(g,x+u.card[0],y+u.card[1],Z+.009*s,s,u.card[2],u.card[3]);
  if(u.plate)g.box(c,x+u.plate[0],y+u.plate[1]+.05,Z+.011*s,u.plate[2],u.plate[3],.006,.002,1.07);
  for(const v of u.flat||[])if(g.near)flatGrip(g,x+v,y+(u.small?-.05:.035),Z+.008*s,s);else g.box('rustbox',x+v,y+(u.small?-.05:.035),Z+.024*s,.032,.124,.03);
  for(const v of u.big||[]){if(g.near)grip(g,x+v,y-.03,Z+.008*s,s,.19);else g.box('rustbox',x+v,y-.03,Z+.028*s,.014,.19,.014);}
  if(u.tag!==undefined)g.box('light',x+u.tag,.70,s*1.205,.18,.045,.012,.003,.92),g.box('sole',x+u.tag,.813,s*1.19,.03,.197,.012);
  if(u.hat){g.box('boxPale',u.a+.07,u.hi+.06,Z-.10*s,.24,.085,.16,.008,1.05);g.box('sole',u.a+.36,u.hi+.045,Z-.14*s,.30,.07,.10,.006);}
  if(u.fins)for(let i=0;i<(g.near?9:4);i++)g.box('soot',x-w/2+(i+.5)*w/(g.near?9:4),u.hi+.026,s*(u.z-.19),.006,.044,.28);
  if(!g.near)return;
  for(const v of u.strap||[])strap(g,x+v,u.hi-(u.top?.0:.004),Z+.008*s,s);
  for(const v of u.grip||[])grip(g,x+v,y-.035,Z+.008*s,s);
  for(const v of u.latch||[])latch(g,x+v,u.lo+.048,Z+.007*s,s);
  for(const v of u.disc||[])disc(g,x+v,u.hi-.105,Z+.008*s,s);
  if(u.bolts)for(const i of pm){for(const j of [-1,0,1])bolt(g,x+i*(w/2-.030),y+j*(h/2-.040),Z+.007*s,s);if(w>.36)bolt(g,x,y+i*(h/2-.035),Z+.007*s,s);}
  if(u.knob){g.box('soot',x-.04,u.hi-.03,Z+.012*s,.05,.05,.03,.006);g.pin('rustbox',s,x-.04,u.hi-.075,Z+.006*s,.014,.030,8);latch(g,x-.02,u.lo+.055,Z+.003*s,s);}
  if(u.flask){const X=u.b-.105;g.box('boxPale',X,.715,s*(u.z+.055),.085,.085,.05,.006,1.12);for(const i of pm)g.box('soot',X+i*.052,.712,s*(u.z+.045),.018,.125,.09,.004);g.box('soot',X,.658,s*(u.z+.045),.122,.018,.09,.004);
    // Dark hoses beside it, from the floor down to the near face of the next box (photo 37).
    for(const [i,c] of ['hoseDark','hoseGrey','hoseDark'].entries())g.cable(c,[[u.b+.022+i*.058,.915,s*(.99+i*.01)],[u.b+.028+i*.060,.790,s*1.04],[u.b+.036+i*.058,.670,s*1.05],[u.b+.100+i*.050,.590-i*.012,s*1.02],[u.b+.300,.565-i*.028,s*(.93-i*.03)]],.012,6);}
  if(u.hole)handHole(g,u.b-(u.step?.27:0),...u.hole,s);
 },
 /** Three open-fronted louvred units on twin-shed insulators (right side of the motor cars). */
 reactors(g,u,s,Z){
  const w=.548;
  for(let i=0;i<3;i++){
    const x=u.a+w/2+i*.591,y=(u.lo+u.hi)/2,h=u.hi-u.lo;
    g.box('box',x,y,s*(u.z-.30),w,h,.60,.010);
    if(!g.mid)continue;
    rim(g,x,.435,Z,s,.33,.20,.026);slats(g,x,.435,Z+.012*s,s,.33,.20,g.near?9:5,'copperDust',.62);
    g.box('box',x,.585,Z+.006*s,w-.03,.075,.012,.003,1.04);g.box('soot',x-.02,.605,Z+.014*s,.042,.062,.016,.004);
    if(g.near){for(const j of pm){flatGrip(g,x+j*.215,.47,Z+.002*s,s);for(const k of [.325,.575])g.pin('sole',s,x+j*.235,k,Z+.010*s,.017,.008,8);}}
    // Insulators: 75 mm, two sheds each, white porcelain in every photograph.
    for(const j of pm){
      const X=x+j*.212,zq=s*(u.z-.12);
      g.turn('porcelain',[X,.655,zq],[0,1,0],[[-.017,.016],[.060,.018],[.068,.046],[.086,.043],[.094,.020],[.122,.020],[.130,.046],[.148,.043],[.156,.020],[.20,.018],[.215,0]],g.near?16:8);
      g.box('sole',X,.885,zq,.075,.045,.06);
    }
  }
  g.box('box',(u.a+u.b)/2,.600,s*.30,u.b-u.a-.02,.61,.30,.010,.92);
  g.box('sole',(u.a+u.b)/2,.925,s*(u.z-.29),u.b-u.a+.04,.045,.44,.004);
 },
 cooler(g,u,s,Z,x,y,w,h){
  g.box('box',x,y,s*(u.z-u.d/2),w,h,u.d,.014);
  if(!g.mid)return;
  g.box('box',x+.02,.63,Z+.004*s,.50,.27,.010,.003,1.05);field(g,x+.01,.785,Z+.010*s,s,.25,.052);
  g.box('sole',x+.03,.690,Z+.012*s,.052,.052,.008,.002);
  if(g.near){for(const i of pm){for(const v of [.27,.50,.785])bolt(g,x+i*.765,v,Z+.003*s,s);for(const v of [.265,.80])for(const j of pm)bolt(g,x+i*.515+j*.20,v,Z+.004*s,s);}}
  // Finned end towards the near bogie, seen edge-on past the cooling-air case.
  g.box('sole',u.b+.03,y,s*(u.z-.36),.05,h-.03,.42,.004);
  for(let i=0;i<(g.near?14:6);i++)g.box('soot',u.b+.066,y,s*(u.z-.17-.38*(i+.5)/(g.near?14:6)),.026,h-.09,.010);
 },
 fans(g,u,s){ // Deep case behind; the two framed intakes and their meshes come from screens.js.
  const x=(u.a+u.b)/2;g.box('sole',x,.555,s*.50,u.b-u.a,.52,.55,.012);if(!g.mid)return;for(const i of pm)g.box('sole',x+i*.42,.865,s*.70,.05,.12,.055,.005);
  // Short duct with the small screen, standing about 9 cm proud of the tall one; wall with cut corners set back behind both.
  g.box('box',x-.35,.480,s*.915,.235,.185,.30,.006,.82);g.box('box',x,.560,s*.855,.275,.46,.25,.006,.82);
  g.plate('sole',[[u.a-.60,.30],[u.a-.60,.71],[u.a-.30,.80],[u.a+.02,.775],[u.a+.02,.30]],s*.70,.06,.9);g.box('soot',x-.185,.472,s*.803,.06,.145,.068);
  // Set-back wall with upright ribs and a field of light studs beside the fuse box.
  g.box('box',x+.40,.545,s*.80,.50,.50,.16,.006,.72);
  if(g.near){for(let i=0;i<5;i++)g.box('box',x+.19+i*.042,.545,s*.888,.012,.46,.018,0,.8);
    for(let i=0;i<4;i++)for(let j=0;j<8;j++)g.pin('stud',s,x+.475+i*.052+(j%2)*.026,.40+j*.042,s*.88,.010,.010,5);}
 },
 cover(g,u,s){ // Smooth proud cover with a sloping underside; the case behind it is lower and set back.
  const z=u.z;prism(g,'box',[[s*.50,.80],[s*z,.80],[s*z,.40],[s*(z-.15),.255],[s*.50,.255]],u.a,u.b,1.02);
  if(!g.mid)return;
  g.box('box',(u.a+u.b)/2,.60,s*(z+.002),u.b-u.a-.03,.38,.006,.002,1.05);
  g.box('sole',(u.a+u.b)/2-.10,.325,s*(z-.075),.028,.012,.20);
  if(g.near)g.wire('pin',[[u.a+.62,.262,s*(z-.17)],[u.a+.60,.335,s*(z-.075)],[u.a+.56,.40,s*(z-.01)]],.007,5);
 },
 bay(g,u,s,Z,x){
  g.box('box',x,.505,s*(u.z-u.d/2),u.b-u.a,.39,u.d,.010,.96);if(!g.mid)return;
  slats(g,x+.04,.565,Z+.012*s,s,.11,.17,3);rim(g,x+.04,.565,Z,s,.11,.17,.016);
  g.box('box',x-.02,.285,s*(u.z+.02),u.b-u.a-.12,.05,.16,.005);
  if(g.near)for(const i of pm){latch(g,x+i*.13-.05,.285,s*(u.z+.10),s);}
 },
 /** Long case with two louvred outlets and a wide lid between them (left side, cars 1-6 except the inverter side). */
 duct(g,u,s,Z){
  const L=u.b-u.a,x=(u.a+u.b)/2,y=(u.lo+u.hi)/2,h=u.hi-u.lo;
  g.box('box',x,y,s*(u.z-u.d/2-.01),L,h,u.d-.02,.012);if(!g.mid){for(const i of pm)g.box('sole',x+i*1.0,.51,Z+.01*s,.47,.40,.03);return;}
  g.box('box',x,y,Z-.002*s,1.13,h-.012,.018,.004,1.03);
  g.box('cardGrey',x+.04,y+.055,Z+.0085*s,.115,.05,.004);
  for(const i of pm){
    const c=x+i*1.0;
    for(const j of pm){g.box('box',c+j*.263,y,Z+.018*s,.055,h-.05,.055,.008,1.03);g.box('box',c+j*.330,y-.012,Z+.004*s,.07,h-.03,.020,.004);}
    slats(g,c,.515,Z+.040*s,s,.47,.43,7,'boxPale',.44);
    g.box('box',c,.75,Z+.016*s,.47,.035,.05,.004);g.box('box',c,.285,Z+.016*s,.47,.03,.05,.004);
    g.box('box',x+i*1.435,y,Z-.002*s,.19,h-.012,.018,.004,1.02);
    if(g.near){for(const v of [.29,.51,.73])bolt(g,c-i*.335,v,Z+.014*s,s);for(const v of [.30,.74])bolt(g,x+i*.52,v,Z+.007*s,s);bolt(g,x+i*.0+i*.02,.27,Z+.007*s,s);}
  }
 },
 slim(g,u,s,Z,x,y,w,h){
  g.box('box',x,y,s*(u.z-u.d/2),w,h,u.d,.010);if(!g.mid)return;
  slats(g,x+.02,y-.04,Z+.012*s,s,.115,h-.14,g.near?10:6,'boxPale',.55);
  for(const i of pm)g.box('box',x+.02+i*.070,y-.04,Z+.008*s,.022,h-.12,.018,.003,1.04);
 },
 inverter(g,u,s,Z){ // Static converter (SIV) length of the trailer cars: lids 1.76, .47, .98 and .33 m wide.
  const L=u.b-u.a,x=(u.a+u.b)/2,y=(u.lo+u.hi)/2,h=u.hi-u.lo;g.box('box',x,y,s*(u.z-u.d/2),L,h,u.d,.012);if(!g.mid)return;
  let e=u.b;for(const [w,ls] of [[.24,[]],[1.52,[]],[.47,[.04,.43]],[.98,[.18,.48,.80]],[.33,[.05,.25]]]){
    g.box('box',e-w/2,y,Z+.004*s,w-.014,h-.02,.012,.004,1.0+.03*Math.sin(e*5));
    if(g.near)for(const v of ls)latch(g,e-v,u.lo+.035,Z+.009*s,s);
    e-=w;
  }
  field(g,u.b-2.46,y+.02,Z+.010*s,s,.16,.05);
 },
 waste(g,u,s,Z){ // Water tank with sloping sides beside the lavatory end of car 3.
  const f=s<0?.17:-.17,zc=s*(u.z-.40);
  const a=s>0?[[u.a+.17,u.hi],[u.b,u.hi],[u.b,u.lo],[u.a,u.lo+.01],[u.a+.12,.62]]:[[u.a+.23,u.hi],[u.b-.23,u.hi],[u.b,u.lo],[u.a,u.lo]];
  g.plate('box',a,zc,.80);if(!g.mid)return;
  g.box('soot',(u.a+u.b)/2+(s>0?.06:0),.405,Z+.002*s,(u.b-u.a)-(s>0?.22:.35),.007,.006);
  g.box('box',(u.a+u.b)/2+(s>0?.05:0),u.lo-.004,Z-.02*s,(u.b-u.a)-.25,.014,.10,.003,1.12);
  if(g.near)for(const i of pm)bolt(g,(u.a+u.b)/2+i*.27,u.lo+.055,Z,s);
 },
 vessel(g,u,s){
  const x=(u.a+u.b)/2,d=(u.b-u.a)/2,r=.195,v=[x,.713,s*u.z];g.plain=false;
  g.turn('box',v,[1,0,0],[[-d,0],[-d,r*.42],[-d+.017,r*.8],[-d+.065,r],[d-.065,r],[d-.017,r*.8],[d,r*.42],[d,0]],g.near?22:g.mid?12:8);if(!g.mid)return;
  for(const i of pm){g.turn('sole',v,[1,0,0],[[i*.48-.021,r-.003],[i*.48-.02,r+.009],[i*.48+.02,r+.009],[i*.48+.02,r-.003]],g.near?16:10);g.box('sole',x+i*.48,.935,s*u.z,.043,.10,.30);}
  if(g.near){g.rod('sole',[x,.535,s*u.z],[x,.47,s*u.z],.03,7);for(const i of pm)g.rod('sole',[x+i*d,.713,s*u.z],[x+i*(d+.03),.713,s*u.z],.036,8);}
 },
 tank(g,u,s){ // Main reservoir lying across the car; its dished end faces the platform.
  const x=(u.a+u.b)/2,y=(u.lo+u.hi)/2,r=.232,n=g.near?28:g.mid?16:10;g.plain=false;
  g.turn('box',[x,y,s*.12],[0,0,s],[[0,0],[0,r*.8],[.05,r],[.86,r],[.905,r*.965],[.94,r*.82],[.962,r*.52],[.968,0]],n,1.02);if(!g.mid)return;
  for(const z of [.36,.86]){g.turn('sole',[x,y,s*z],[0,0,1],[[-.022,r-.002],[-.02,r+.010],[.02,r+.010],[.022,r-.002]],n);g.box('sole',x,.895,s*z,.09,.14,.044);}
  g.rod('soot',[x-.075,y+.005,s*1.075],[x-.075,y+.005,s*1.125],.034,10);g.rod('sole',[x-.075,y+.005,s*1.10],[x-.25,y+.015,s*1.10],.020,8);
  g.rod('hoseGrey',[x-.25,y+.015,s*1.10],[x-.25,.93,s*1.08],.016,7);
  if(g.near){g.box('sole',x-.25,y+.02,s*1.10,.05,.07,.05,.012);g.rod('box',[x-.12,.74,s*1.04],[x-.10,.93,s*.99],.032,9);g.rod('sole',[x,y-r+.01,s*.7],[x,y-r-.05,s*.7],.018,7);}
 },
 /** Scroll compressor set: drying tower, open rack, compressor and motor, control valves. Photographs 34 and 37. */
 air(g,u,s){
  const X=v=>u.a+v,P=(x,y,z)=>[X(x),y,s*z];g.plain=false;
  g.box('sole',X(.86),.905,s*.72,1.66,.06,.74,.010);g.box('sole',X(.90),.365,s*.72,1.10,.045,.62,.006);
  g.rod('box',P(1.27,.585,.90),P(1.62,.585,.90),.128,g.mid?18:8,.128,true,.72);g.box('box',X(1.10),.56,s*.93,.17,.25,.26,.018);
  g.rod('dryer',P(.26,.40,1.0),P(.26,.69,1.0),.075,g.mid?18:8);
  if(!g.mid)return;
  g.box('sole',X(.26),.325,s*1.0,.17,.15,.17,.014,.95);g.turn('sole',P(.26,.69,1.0),[0,1,0],[[0,.085],[.018,.088],[.05,.062],[.13,.058],[.14,.04],[.215,.04]],14);
  g.rod('sole',P(.26,.745,1.0),P(.36,.735,1.01),.042,10);g.rod('box',P(.36,.735,1.01),P(.78,.785,1.0),.021,8,.021,true,1.1);
  for(const x of [.14,.47])g.box('sole',X(x),.60,s*1.02,.026,.52,.03,.004);g.box('box',X(.72),.375,s*1.02,.52,.030,.035,.004);g.box('soot',X(.74),.57,s*.78,.44,.36,.02);
  // Scroll head: a dished snout towards the drying tower, throat and flange, inlet box above.
  g.turn('box',P(1.00,.60,.93),[-1,0,0],[[0,.128],[.05,.128],[.10,.112],[.145,.075],[.16,.02],[.16,0]],18,1.05);
  g.turn('box',P(1.00,.60,.93),[1,0,0],[[-.012,.14],[.02,.14],[.02,.12]],18);
  g.box('box',X(1.03),.765,s*.93,.18,.14,.22,.012,.95);g.box('sole',X(1.09),.345,s*.96,.22,.13,.20,.012,1.1);g.box('box',X(1.02),.30,s*1.0,.05,.11,.05,.004);
  g.box('box',X(1.19),.65,s*1.062,.10,.014,.006,.001,1.3);
  for(const q of [1.30,1.365,1.43,1.495,1.56])g.rod('sole',P(q,.585,.90),P(q+.012,.585,.90),.136,g.near?18:10);
  g.box('box',X(1.46),.755,s*.94,.11,.10,.12,.008,.95);g.box('soot',X(1.46),.735,s*1.002,.022,.038,.006);
  g.rod('soot',P(1.42,.385,.86),P(1.60,.385,.86),.068,10);
  if(!g.near)return;
  for(let i=0;i<8;i++){const a=i*.785;g.pin('sole',s,X(1.10)+Math.cos(a)*.062,.56+Math.sin(a)*.085,s*1.06,.009,.012,6);}
  g.cable('hoseGrey',[P(.40,.70,1.05),P(.49,.52,1.05),P(.46,.36,1.03),P(.40,.29,1.0)],.012,6);g.cable('rub',[P(.86,.60,1.02),P(.88,.45,1.05),P(1.0,.36,1.05)],.011,6);
  g.cable('hoseGrey',[P(1.17,.92,.99),P(1.21,.835,1.02),P(1.33,.80,1.05),P(1.43,.745,1.02),P(1.45,.735,.98)],.012,6);for(const x of [.14,.47,.95,1.5])g.box('sole',X(x),.86,s*1.0,.05,.09,.05);
 },
 blower(g,u,s){ // Round housing, delivery pipe towards the louvred units and a hose bend.
  const P=(x,y,z)=>[u.a+x,y,s*z];g.plain=false;g.rod('sole',P(.05,.58,.72),P(.40,.58,.72),.145,g.mid?16:8);if(!g.mid)return;
  g.rod('box',P(.10,.755,.98),P(.52,.775,.98),.015,8,.015,true,1.1);g.rod('box',P(.02,.72,1.0),P(.16,.81,.98),.013,7);g.box('sole',u.a+.12,.72,s*.95,.14,.11,.12,.010);
  g.box('sole',u.a+.12,.845,s*.95,.030,.15,.030);g.cable('hoseGrey',[P(.02,.725,1.0),P(.01,.60,1.02),P(.05,.50,1.03),P(.17,.44,1.03),P(.29,.44,.96),P(.33,.48,.81)],.013,6);g.cable('sole',[P(.12,.35,.94),P(.36,.32,.98),P(.50,.36,1.0),P(.54,.45,.98)],.036,10);
  if(g.near)for(const x of [.12,.30])g.box('sole',u.a+x,.84,s*.80,.045,.22,.06);
 },
 valves(g,u,s){
  const P=(x,y,z)=>[u.a+x,y,s*z],w=u.b-u.a;g.plain=false;g.box('sole',(u.a+u.b)/2,.80,s*.86,w,.09,.16,.008);if(!g.mid)return;
  g.box('box',u.a+w*.32,.735,s*.98,.10,.13,.10,.012,.95);g.rod('box',P(w*.75,.755,.96),P(w*.75,.66,.96),.036,10);
  g.cable('hoseGrey',[P(.02,.83,1.0),P(.01,.70,1.04),P(.07,.60,1.05),P(w*.75,.545,1.03),P(w+.12,.51,.98)],.013,6);g.cable('hoseGrey',[P(w*.4,.83,.98),P(w*.46,.68,1.02),P(w*.85,.62,1.0),P(w+.06,.80,.95)],.011,6);
  if(g.near){g.box('soot',u.a+w*.75,.775,s*.97,.026,.085,.05);g.pin('sole',s,u.a+w*.32,.74,s*1.03,.022,.02,8);}
 },
 /** Between two boxes of car 3 (photo 38): dark pipes from the floor, one pale hose in a U up to a cock, a small case beside it. */
 loop(g,u,s){
  const P=(x,y,z)=>[u.a+x,y,s*(z+.055)];g.plain=false;g.box('sole',u.a+.455,.722,s*1.0,.240,.066,.120,.006);for(const x of [.38,.53])g.box('sole',u.a+x,.830,s*1.0,.026,.165,.030);
  if(!g.mid)return;
  g.box('sole',u.a+.10,.818,s*1.035,.200,.016,.040,.003);for(const x of [.020,.070,.125])g.rod('hoseGrey',P(x,.915,.985),P(x,.735,.990),.012,7);g.rod('box',P(.180,.915,.985),P(.180,.750,.985),.013,7);
  g.rod('sole',P(.315,.915,.990),P(.315,.770,.995),.011,7);g.rod('cast',P(.315,.822,.995),P(.315,.772,.995),.022,10);
  g.cable('hoseGrey',[P(.070,.745,.990),P(.082,.690,1.000),P(.110,.638,1.010),P(.160,.612,1.015),P(.215,.624,1.012),P(.268,.672,1.005),P(.300,.728,.998),P(.313,.785,.995)],.0088,7,g.near?26:12);
  g.rod('belt',P(.070,.760,.990),P(.074,.722,.993),.0155,8);g.box('box',u.a+.325,.722,s*1.03,.030,.090,.030,.004);
 },
 desk(g,u,s,Z,x,y){ // Two-part cabinet beside the Nagano end of car 2 (A5, 2026): small upper door, wide lower door with two long bars.
  const w=u.b-u.a,mid=u.lo+.315,r=u.a+.375;
  g.box('box',x,(u.lo+mid)/2,s*(u.z-.31),w,mid-u.lo,.62,.012);g.box('box',(u.a+r)/2,(mid+u.hi)/2,s*(u.z-.33),r-u.a,u.hi-mid,.58,.010,.98);
  if(!g.mid)return;
  const door=(x0,x1,y0,y1,z)=>{ // Pressed frame, a shadow gap and the raised leaf with cut corners.
   const cx=(x0+x1)/2,cy=(y0+y1)/2;rim(g,cx,cy,z,s,x1-x0,y1-y0,.022,'box',.016);g.box('soot',cx,cy,z+.001*s,x1-x0,y1-y0,.003);
   const a=x0+.012,b=x1-.012,c=y0+.012,d=y1-.012,k=.030;g.plate('box',[[a+k,c],[b-k,c],[b,c+k],[b,d-k],[b-k,d],[a+k,d],[a,d-k],[a,c+k]],z+.006*s,.012,1.08);};
  door(u.a+.030,r-.040,mid+.022,u.hi-.030,s*(u.z-.040));door(u.a+.030,u.b-.030,u.lo+.030,mid-.030,Z);
  field(g,x+.02,(u.lo+mid)/2-.012,Z+.013*s,s,.135,.085);
  for(const [i,v] of [[-1,u.a+.115],[1,u.b-.180]]){
   // Bar handle: about .22 high on two blocks, its hinge strap reaches over the edge of the door.
   g.box('soot',v-.020,.405,Z+.013*s,.018,.170,.003);
   for(const e of pm)g.box('box',v,.405+e*.105,Z+.024*s,.044,.026,.026,.004,1.05);
   if(g.near)g.rod('edge',[v,.300,Z+.036*s],[v,.510,Z+.036*s],.0085,8);else g.box('edge',v,.405,Z+.036*s,.016,.21,.014);
   if(g.near){g.pin('box',s,i<0?u.a+.060:u.b-.100,.410,Z+.012*s,.034,.004,14);g.pin('soot',s,i<0?u.a+.060:u.b-.100,.410,Z+.016*s,.010,.002,8);}
  }
  for(const v of [u.a+.115,u.b-.125]){g.box('box',v,mid+.012,Z+.008*s,.026,.100,.014,.003,1.04);if(g.near)g.box('edge',v,mid-.034,Z+.016*s,.040,.022,.016,.003);}
  g.box('soot',u.a+.108,.690,s*(u.z-.024),.036,.052,.004);g.box('box',u.a+.122,.686,s*(u.z-.016),.012,.062,.016,.002);
  // Seam pipe between this cabinet and the plain box beside it.
  g.rod('box',[u.a-.012,u.lo+.02,Z-.006*s],[u.a-.012,u.hi-.01,Z-.006*s],.011,g.near?8:5);
  handHole(g,u.b,.410,u.z-.13,s); // photo 36
 },
 hitch(g,u,s,Z,x,y,w,h){ // Tank with a round bolted hand-hole cover beside the Nagoya bogie, cars 1, 3 and 5 (lavatory cars).
  // Position from two photographs of A5 taken from different sides of the joint (33 and 37, 35 and 38), about 3 cm.
  const lo=u.lo-.088,zi=s*(u.z-.110),zb=s*(u.z-.46);
  g.box('box',x,y,s*(u.z-.24),w,h,.48,.008,1.02);
  // Hopper below: the outer and end faces lean inwards.
  g.face('box',[[u.a+.004,u.lo,Z-.003*s],[u.b-.004,u.lo,Z-.003*s],[u.b-.075,lo,zi],[u.a+.060,lo,zi]],[0,-.6,s],.90);
  g.face('box',[[u.a+.004,u.lo,Z-.003*s],[u.a+.060,lo,zi],[u.a+.060,lo,zb],[u.a+.004,u.lo,zb]],[-1,-.6,0],.90);
  g.face('box',[[u.b-.004,u.lo,Z-.003*s],[u.b-.075,lo,zi],[u.b-.075,lo,zb],[u.b-.004,u.lo,zb]],[1,-.6,0],.84);
  g.face('box',[[u.a+.060,lo,zi],[u.b-.075,lo,zi],[u.b-.075,lo,zb],[u.a+.060,lo,zb]],[0,-1,0],.76);
  g.face('box',[[u.a+.004,u.lo,zb],[u.b-.004,u.lo,zb],[u.b-.075,lo,zb],[u.a+.060,lo,zb]],[0,0,-s],.72);
  if(!g.mid)return;
  // Cover: flat ring with eight clamping pieces, a dished middle and an upright bar.
  const cx=u.a+.345,cy=u.lo+.248,n=g.near?32:14;
  g.turn('box',[cx,cy,Z],[0,0,s],[[0,.112],[.012,.112],[.018,.106],[.018,.072],[.007,.066],[.007,0]],n,1.05);
  if(g.near)for(let i=0;i<8;i++){const a=i*Math.PI/4,q=[-Math.sin(a)*.017,Math.cos(a)*.017],r=k=>[cx+k*Math.cos(a),cy+k*Math.sin(a)],[a0,a1]=r(.071),[b0,b1]=r(.107);
   g.plate('box',[[a0-q[0],a1-q[1]],[b0-q[0],b1-q[1]],[b0+q[0],b1+q[1]],[a0+q[0],a1+q[1]]],Z+.021*s,.012,.80);g.pin('sole',s,cx+.090*Math.cos(a),cy+.090*Math.sin(a),Z+.027*s,.0075,.007,6);}
  g.box('soot',cx,cy,Z+.009*s,.062,.112,.004,.002);g.box('box',cx,cy,Z+.024*s,.020,.112,.030,.004,.92);
  // Upright plate in front of the outer end, reaching from the top of the tank to the foot of the hopper.
  g.plate('box',[[u.a-.002,u.hi-.004],[u.a-.078,u.hi-.004],[u.a-.078,lo-.006],[u.a+.022,lo-.006],[u.a+.022,lo+.030],[u.a-.002,u.lo-.010]],Z-.012*s,.012,.98);
  // Pipe over the lid with a short branch into it; two drops along the end face, the front one held by a clip.
  const X=u.b+.015,y0=.806,k=g.near?12:7;
  g.wire('box',[[u.a+.475,y0,Z-.018*s],[u.b-.045,y0,Z-.018*s],[X-.006,y0,Z-.050*s],[X-.003,y0,Z-.095*s],[X,y0-.032,Z-.135*s],[X,.275,Z-.135*s]],.018,k);
  g.rod('box',[u.b-.063,u.hi-.004,Z-.018*s],[u.b-.063,y0,Z-.018*s],.018,k);g.rod('box',[X,u.lo-.018,Z-.014*s],[X,y0-.004,Z-.014*s],.0185,k);
  g.rod('box',[u.a+.452,y0,Z-.018*s],[u.a+.480,y0,Z-.018*s],.026,k);
  if(g.near){g.box('boxPale',X-.020,u.lo+.085,Z-.006*s,.062,.034,.044,.004);for(const i of [.03,w-.03])bolt(g,u.a+i,u.hi-.03,Z,s);}
 },
 /** Stirrup step below each passenger door beyond the bogies and below the crew door of car 6. */
 stirrup(g,u,s,Z,x){
  const z0=1.245,z1=1.20,w=u.b-u.a;
  for(const i of pm){g.face('box',[[x+i*w/2-.014,.910,s*z0],[x+i*w/2+.014,.910,s*z0],[x+i*w/2+.014,u.lo,s*z1],[x+i*w/2-.014,u.lo,s*z1]],[0,0,s]);
   prismLeg(g,x+i*w/2,s,z0,z1,u.lo);}
  g.box('box',x,u.lo+.004,s*(z1-.02),w+.02,.010,.055,.002,1.1);g.box('box',x,.735,s*(z0-.018),w,.010,.018,0,1.05);
 },
 cock(g,u,s){g.plain=false;const x=(u.a+u.b)/2;g.rod('box',[x,.915,s*1.02],[x,.66,s*1.02],.012,7);g.rod('gold',[x,.66,s*1.02],[x,.58,s*1.02],.021,9);if(g.near){g.box('gold',x+.02,.625,s*1.05,.06,.012,.02,.003);g.pin('gold',s,x,.625,s*1.03,.012,.03,7);}},
 brakepipe(g,u,s){ // Pipe run and hanging coupling head at the Nagoya end of car 5.
  g.plain=false;g.wire('box',[[u.b,.64,s*.98],[u.a+.05,.64,s*.98],[u.a,.60,s*.98],[u.a,u.lo,s*.98]],.017,g.near?8:5);if(!g.mid)return;
  for(const v of [.12,.45])g.box('sole',u.b-v,.79,s*.96,.028,.28,.03);g.turn('sole',[u.b-.30,.27,s*.92],[0,0,s],[[0,.050],[.0,.072],[.035,.072],[.035,.048],[.004,.046]],14);g.cable('rub',[[u.b-.30,.33,s*.93],[u.b-.27,.50,s*.94],[u.b-.20,.66,s*.92],[u.b-.18,.915,s*.87]],.018,7);
 }
};
function prismLeg(g,x,s,z0,z1,lo){const t=.010;for(const j of pm)g.face('box',[[x+j*.014,.910,s*z0],[x+j*.014,.910,s*(z0-t*3)],[x+j*.014,lo,s*(z1-t*3)],[x+j*.014,lo,s*z1]],[j,0,0],.95);
  g.face('box',[[x-.014,.910,s*(z0-t*3)],[x+.014,.910,s*(z0-t*3)],[x+.014,lo,s*(z1-t*3)],[x-.014,lo,s*(z1-t*3)]],[0,0,-s],.8);}
const NOHANG=new Set(['reactors','fans','air','tank','vessel','blower','valves','loop','stirrup','cock','brakepipe']);
export function drawUnits(g,no,side){
  const s=pm[side];
  for(const u of UNITS[no][side]){
    const w=u.b-u.a,h=u.hi-u.lo,x=(u.a+u.b)/2,y=(u.lo+u.hi)/2;
    coat(g,u.pale?.42:u.small||u.z<1?.80:.64);
    if(!kinds[u.kind])throw new Error('B/unknown unit '+u.kind);
    kinds[u.kind](g,u,s,s*u.z,x,y,w,h);
    coat(g,.86);if(!NOHANG.has(u.kind)&&g.mid)hang(g,u,s,w>2?4:w>.5?2:1);
  }
}
/** [family, centre, width] for the drawing tools, the overlap check and the fan meshes. */
export const inventory=no=>UNITS[no].map(l=>l.map(u=>[u.kind,(u.a+u.b)/2,u.b-u.a]));
