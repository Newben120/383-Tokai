/** D / Compact summer valley. Topology fitted to the curvilinear test rig,
 * not a geographic reconstruction. Source textures and licences: docs/D-evidence.json.
 */
import * as T from 'three';
import {V,rng,Batch,station,point,tangent,mesh,instances,finalInstances,geometry} from './mesh.js';
import {SUN} from './sky.js';
const abs=Math.abs,sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp;
const spread=[2.38,2.53,3.15,3.6,4.47,4.76,6.8,8.8,10.5,14.3,20.7,28,40,53,68,85,111,142,184,236,263];
function altitude(s,z){
  const w=abs(z);
  const rise=.3*sin(.07*s+.13*z)+.2*sin(.17*s-.28*z)+.53*sin(.033*s+.027*z)+.19*sin(.41*s+.212*z);
  if(w<4.7)return -.74+.012*sin(s*3.7+z*.83);
  if(w<9)return -.74-1.77*(w-4.7)/4.3+.1*rise;
  const slope=clamp((w-(z>0?13:40))/72,0.,1.);
  return -2.51+rise*.25+Math.max(0,w-12)*.024+slope*(8+4.4*sin(.028*s)+rise*2.27);
}
function stand(s,side){
  return .55+.18*sin(s*.054+.4*side)+.155*cos(s*.161+side)+.10*cos(s*.033+1.71);
}
// One low-resolution transmittance field stores hemispherical occlusion, then
// morning/day/evening coverage from the same tree locations as the cutouts.
// Computed once in straight track coordinates; no shadow draw calls per crown.
function canopyField(trees){
  const w=512,h=256,xmin=-460,zmin=-256,dx=920/w,dz=512/h;
  const data=new Uint8Array(w*h*4);
  const vecs=[null,SUN.morning.dir,SUN.day.dir,SUN.evening.dir];
  for(const tree of trees){
    for(let channel=0;channel<4;channel++){
      const sun=vecs[channel];const ratio=sun?Math.hypot(sun[0],sun[2])/sun[1]:0;
      const mag=sun?Math.hypot(sun[0],sun[2]):1,ex=sun?sun[0]/mag:1,ez=sun?sun[2]/mag:0;
      const disp=ratio*tree.h*.56;
      const x=tree.s-ex*disp,z=tree.z-ez*disp;
      const a=Math.max(1.45,tree.span*(sun?.49:.39)+tree.h*ratio*.22),b=Math.max(1.12,tree.span*(sun?.39:.37));
      const rx=Math.hypot(a*ex,b*ez),rz=Math.hypot(a*ez,b*ex);
      const xa=Math.max(0,Math.floor((x-rx-xmin)/dx)),xb=Math.min(w-1,Math.ceil((x+rx-xmin)/dx)),za=Math.max(0,Math.floor((z-rz-zmin)/dz)),zb=Math.min(h-1,Math.ceil((z+rz-zmin)/dz));
      for(let j=za;j<=zb;j++)for(let i=xa;i<=xb;i++){
        const X=xmin+dx*(i+.5)-x,Z=zmin+dz*(j+.5)-z;
        const R=((X*ex+Z*ez)/a)**2+((Z*ex-X*ez)/b)**2;
        if(R<1){
          const idx=(j*w+i)*4+channel;
          const opacity=(1-R)**1.4*(channel?.75:.67);
          data[idx]+=Math.round((255-data[idx])*opacity);
        }
      }
    }
  }
  const map=new T.DataTexture(data,w,h,T.RGBAFormat);map.name='D / 樹冠・路床への日射遮蔽';
  map.colorSpace=T.NoColorSpace;map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}
