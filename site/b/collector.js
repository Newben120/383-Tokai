/** B • C-PS27: SC/IT single arm visible on cars 2/4/6.
 * Dimensions of the links, the projecting heel and the spring cassettes
 * are image-derived approximations. The sliding-strip envelope is computed
 * against the D/E display wire (not an analysis of pantograph forces). */
import {pm,put,label,stock,frame,clamp} from './shop.js';
import {sampleTrack} from '../e/track.js';
const BX=7.41,BY=3.735,HX=7.061,CLOSED=3.856,STRIP_PITCH=.229,TIP=.111;
export const LOWER=1.057,UPPER=1.407,DELTA_X=-.145,DELTA_Y=.056;
function contact(car,s,motion,pose){
  const k=motion?.k||0,b=motion?.bank||0,r=pose?.roll||0;
  const n=Math.floor(s/40),wire=(n%2===0?.125:-.125)*(1-2*(s/40-n));
  const w=sampleTrack(s,k,b,5,wire);
  const a=pose?.yaw||0,x=w.x-(pose?.x??car.x),y=w.y-(pose?.y||0),z=w.z-(pose?.z||0);
  const z1=Math.sin(a)*x+Math.cos(a)*z,y1=Math.cos(b)*y+Math.sin(b)*z1-car.pivotY,z2=-Math.sin(b)*y+Math.cos(b)*z1;
  return {x:Math.cos(a)*x-Math.sin(a)*z,y:Math.cos(r)*y1+Math.sin(r)*z2+car.pivotY,
    z:-Math.sin(r)*y1+Math.cos(r)*z2};
}
function wireAt(car,x,m,p){
  let s=car.x+x,w;
  for(let i=0;i<4;i++){w=contact(car,s,m,p);s+=x-w.x;}
  return w;
}
export function solveCollector(car,motion,pose,fraction){
  const t=clamp(fraction,0,1),a=wireAt(car,HX-STRIP_PITCH/2,motion,pose),b=wireAt(car,HX+STRIP_PITCH/2,motion,pose);
  const pitch=t*Math.atan2(b.y-a.y,STRIP_PITCH),target=(a.y+b.y)*.5-TIP/Math.cos(pitch);
  const bx=BX,by=BY,hx=HX,hy=CLOSED+(target-CLOSED)*t;
  const u=hx-bx,v=hy-by,d=Math.hypot(u,v);
  const alpha=Math.atan2(v,u)-Math.acos(clamp((d*d+LOWER**2-UPPER**2)/(2*d*LOWER),-1,1));
  const ex=bx+LOWER*Math.cos(alpha),ey=by+LOWER*Math.sin(alpha);
  const beta=Math.atan2(hy-ey,hx-ex),gamma=alpha,delta=Math.atan2(DELTA_Y,DELTA_X);
  return {bx,by,hx,hy,ex,ey,alpha,beta,gamma,delta,pitch,fx:bx+DELTA_X,fy:by+DELTA_Y,
    wireA:a,wireB:b,contact:t===1&&Math.max(Math.abs(a.z),Math.abs(b.z))<.654};
}
export function insulator(g,x,y,z,h=.244,r=.083){
  g.rod('iron',[x,y,z],[x,y+h,z],r*.59,g.mid?10:7);
  if(!g.mid){g.rod('pot',[x,y+h*.11,z],[x,y+h*.87,z],r*.89,7);return;}
  for(const d of [.054,.878])g.rod('edge',[x,y+h*d,z],[x,y+h*(d+.072),z],r*1.03,9);
  const pitch=h*.157;
  for(let i=0;i<5;i++){
    const yp=y+h*.12+i*pitch,a=r*(1-i*.025);
    g.turn('pot',[x,yp,z],[0,1,0],[[0,a*.48],[.004,a],[pitch*.35,a*1.016],[pitch*.72,a*.61],[pitch,a*.516]],g.near?16:9);
  }
}
function base(g){
  for(const s of pm){
    const z=s*.338;
    for(const i of pm){
      const x=7.48+i*.469;
      g.box('iron',x,3.371,z,.264,.047,.22,.005);
      g.box('sole',x,3.408,z,.174,.051,.176,.006);
      insulator(g,x,3.428,z,.198,.095);
      if(g.near)for(const j of pm)g.rod('pin',[x+.107*j,3.395,z],[x+.107*j,3.414,z],.014,6);
    }
    g.box('edge',7.469,3.665,z,1.241,.082,.095,.009);
    g.box('iron',BX,3.714,z,.247,.122,.073,.007);
    g.box('belt',7.726,3.698,.174*s,.572,.148,.133,.015);
    g.rod('iron',[7.478,3.768,.196*s],[7.91,3.768,.196*s],.061,g.near?12:7);
    if(g.mid)g.box('alum',7.707,3.763,.294*s,.539,.069,.051,.005);
    g.pin('iron',s,BX,BY,s*.174,.059,.235,12);
    if(g.near){
      g.pin('pin',s,BX,BY,s*.408,.027,.013,8);
      for(const x of [6.939,7.248,7.402,7.564,7.705,7.843,7.978])
        g.pin('pin',s,x,3.666,s*.387,.012,.012);
      // A spring and its fixed seats inside the side cassette.
      const pts=[];
      for(let i=0;i<=60;i++){
        const a=i*Math.PI*.34;
        pts.push([7.523+.314*i/60,3.762+.053*Math.cos(a),s*(.118+.053*Math.sin(a))]);
      }
      g.wire('oiled',pts,.009,5);
      g.cable('copper',[[7.012,3.593,s*.391],[7.183,3.508,s*.416],
        [7.38,3.511,s*.404],[7.479,3.627,s*.349]],.012,6);
    }
  }
  for(const x of [7.011,7.479,7.949])g.box('iron',x,3.663,0,.086,.077,.692,.009);
  g.box('edge',BX+DELTA_X,3.739,-.218,.089,.165,.067,.006);
  g.pin('plate',-1,BX+DELTA_X,BY+DELTA_Y,-.237,.033,.048,9);
}
function lower(g){
  // Main rising spar with flared heels rotating on a lateral trunnion.
  g.rod('edge',[.021,0,0],[LOWER,0,0],.047,g.near?16:8,.033);
  for(const s of pm){
    g.rod('iron',[.001,0,s*.172],[.292,0,s*.023],.038,8,.028);
    g.pin('edge',s,.0,0,0,.059,.187,12);
    g.pin('iron',s,LOWER,0,0,.046,.143,9);
    if(g.near){
      g.pin('pin',s,LOWER,0,.138*s,.026,.025,8);
      g.pin('pin',s,0,0,.18*s,.037,.032,9);
      g.rod('plate',[.076,0,.138*s],[.232,0,.053*s],.046,9,.035);
    }
  }
  if(g.mid){
    g.rod('flange',[.234,0,0],[.288,0,0],.056,11);
    g.rod('iron',[LOWER-.147,0,0],[LOWER-.109,0,0],.043,9);
  }
}
function upper(g){
  // Upper spar points from the knuckle toward the shoe. Its local +Y points
  // downward when folded; the lateral forks leave clearance for the main arm.
  for(const s of pm){
    const p=[[0,0,s*.097],[.236,0,s*.109],[.697,-.011,s*.114],
      [UPPER-.31,-.011,s*.136],[UPPER-.146,-.006,s*.216],[UPPER,0,s*.299]];
    g.wire('edge',p,.022,g.near?12:7);
    if(g.mid)g.wire('flange',p.map(([x,y,z])=>[x,y-.036*Math.sin(x*Math.PI/UPPER),z+s*.031]),.009,6);
    if(g.near)for(const x of [.291,.89,1.097]){
      g.box('plate',x,-.017,s*(x<.5?.121:.145),.039,.069,.067,.004);
      g.pin('pin',s,x,-.013,s*(x<.5?.153:.171),.01,.013);
    }
  }
  g.rod('edge',[UPPER,0,-.331],[UPPER,0,.331],.022,9);
  if(g.mid){
    g.rod('iron',[.489,-.011,-.112],[.489,-.011,.112],.014,6);
    g.rod('iron',[UPPER-.206,-.01,-.178],[UPPER-.206,-.01,.178],.012,6);
  }
}
function tie(g){
  g.rod('iron',[0,0,0],[LOWER,0,0],.014,g.near?10:6);
  for(const x of [0,LOWER])g.pin('plate',-1,x,0,.025,.027,.079,10);
  if(g.near)g.rod('flange',[.16,0,0],[.261,0,0],.021,9);
}
function crank(g){
  const d=Math.hypot(DELTA_X,DELTA_Y);
  g.box('iron',d*.5,0,0,d,.052,.041,.005);
  g.pin('edge',1,0,0,-.027,.043,.142,10);
  if(g.near)g.pin('pin',-1,d,0,-.049,.011,.021,6);
}
function shoe(g){
  for(const s of pm){
    g.box('belt',0,.016,s*.294,.181,.046,.081,.005);
    for(const a of pm)g.rod('plate',[0,0,s*.298],[a*STRIP_PITCH*.5,.055,s*.387],.013,7);
  }
  for(const d of pm){
    const x=d*STRIP_PITCH*.5;
    g.box('iron',x,.048,0,.074,.042,1.402,.005);
    g.box('copper',x,.074,0,.063,.025,1.358,.004);
    g.box('carbon',x,.096,0,.062,.026,1.33,.003);
    g.box('rim',x,.1095,0,.06,.003,1.308);
    for(const s of pm){
      g.wire('silver',[[x,.099,.656*s],[x,.092,.701*s],[x,.074,.744*s],
        [x,.043,.773*s],[x,.004,.806*s],[x,-.055,.861*s],[x,-.106,.923*s]],.014,g.near?10:6);
      g.rod('iron',[x,.033,.655*s],[x,.013,.771*s],.011,6);
      if(g.mid){
        g.rod('iron',[x,.033,.596*s],[0,.016,.264*s],.012,7);
        g.rod('steel',[x,.028,.111*s],[0,0,.07*s],.016,7);
      }
      if(g.near){
        for(const off of [.109,.319,.584]){
          g.box('edge',x,.03,s*off,.072,.062,.034,.004);
          g.pin('pin',s,x,.041,s*(off+.013),.009,.011);
        }
      }
    }
  }
  for(const s of pm)g.box('edge',0,.027,s*.584,STRIP_PITCH,.022,.035,.004);
}
export function pantograph({body,car}){
  if(!car.powered)return null;
  const baseNode=frame(body,label(car,'C-PS27','A'));
  const parts={base,lower,upper,tie,crank,shoe},nodes={};
  const geom=(name,lod)=>stock('pan-'+name,lod,parts[name]);
  for(const name of Object.keys(parts))nodes[name]=put(baseNode,label(car,'ps27-'+name,'A'),
    geom(name,1),0,0,0,!['tie','crank'].includes(name));
  let lastT=NaN,lastK=NaN,lastB=NaN,lastR=NaN,detail=1;
  function move(node,x,y,z,theta){
    node.position.set(x,y,z);node.rotation.z=theta;
  }
  function update(motion,pose,lod){
    if(lod!==detail){
      for(const name of Object.keys(nodes))nodes[name].geometry=geom(name,lod);
      detail=lod;
    }
    const t=motion?.panto??1,k=motion?.k||0,b=motion?.bank||0,r=pose?.roll||0;
    if(t===lastT&&k===lastK&&b===lastB&&r===lastR)return;
    const v=solveCollector(car,motion,pose,t);
    move(nodes.lower,v.bx,v.by,0,v.alpha);
    move(nodes.upper,v.ex,v.ey,0,v.beta);
    move(nodes.tie,v.fx,v.fy,-.218,v.gamma);
    move(nodes.crank,v.ex,v.ey,-.217,v.delta);
    move(nodes.shoe,v.hx,v.hy,0,v.pitch);
    lastT=t;lastK=k;lastB=b;lastR=r;
  }
  return {baseNode,nodes,update};
}
