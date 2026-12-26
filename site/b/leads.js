/** Hoses from the axleboxes to the body. Journals with the eight-sided cover have one, the others with a gland a pair
 * side by side, but on the Nagano bogie of the motor cars, left side, only one. Each axle has its own bow, read from the A5 photographs (33–38 right, 47–52 left; the pair shows in all
 * of them, and both sides give the same .087 m between the two): [distance outwards from the axle, height], from the
 * journal over a crest beside the bogie frame, down to a bow, up behind the skirt. Estimated: the depth z, diameters, the parts above
 * y .80 with their fixings, and the axles without an entry of their own, which take the shape of the nearest one seen. */
import * as T from 'three';
import {pm,stock,put} from './shop.js';
import {journal} from './bogie.js';
const UP=.889,
// Cover journals. c, l: places of crest and bow, counted with one point put in front (the fitting on the journal); w: from where to where a hose
// goes over from bogie to body, else from the bow to the last point but one.
ONE={
 '3NR':{c:3,l:7,w:[7,9],p:[[.048,.583],[.075,.656],[.135,.685],[.240,.651],[.325,.564],[.405,.477],[.495,.440],[.570,.463],[.625,.546],[.675,.637],[.725,.729],[.765,.812],[.790,UP]],boot:1},
 '5NR':{c:3,l:8,z:1.045,w:[8,10],p:[[.075,.583],[.088,.647],[.135,.670],[.185,.647],[.202,.573],[.222,.504],[.300,.463],[.420,.449],[.520,.486],[.605,.582],[.640,.683],[.655,.790],[.660,UP]],boot:1},
 '6NR':{c:3,l:8,w:[9,11],p:[[.040,.595],[.060,.657],[.136,.693],[.202,.648],[.225,.550],[.275,.461],[.365,.403],[.460,.390],[.540,.417],[.610,.479],[.655,.577],[.690,.693],[.735,.810],[.750,UP]],boot:1},
 '1GR':{c:3,l:8,z:1.045,w:[9,11],p:[[.070,.570],[.085,.630],[.125,.665],[.170,.630],[.210,.560],[.280,.485],[.370,.452],[.470,.452],[.570,.490],[.720,.588],[.870,.700],[1.00,.800],[1.06,UP]]},
 '3GR':{c:3,l:7,w:[8,10],p:[[.050,.600],[.060,.660],[.105,.690],[.200,.648],[.325,.585],[.420,.495],[.505,.450],[.585,.485],[.615,.575],[.630,.685],[.640,.790],[.645,UP]],boot:1},
 '5GR':{c:3,l:7,w:[8,10],p:[[.050,.550],[.055,.620],[.090,.660],[.125,.610],[.135,.530],[.190,.465],[.310,.445],[.450,.480],[.560,.560],[.620,.690],[.638,.800],[.645,UP]],boot:1},
 '6GR':{c:3,l:8,w:[8,10],p:[[.045,.600],[.060,.655],[.110,.685],[.195,.675],[.260,.605],[.365,.540],[.480,.505],[.580,.500],[.680,.522],[.810,.590],[.890,.660],[.930,.730],[.955,.810],[.965,UP]]},
 '1NL':{c:4,l:8,z:1.110,w:[7,9],p:[[.180,.550],[.200,.630],[.280,.685],[.360,.695],[.450,.610],[.540,.520],[.640,.440],[.750,.390],[.840,.420],[.895,.520],[.905,.650],[.910,.800],[.910,UP]]},
 '3NL':{c:3,l:7,w:[7,9],p:[[.170,.565],[.180,.635],[.250,.685],[.320,.665],[.370,.565],[.440,.465],[.540,.425],[.610,.465],[.645,.545],[.665,.660],[.680,.790],[.680,UP]]},
 '5GL':{c:3,l:7,w:[8,10],p:[[.110,.550],[.110,.620],[.150,.680],[.215,.600],[.265,.490],[.345,.410],[.475,.385],[.585,.430],[.655,.520],[.670,.650],[.670,.790],[.670,UP]]},
 L:{c:3,l:7,w:[8,10],p:[[.110,.550],[.110,.620],[.150,.680],[.215,.600],[.265,.490],[.340,.410],[.440,.385],[.535,.430],[.595,.520],[.610,.650],[.610,.790],[.610,UP]]},
},
// Gland journals: middle line of the pair; z of its inner hose at the bow. one: a single hose (left side of cars 2 and 4, photos 50 and 49; car 6 assumed alike).
TWO={
 '1NR':{c:6,l:10,z:1.115,w:[7,10],p:[[.200,.425],[.265,.480],[.295,.540],[.300,.600],[.300,.660],[.325,.690],[.355,.650],[.380,.550],[.410,.470],[.445,.435],[.475,.475],[.480,.580],[.475,.700],[.470,.820],[.470,UP]]},
 '2NR':{c:6,l:10,z:1.100,p:[[.160,.415],[.225,.480],[.253,.540],[.255,.605],[.250,.665],[.285,.695],[.325,.655],[.355,.570],[.385,.485],[.420,.437],[.440,.490],[.445,.600],[.445,.740],[.445,.830],[.445,UP]]},
 '3NR':{c:6,l:10,z:1.100,p:[[.150,.430],[.145,.500],[.110,.560],[.095,.625],[.140,.680],[.225,.700],[.305,.690],[.335,.625],[.370,.540],[.430,.470],[.510,.505],[.550,.600],[.560,.700],[.560,.800],[.560,UP]]},
 '4NR':{c:6,l:9,z:1.100,p:[[.150,.450],[.225,.500],[.255,.570],[.250,.630],[.250,.675],[.300,.695],[.345,.600],[.380,.500],[.415,.437],[.435,.480],[.445,.580],[.450,.720],[.450,.820],[.450,UP]]},
 '5NR':{c:6,l:9,z:1.100,p:[[.150,.450],[.235,.520],[.240,.595],[.215,.650],[.245,.690],[.300,.675],[.325,.585],[.355,.500],[.420,.460],[.500,.500],[.530,.600],[.535,.720],[.535,.820],[.535,UP]]},
 '6NR':{c:5,l:9,z:1.100,p:[[.165,.450],[.240,.520],[.250,.595],[.235,.665],[.275,.700],[.320,.660],[.325,.565],[.340,.475],[.375,.437],[.415,.480],[.430,.580],[.430,.700],[.430,.820],[.430,UP]]},
 '2NL':{one:1,c:5,l:8,z:1.045,w:[9,11],p:[[.100,.460],[.120,.530],[.145,.620],[.200,.690],[.270,.700],[.335,.600],[.390,.470],[.510,.410],[.590,.450],[.635,.540],[.655,.670],[.660,.800],[.660,UP]]},
 '6GL':{c:4,l:8,z:1.045,w:[8,10],p:[[.140,.460],[.190,.570],[.200,.630],[.270,.690],[.330,.640],[.390,.530],[.470,.430],[.570,.390],[.640,.430],[.680,.530],[.690,.650],[.690,.800],[.690,UP]]},
 L:{c:4,l:8,z:1.045,w:[9,12],p:[[.140,.450],[.190,.560],[.200,.620],[.260,.680],[.320,.640],[.360,.530],[.410,.440],[.490,.400],[.550,.440],[.580,.540],[.585,.650],[.585,.800],[.585,UP]]},
};
TWO['4NL']=TWO['6NL']=TWO['2NL'];for(const n of [2,4,6])TWO[n+'GR']={...TWO['4NR'],z:1.07};
const APART=.087,clamp=t=>Math.max(0,Math.min(1,t)),soft=t=>(t=clamp(t))*t*(3-2*t);
/** Hoses of one bogie: control points [x,y,z,w] in its frame; w = how far a point follows the body. */
export function routes(motor,index,odd,no){
  const out=[];
  for(const s of pm)for(const h of pm){
    const {shield,plug}=journal(motor,h,s,index,odd);if(!shield&&!plug)continue;
    const key=no+(index?'G':'N')+(s>0?'R':'L'),X=v=>h*(1.125+v);
    if(no===1&&!index&&h>0){
      // Leading journal of car 1 (photo 34, right-hand side; photo 74 shows none on the left): the hose turns over beside the
      // shield, passes below the foot step in a wide flat bow in front of the spring and goes up past the leg of the pilot; behind the skirt it is assumed.
      const p=[[.150,.470,1.034],[.147,.522,1.033],[.166,.561,1.031],[.214,.575,1.027],[.275,.561,1.023],[.340,.528,1.021],[.400,.490,1.021],[.475,.451,1.022],[.553,.435,1.022],[.630,.465,1.019],[.682,.527,1.013],[.722,.605,1.007],[.744,.690,1.003],[.755,.780,1.000],[.760,UP,.998]];
      out.push({h,s,r:.0115,boot:11,pts:p.map(([v,y,z])=>[X(v),y,s*z,y>.70&&v>.62?Math.min(1,(y-.70)/.16):0])});continue;
    }
    const R=shield?ONE[key]??ONE.L:TWO[key]??TWO.L,P=[...(shield?[[.152,.462]]:[[.005,.392],[.072,.402]]),...R.p],e=shield?0:1,c=R.c+e,l=R.l+e,zl=R.z??1.075,n=P.length,w=R.w?.map(i=>i+e)??[l,n-2],lean=P[n-1][0]<.6?(zl<1.08?.065:.045):0;
    for(const o of shield?[0]:R.one?[.5]:[0,1]){
      const near=key==='1NR'&&!o?.034:0; // the inner hose stays farther from the box behind it when the car leans
      // Depth: the pair lies close down to the bow and parts on its way up.
      const zs=shield?1.036:1.022+o*.025,zc=(shield?1.056:1.062)+o*.034,ze=zl+o*APART*.5;
      out.push({h,s,r:shield?.0115:.012,boot:R.boot?n-4:0,pts:P.map(([v,y],i)=>{const a=clamp(i/c),b=clamp((i-c)/(l-c));return [X(v-near*soft((i-c)/(l-c))),y,s*(zs+(zc-zs)*a+(ze-zc)*b+(lean+o*APART*.5)*soft((i-l)/(n-3-l))),soft((i-w[0])/(w[1]-w[0]))];})});
    }
    // Nagoya bogie of car 1, right (photo 34): a second hose comes over from inside the bogie frame and hangs beside the first.
    if(key==='1GR')out.push({h,s,r:.0115,boot:0,pts:[[-.370,.330,.950],[-.325,.410,1.000],[-.250,.520,1.022],[-.140,.620,1.036],[-.020,.672,1.050],[.120,.655,1.070],[.250,.575,1.095],[.380,.495,1.115],[.520,.455,1.127],[.640,.480,1.132],[.740,.563,1.132],[.840,.653,1.132],[.940,.750,1.132],[1.01,.830,1.132],[1.04,UP,1.132]].map(([v,y,z],i)=>[X(v),y,s*z,soft((i-8)/2)])});
  }
  return out;
}
function build(g,list){
  for(const {s,r,boot,pts} of list){
    const p=pts.map(q=>q.slice(0,3)),n=p.length,tip=[p[n-1][0],.86,p[n-1][2]],up=[0,1,0];
    g.cable('hoseDark',p,r,g.near?7:5,g.near?n*3:Math.round(n*1.6));
    // Thicker last part, where the photographs show one, and the retaining nut under the fixing on the body.
    if(boot&&g.mid)g.cable('sole',[...p.slice(boot,-1),[tip[0],.868,tip[2]]],.0245,g.near?10:6,g.near?12:5);
    g.turn('belt',tip,up,[[0,r*.93],[.018,r*1.2],[.053,r*1.28],[.057,r]],g.near?9:6);
    g.box('cast',tip[0],.918,tip[2],.070,.058,.066,.005,.83);
    if(g.near)g.pin('pin',s,tip[0],.921,tip[2]+s*.034,.010,.008,7);
  }
}
export function jumper(truck,id,car,index,longitudinal){
  const list=routes(car.powered,index,car.no===6,car.no),baseFor=l=>stock('cable-leads-'+car.no+'-'+index,l,g=>build(g,list));
  // Close samples of every hose with their weight; a vertex takes that of the nearest one.
  const line=list.map(({h,s,pts})=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],p[2]))),n=pts.length-1,q=[];
    for(let i=0;i<=n*6;i++){const t=i/6,k=Math.min(n-1,Math.floor(t)),v=c.getPoint(i/(n*6));q.push([v.x,v.y,v.z,pts[k][3]+(pts[k+1][3]-pts[k][3])*(t-k)]);}return {h,s,q};});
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
        const x=p.getX(n),y=p.getY(n),z=p.getZ(n);let best=1e9;
        for(const l of line)if(x*l.h>0&&z*l.s>0)for(const q of l.q){const d=(x-q[0])**2+(y-q[1])**2+(z-q[2])**2;if(d<best){best=d;weight[n]=q[3];}}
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