function ground(root,tex,lights){
  const p=[],c=[],u=[],indices=[],templates=[],r=rng(5051);
  for(let i=-152;i<=152;i++){
    const s=i*3.03;
    for(const side of [-1,1]){
      let prev=null;
      for(let n=0;n<spread.length;n++){
        const w=spread[n],z=side*w,y=altitude(s,z),off=p.length/3;
        templates.push([s,y,z]);
        p.push(s,y,z);u.push(s,z);
        const f=.86+.066*sin(w*18.14)+.07*cos(.451*s+w)+.085*sin(.09*s+w*.009)+r()*.09;
        const raw=w<3.6?[.947,.89,.923]:w<5?[.89,.91,.83]:w<9?[.754,.81,.659]:w<18?[.867,.945,.708]:
          w<41?[.786,.853,.650]:[.519,.632,.507];
        const shade=1-clamp((w-(side>0?11:25))/22,0,1)*stand(s,side)*.56;
        c.push(f*raw[0]*shade,f*raw[1]*shade,f*raw[2]*shade);
        if(i>-152&&prev!==null){
          const a=prev-2*spread.length,b=a+1;
          if(side>0)indices.push(a,b,prev,b,off,prev);
          else indices.push(a,prev,b,b,prev,off);
        }
        prev=off;
      }
    }
  }
  const g=geometry(p,indices,u,c);
  const mat=new T.MeshStandardMaterial({map:tex.verge,roughness:.979,metalness:.012,vertexColors:true});
  mat.onBeforeCompile=sh=>{
    sh.uniforms.dSoil={value:tex.soil};sh.uniforms.dForest={value:tex.woodShade};sh.uniforms.dSunSlots=lights?.dSunSlots||{value:new T.Vector4(0,0,1,0)};
    sh.fragmentShader='uniform sampler2D dSoil,dForest;uniform vec4 dSunSlots;\n'+sh.fragmentShader.replace('#include <map_fragment>',[
      'vec2 dR=vec2(vMapUv.x+vMapUv.y*.277, vMapUv.y-vMapUv.x*.138);',
      'vec3 dMacro=texture2D(map,dR/47.).rgb;',
      'vec2 dMain=dR*.388+dMacro.rg*.362;',
      'vec3 dField=texture2D(map,dMain).rgb;',
      'vec3 dPatch=texture2D(map,dMain.yx*.443 + dMain*vec2(.156,-.159)).rgb;',
      'vec3 dGrass=mix(dField,dPatch,.37)*(.71+dot(dMacro,vec3(.21,.72,.07))*2.06);',
      'float dW=abs(vMapUv.y);',
      'float dWalk=smoothstep(3.4,5.3,dW+dMacro.g*2.96+dField.r*.72);',
      'vec3 dPath=texture2D(dSoil,vMapUv*.666+dMacro.rg*.225).rgb;',
      'vec3 dTint=mix(dPath*.997,dGrass,dWalk);',
      'float dShade=.97-.4*(1.-smoothstep(.03,.4,abs(vMapUv.y+3.16)))',
      '  -.3*(1.-smoothstep(.03,.34,abs(vMapUv.y-2.84)));',
      'float dCloud=.923+.079*sin(dR.y*.11+dMacro.x*.69)*sin(dR.x*.13);',
      'diffuseColor.rgb*=dTint*dShade*dCloud;'
    ].join('\n')).replace('#include <aomap_fragment>',[
      'vec4 dOc=texture2D(dForest,(vMapUv-vec2(-460.,-256.))/vec2(920.,512.));',
      'float dLeafCover=dot(dOc,dSunSlots);',
      'reflectedLight.directDiffuse*=1.-.77*dLeafCover;',
      'reflectedLight.indirectDiffuse*=1.-.31*dOc.r;',
      '#include <aomap_fragment>'
    ].join('\n'));
  };
  const o=mesh(root,'山間草地・築堤',g,mat,false,true);
  function update(k){
    const pp=g.attributes.position;
    let pose=null;
    for(let i=0;i<templates.length;i++){
      const [s,y,z]=templates[i];
      if(!pose||pose.s!==s)pose=station(s,k);
      pp.setXYZ(i,pose.x-pose.t*z,y,pose.z+pose.c*z);
    }
    pp.needsUpdate=true;g.computeBoundingSphere();g.computeVertexNormals();
  }
  return {o,update};
}

