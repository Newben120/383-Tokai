/** Bogie-to-body jumper. Only visible plug / cover sides from the mass-production
 * A4 groups are shown. The leads bow naturally between the fixed journal and
 * a moving upper bracket. Wiring functions, clamp spacing & diameters estimated. */
import * as T from 'three';
import {pm,stock,put} from './shop.js';
import {journal} from './bogie.js';
function build(g,motor,index,odd,lead){
  for(const s of pm)for(const h of pm){
    const {shield,plug}=journal(motor,h,s,index,odd);
    if(!shield&&!plug)continue;
    const p=(v,y,z)=>[h*(1.125+v),y,s*z],r=shield?.0115:.012;
    // Read from Saha383-5 (photo 38, 2026): over the end of the axlebox, down to a bow beside the spring, then up close
    // to the end of the bogie frame, its last part in a thick sleeve. The other leads are taken to run the same way.
    // At the leading journal of car 1 (photo 34, right-hand side) the hose turns over beside the shield, passes below the foot
    // step in a wide flat bow in front of the spring and goes up past the leg of the pilot; behind the skirt it is assumed.
    // The left side, where photo 74 shows none, has no lead there.
    const step=lead&&h>0,E=step?.760:.440;
    const route=step?[p(.150,.470,1.034),p(.147,.522,1.033),p(.166,.561,1.031),p(.214,.575,1.027),p(.275,.561,1.023),p(.340,.528,1.021),p(.400,.490,1.021),p(.475,.451,1.022),p(.553,.435,1.022),p(.630,.465,1.019),p(.682,.527,1.013),p(.722,.605,1.007),p(.744,.690,1.003),p(.755,.780,1.000),p(E,.889,.998)]
      :[...(shield?[p(.150,.470,1.034),p(.145,.540,1.030),p(.152,.622,1.024)]:[p(.102,.45,1.003),p(.138,.495,1.012),p(.146,.605,1.019)]),p(.176,.668,1.020),p(.222,.660,1.022),
        p(.255,.575,1.028),p(.279,.455,1.034),p(.304,.404,1.036),p(.334,.426,1.034),p(.362,.520,1.030),p(.392,.655,1.024),p(.424,.790,1.010),p(E,.889,.998)];
    g.cable('hoseDark',route,r,g.near?7:5,g.near?(step?48:36):(step?23:17));
    // Rubber terminal boot and metallic retaining nut/disc at upper shoulder.
    const up=[0,1,0],tip=p(E,.86,.998);if(g.mid)g.cable('sole',step?[p(.733,.645,1.005),p(.745,.695,1.003),p(.755,.780,1.000),p(.7595,.868,.998)]:[p(.385,.625,1.025),p(.398,.680,1.022),p(.424,.790,1.010),p(.437,.868,.999)],.0255,g.near?10:6,g.near?10:4);
    g.turn('belt',tip,up,[[0,r*.93],[.018,r*1.2],[.053,r*1.28],[.057,r]],g.near?9:6);
    g.box('cast',tip[0],.918,tip[2],.087,.058,.080,.005,.83);
    if(g.near)g.pin('pin',s,tip[0],.921,s*1.033,.010,.008,7);
  }
}
const range=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
export function jumper(truck,id,car,index,longitudinal){
  const baseFor=l=>stock('cable-leads-'+(car.no===6?'6':car.no===1&&!index?'1':car.powered?'M':'T')+'-'+index,l,g=>build(g,car.powered,index,car.no===6,car.no===1&&!index));
  const own=new Map();let mesh=null;
  const rot=new T.Quaternion(),rel=new T.Quaternion(),delta=new T.Vector3(),qa=new T.Vector3(1,0,0);
  function geometry(lod){
    if(!own.has(lod)){
      const src=baseFor(lod),g=new T.BufferGeometry();
      for(const [k,v] of Object.entries(src.attributes))g.setAttribute(k,['normal','position'].includes(k)?v.clone():v);
      g.setIndex(src.index);
      g.name='B/coord-leads-'+car.no+'-'+index+'-'+lod;
      for(const k of ['position','normal'])g.attributes[k].setUsage(T.DynamicDrawUsage);
      const p=src.attributes.position,weight=new Float32Array(p.count);
      for(let n=0;n<p.count;n++){
        // Only the last part, above the frame end, follows the body; the bow stays with the bogie, clear of the box above the spring.
        const v=Math.abs(p.getX(n))-1.125,u=v>(car.no===1&&!index&&p.getX(n)>0?.62:.32)?range(p.getY(n),.70,.875):0;
        weight[n]=u*u*(3-2*u);
      }
      own.set(lod,{src,g,weight});
    }
    return own.get(lod);
  }
  function update(lod,roll,qInverse){
    if(lod===2){if(mesh)mesh.visible=false;return;}
    const {src,g,weight}=geometry(lod);
    if(!mesh)mesh=put(truck,id('journal-flexible-leads'),g,0,0,0,false);
    mesh.visible=true;mesh.geometry=g;
    rot.setFromAxisAngle(qa,roll);rel.multiplyQuaternions(qInverse,rot);
    delta.set(0,-car.pivotY,0).applyQuaternion(rot);
    delta.y+=car.pivotY;delta.x+=longitudinal;delta.sub(truck.position).applyQuaternion(qInverse);
    const qx=rel.x,qy=rel.y,qz=rel.z,qw=rel.w;
    const dx=delta.x,dy=delta.y,dz=delta.z;
    for(const key of ['position','normal']){
      const dst=g.attributes[key],v=dst.array,o=src.attributes[key].array,isp=(key==='position');
      for(let i=0,j=0;i<weight.length;i++,j+=3){
        const x=o[j],y=o[j+1],z=o[j+2],t=weight[i],
          lx=2*(qy*z-qz*y),ly=2*(qz*x-qx*z),lz=2*(qx*y-qy*x),
          rx=qw*lx+qy*lz-qz*ly,ry=qw*ly+qz*lx-qx*lz,rz=qw*lz+qx*ly-qy*lx;
        let X=x+t*(rx+(isp?dx:0)),Y=y+t*(ry+(isp?dy:0)),Z=z+t*(rz+(isp?dz:0));
        if(!isp){const h=1/(Math.hypot(X,Y,Z)||1);X*=h;Y*=h;Z*=h;}
        v[j]=X;v[j+1]=Y;v[j+2]=Z;
      }
      dst.needsUpdate=true;
    }
    // Conservative sphere/box of two fixed-size parent poses; do not compute
    // them from every vertex per frame or cull a banked end bracket too early.
    if(!g.userData.boundsPrepared){g.computeBoundingSphere();g.boundingSphere.radius+=.4;g.computeBoundingBox();g.boundingBox.expandByScalar(.4);g.userData.boundsPrepared=true;}
  }
  return {update,get mesh(){return mesh;},geometry};
}