/** The exact same tree skeleton / placement feed WebGL and the CPU viewer. */
export function woodlandInventory(){
  const rand=rng(940382),anchors=[];
  const pale=new T.Color();
  for(const side of [-1,1]){
    for(let layer=0;layer<5;layer++){
      for(let s=-356;s<=356;s+=1.84+rand()*[7,6,5.2,4.5,6.2][layer]){
        const shift=side>0?0:9;
        const f=stand(s,side);
        if(layer===0&&rand()>f*.69)continue;
        if(layer===1&&rand()>f+.16)continue;
        const z=side*(shift+[10,17,28,48,77][layer]+(rand()+.73+.67*cos(s*.039))*[2.9,5.2,11,13,23][layer]);
        const h=(.74+rand()*.92)*[1.83,4.15,7.5,10.7,15.7][layer]*(.64+.57*f);
        const y=altitude(s,z)-.10*h;
        const conifer=layer>1&&rand()<.22+layer*.108;
        const sprite=Math.floor(rand()*2)+(conifer?2:0)+(rand()<.5?4:0);
        const span=h*(conifer?.46+rand()*.33:.86+rand()*.91),angle=(rand()-.5)*2.74;
        const brightness=(.58+rand()*.57)*[.92,.89,.75,.74,.77][layer];
        pale.setRGB(brightness*(.8+.24*rand()),brightness*(.79+rand()*.23),brightness*(.8+rand()*.39));
        anchors.push({s,y,z,h,span,angle,sprite,layer,color:[pale.r,pale.g,pale.b]});
      }
    }
  }
  return anchors;
}
function woodlands(root,tex){
  const p=[],uv=[],colors=[],indices=[],list=[];
  for(const tree of woodlandInventory()){
    const {s,y,z,h,span,angle,sprite,layer,color}=tree;
        const obj={s,y,z,h,span,off:p.length/3,verts:[]}; list.push(obj);
        const faces=layer<=1?3:2;
        for(let j=0;j<faces;j++){
          const theta=angle+j*Math.PI/faces;
          const a=p.length/3;
          for(const [dx,dy] of [[-1,0],[1,0],[1,1],[-1,1]]){
            const xx=.5*span*dx*cos(theta),zz=.5*span*dx*sin(theta);
            obj.verts.push([xx,dy*h,zz]);
            p.push(s+xx,y+dy*h,z+zz);
            const shade=dy===0?.40:1.25;
            colors.push(color[0]*shade,color[1]*shade,color[2]*shade);
            uv.push((sprite%4+(dx===-1?.012:.988))/4,(1-Math.floor(sprite/4)+(dy===0?.007:.993))*.5);
          }
          indices.push(a,a+1,a+2,a,a+2,a+3);
        }
  }
  const geo=geometry(p,indices,uv,colors);
  const mat=new T.MeshLambertMaterial({map:tex.trees,vertexColors:true,alphaTest:.43,side:T.DoubleSide,forceSinglePass:true});
  // Upward-biased card normals avoid a black cross through each crown.
  mat.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal=normalize(mat3(viewMatrix)*vec3(.06,1.,.09)+normal*.28);');
  };
  const o=mesh(root,'山裾の木立',geo,mat,false,false);
  function update(k){
    const pp=geo.attributes.position;
    for(const t of list){
      const r=station(t.s,k);
      for(let j=0;j<t.verts.length;j++){
        const [x,y,z]=t.verts[j],w=t.z+z;
        pp.setXYZ(t.off+j,r.x-r.t*w+r.c*x,t.y+y,r.z+r.c*w+r.t*x);
      }
    }
    pp.needsUpdate=true;geo.computeBoundingSphere();geo.computeVertexNormals();
  }
  return {o,update,casters:list};
}

function wayside(root){
  const b=new Batch();
  b.box(0x7b786f,0,-.709,-3.16,1.994,.15,.367);
  for(const dx of [-.5,.5]){
    b.box(0xaaa79e,dx,-.621,-3.16,.989,.036,.337);
    b.box(0x5c5a4e,dx+.36,-.602,-3.16,.041,.003,.108);
  }
  b.box(0x847c6d,0,-.7,2.84,1.993,.14,.318);
  const mat=new T.MeshStandardMaterial({roughness:.86,metalness:.06,vertexColors:true});
  const slabs=instances(root,'配線トラフ・保守通路',b.build(),mat,160,false,true);
  const m=new Batch();
  m.tube(0x797e77,V(0,-1.01,4.4),V(0,.239,4.4),.033,5,.033,true);
  m.tube(0x656860,V(0,-.81,4.4),V(0,-.603,4.4),.083,6);
  m.tube(0x9e9e94,V(0,.242,4.4),V(2.501,.242,4.4),.028,5,.028,true);
  m.tube(0x7a7a73,V(0,-.167,4.4),V(2.501,-.167,4.4),.020,5,.020,true);
  const posts=instances(root,'保守用手すり',m.build(),mat,128,false,true);
  const q=new Batch();
  q.box(0xbcbaad,0,-.306,-4.53,.094,.935,.09);
  q.box(0x52514a,0,.041,-4.53,.097,.126,.095);
  const markers=instances(root,'境界標',q.build(),mat,29,false,true);
  const rand=rng(547);
  for(const o of [slabs,posts,markers])for(let i=0;i<o.count;i++)o.setColorAt(i,new T.Color().setScalar(.78+.22*rand()));
  function update(k){
    for(const [o,step] of [[slabs,2],[posts,2.5],[markers,11]]){
      for(let i=0;i<o.count;i++){
        const s=step*(i-o.count*.5),r=station(s,k);
        const matrix=tangent(r);
        if(o===posts){
          const a=point(r,0,4.4),z=point(station(s+step,k),0,4.4),rot=new T.Quaternion()
            .setFromUnitVectors(V(1,0,0),z.clone().sub(a).normalize());
          matrix.compose(a,rot,V(z.distanceTo(a)/step,1,1)).multiply(new T.Matrix4().makeTranslation(0,0,-4.4));
        }
        o.setMatrixAt(i,matrix);
      }
      finalInstances(o);
    }
  }
  return {update};
}
function tufts(root){
  const rand=rng(4944),b=new Batch();
  for(let n=0;n<13;n++){
    const len=.18+rand()*.39;
    const s=(rand()-.5)*.29,z=(rand()-.5)*.26,w=.007+.012*rand();
    const a=Math.PI*rand(),h=(rand()-.5)*.59,j=(rand()-.5)*.47;
    const ca=cos(a)*w,sa=sin(a)*w;
    const mid=V(s+h*.26,len*.66,z+j*.23),tip=V(s+h,len,z+j);
    b.face(V(s-ca,0,z-sa),V(s+ca,0,z+sa),V(mid.x+ca*.67,mid.y,mid.z+sa*.67),V(mid.x-ca*.67,mid.y,mid.z-sa*.67),0x60643b);
    b.face(V(mid.x-ca*.67,mid.y,mid.z-sa*.67),V(mid.x+ca*.67,mid.y,mid.z+sa*.67),tip,null,n%4===0?0xb3a463:0x97a358);
  }
  const n=860;
  const grass=instances(root,'築堤の野草',b.build(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),n,false,true);
  const placements=[];
  for(let i=0;i<n;i++){
    const loc=(rand()-.5)*174,sgn=rand()>.5?1:-1;
    const z=sgn*((sgn<0?3.61:4.91)+Math.pow(rand(),1.55)*3.7);
    const h=altitude(loc,z)-.077;
    const size=.57+rand()*.73;
    placements.push([loc,h,z,(rand()-.5)*6,size]);
    const color=.57+.61*rand();
    grass.setColorAt(i,new T.Color().setRGB(color,color,color*(.8+rand()*.26)));
  }
  function update(k){
    const q=new T.Quaternion(),M=new T.Matrix4(),Y=V(0,1,0),scale=V();grass.count=n;
    for(let i=0;i<n;i++){
      const [s,h,z,t,size]=placements[i],p=point(station(s,k),h,z);
      grass.setMatrixAt(i,M.compose(p,q.setFromAxisAngle(Y,t),scale.setScalar(size)));
    }
    finalInstances(grass);
  }
  return {update,grass};
}
export function landscape(root,tex,lights){
  const trees=woodlands(root,tex);tex.woodShade=canopyField(trees.casters);
  const earth=ground(root,tex,lights),service=wayside(root),plants=tufts(root);
  let lastK=NaN;
  function update(state,camera){
    const k=state.motion?.k||0;
    if(k!==lastK){
      for(const f of [earth,trees,service,plants])f.update(k);
      lastK=k;
    }
    plants.grass.count=state.quality==='low'?138:state.quality==='standard'?382:860;
    plants.grass.visible=camera.position.y<18&&!state.inside;
  }
  return {update,reflectionObjects:[earth.o,trees.o]};
}
