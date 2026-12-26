/** B • 383-A4 mechanism geometry; metre units. Indexed, hard edges at
 * profile changes. Color and packed ORM are generated locally. */
import * as T from 'three';
const finishes={
  hoseGrey:[0x87867e,.83,.035], hoseDark:[0x35322d,.60,.03], coolerLid:[0x9da2a6,.69,.22], rimwall:[0xa39276,.74,.16], cast:[0xa59c82,.75,.10], castLip:[0xaaa08e,.59,.18], painted:[0x938977,.73,.12], oxide:[0x655d50,.80,.10],
  iron:[0x696963,.73,.18], edge:[0x777872,.56,.2], sole:[0x484741,.76,.16],
  flange:[0x7b7976,.65,.28], rim:[0x625f59,.50,.24], axle:[0x63615d,.52,.53],
  spring:[0x383835,.88,.02], rub:[0x302e2b,.82,.01], vent:[0x212326,.97,0],
  alum:[0x9e9f9b,.59,.5], plate:[0x7c7770,.76,.24], case:[0x837e71,.74,.15],
  pin:[0xb7b2a5,.43,.55], stain:[0x62574d,.87,.06], oiled:[0x464441,.38,.36],
  inner:[0x8d8b85,.67,.04], silver:[0xbcbfbc,.43,.61], deck:[0x696a6e,.8,.02],
  light:[0xdeddd2,.52,.08], enamel:[0xedece2,.35,.05], roof:[0x918f8a,.46,.62],
  carbon:[0x3b3b3c,.48,.25], pot:[0xb2b6ae,.31,.05], gold:[0xb7905d,.46,.57],
  id:[0xc2bda6,.65,.04], red:[0xb24830,.54,.16], ochre:[0xd5a63e,.59,.05],
  copper:[0x947966,.57,.54], steel:[0x818583,.48,.61], belt:[0x575751,.68,.2],
  blue:[0x577782,.5,.07], washed:[0xd3d6d4,.57,.28],
  // Nagoya-end coupler (A101, A7): rust-brown face, khaki castings, grey roller cover.
  rust:[0x6f5847,.88,.06], rustGrey:[0x6a6056,.84,.08], castDark:[0x5c5853,.60,.22], caseSide:[0x7e776c,.72,.16], khaki:[0x857a69,.74,.12], castGrey:[0x6f6c67,.66,.24], cover:[0x9d9c99,.56,.10],
  skirt:[0x61625f,.82,.03], soot:[0x24221f,.93,.02], beamGrey:[0xaaa79d,.60,.10], shankGrey:[0x94938f,.50,.30], rustbox:[0x6b5b4b,.90,.03], hoseBrown:[0x6d5848,.84,.02],
  // Bogie fittings: rubber under dust, damper sleeve and cylinder, sill hanger, white junction box.
  springDust:[0x8a7d6b,.90,.01], sleeve:[0x56565a,.80,.02], barrel:[0xc9b693,.62,.12], hanger:[0xc4b79e,.70,.08], beamDark:[0x56565a,.72,.12], junction:[0xe2e2dc,.44,.03],
  // Roof unit of the air conditioner: white moulded casing.
  acWhite:[0xe2e2dc,.50,.02], mat:[0x868884,.82,.03],
  // Painted equipment boxes below the floor and what is set into them (A5 2026, A7 2010).
  box:[0xa29682,.80,.04], boxPale:[0xbdb39f,.76,.05], cardGrey:[0x6f665c,.84,.03], copperDust:[0x8c6650,.82,.10], porcelain:[0xe6e4dc,.30,.02], dryer:[0xb9b6ae,.46,.30], stud:[0xd2c2a4,.62,.10]
};
const palette={}, orm=new Uint8Array(4*Object.keys(finishes).length);
Object.entries(finishes).forEach(([id,[rgb,r,m]],i)=>{
  const c=new T.Color(rgb);
  palette[id]=[c.r,c.g,c.b,(i+.5)*4/orm.length];
  orm.set([255,Math.round(r*255),Math.round(m*255),255],i*4);
});
/** A finish whose colour leans towards another one (same roughness and metalness), for soiling per vertex. */
export const tone=(id,hex,w)=>{const f=palette[id],c=new T.Color(hex);return [f[0]+(c.r-f[0])*w,f[1]+(c.g-f[1])*w,f[2]+(c.b-f[2])*w,f[3]];};
let commonMaterial;
export function coating(){
  if(commonMaterial)return commonMaterial;
  const alloy=new T.DataTexture(orm,orm.length/4,1,T.RGBAFormat);
  alloy.name='B/finish-atlas-ORM'; alloy.channel=1;
  alloy.magFilter=alloy.minFilter=T.NearestFilter;
  alloy.needsUpdate=true;
  const n=256, pixels=new Uint8Array(n*n*4), grain=new Uint8Array(n*n*4), relief=new Float32Array(n*n);
  let seed=35383;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const drops=Float32Array.from({length:n},()=>Math.pow(rng(),4));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const d=2*Math.PI/n, haze=(Math.cos((i+j)*d*3)+Math.sin((i-j)*d*5)+Math.sin((i+2*j)*d*2))*.48;
    const p=246-7*rng()+haze*3-6*drops[i]*(1+Math.sin(i*d*8+j*d*2))-(rng()<.008?17*rng():0);
    pixels.set([p+1,p,Math.max(0,p-1),255],(i+j*n)*4);
    relief[i+n*j]=.48*rng()+.26*Math.sin(d*(i*5+j*6))+.16*Math.sin(d*(-i*3+j*9))+.045*drops[i];
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const nx=relief[(i+1)%n+n*j]-relief[(i+n-1)%n+n*j],ny=relief[i+n*((j+1)%n)]-relief[i+n*((j+n-1)%n)];
    const d=Math.hypot(nx,ny,1);grain.set([128-125*nx/d,128-125*ny/d,128+126/d,255],4*(i+n*j));
  }
  const bump=new T.DataTexture(grain,n,n,T.RGBAFormat);
  bump.name='B/rolled-metal-and-cast-micrograin';bump.wrapS=bump.wrapT=T.RepeatWrapping;
  bump.generateMipmaps=true;bump.magFilter=T.LinearFilter;bump.minFilter=T.LinearMipmapLinearFilter;bump.needsUpdate=true;
  const dirt=new T.DataTexture(pixels,n,n,T.RGBAFormat);
  dirt.name='B/oxide-and-dust'; dirt.wrapS=dirt.wrapT=T.RepeatWrapping;
  dirt.generateMipmaps=true; dirt.magFilter=T.LinearFilter; dirt.minFilter=T.LinearMipmapLinearFilter;
  dirt.needsUpdate=true;
  commonMaterial=new T.MeshStandardMaterial({name:'B/383-mechanism-PBR',vertexColors:true,
    roughness:1,metalness:1,metalnessMap:alloy,roughnessMap:alloy,map:dirt,normalMap:bump,normalScale:new T.Vector2(.18,.18)});
  commonMaterial.userData.cpuMetal=.16; // the metalness of 1 above only scales the map, which the CPU path does not read
  // Under the floor nothing faces the open sky: a surface sees ballast, and above it the dark underside of
  // the car. The environment probe knows no car, so its blue sky is kept off everything below floor level.
  commonMaterial.onBeforeCompile=sh=>{
    sh.vertexShader='varying float vBRail;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBRail=(cameraPosition+mvPosition.xyz*mat3(viewMatrix)).y;');
    sh.fragmentShader='varying float vBRail;\n'+sh.fragmentShader.replace('#include <lights_fragment_maps>',[
      '#include <lights_fragment_maps>',
      '#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )',
      ' {float bIn=(1.-smoothstep(.98,1.14,vBRail))*step(.4,vMetalnessMapUv.y);',
      '  float bUp=(normal*mat3(viewMatrix)).y,bRay=(reflect(-geometryViewDir,normal)*mat3(viewMatrix)).y;',
      '  vec3 bL=vec3(.2126,.7152,.0722),bT=vec3(.99,1.,1.01);',
      '  float bS=1.45*(1.-.30*smoothstep(.30,.95,vBRail))*mix(1.,.42,smoothstep(-.1,.9,bUp));',
      '  iblIrradiance=mix(iblIrradiance,dot(iblIrradiance,bL)*bT*bS,bIn);',
      '  irradiance=mix(irradiance,dot(irradiance,bL)*bT*bS,bIn);',
      '  radiance=mix(radiance,dot(radiance,bL)*bT*mix(1.,.22,smoothstep(-.15,.45,bRay)),bIn);}',
      '#endif'].join('\n'));
  };
  commonMaterial.customProgramCacheKey=()=>'383b:underfloor5';
  return commonMaterial;
}
export const pm=[-1,1],V=(x,y,z)=>new T.Vector3(x,y,z);
const vec=p=>new T.Vector3(...p),sub=(p,q)=>vec(p).sub(vec(q)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const rank=[0,1,2],point=(o,x,y,z)=>[o[0]+x,o[1]+y,o[2]+z];
const harm=(x,y,z)=>Math.sin(x*4.7+y*3.5-z*1.5)*.037+Math.sin(x*14-y+z*7)*.026;
/** Sky seen from a box front below the sill: open near the rails, closed towards the floor and the middle
 * of the car. The shadow map (14 cm texels, 12 cm normal offset) cannot hold this strip by itself. */
const shelter=(y,z,up)=>{const h=Math.min(1,Math.max(0,(y-.42)/.44)),d=Math.min(1,Math.max(0,(1.02-Math.abs(z))/.40));
  return (1-.44*h*h*(3-2*h))*(1-.34*d)*(up>.5?.62:up<-.5?.80:1);};
/** Bogies and frames: what lies behind the outer face stands in the shade of its neighbours. */
const recess=z=>1-.58*Math.min(1,Math.max(0,(1.0-Math.abs(z))/.50));
const ta=Math.PI*2,sineCache=new Map();
function ring(n){
  if(!sineCache.has(n))sineCache.set(n,Array.from({length:n},(_,i)=>[Math.cos(i*ta/n),Math.sin(i*ta/n)]));
  return sineCache.get(n);
}
// Everything below the floor wears one coat of brake dust and rust-brown ballast dust in
// every service photograph (Kuro383-2, Kuro383-5, Kumoha383-5); running surfaces stay bright.
const SOILED=/-frame-|-wheels|yaw-damper-barrel|yaw-damper$|rocking-guide|track-guard|cable-leads|chassis-|floor-/;
/** Reflectance below the floor against the dust colour of a dry sample: boxes and bogies of A5 in the evening sun show
 * 0.11-0.22 of the orange stripe (six right-hand photographs of 2026-02-05, sampled through the solved cameras). */
export const GRIME=.60;
const DUST=new T.Color(0x7d705f),CLEAN=new Set(['rim','pin','flange','gold','ochre','id','red','porcelain','light','soot','stud','junction','beamDark','sleeve','barrel','hoseGrey','hoseDark']);
export class Shop{
  constructor(lod=0){
    this.lod=lod;this.near=lod===0;this.mid=lod<=1;
    this.xyz=[];this.nrm=[];this.uv=[];this.orm=[];this.tint=[];this.ix=[];
  }
  pt(p,n,c,t=1){
    const [x,y,z]=p,[a,b,d]=n,f=typeof c==='string'?palette[c]:c;
    const k=(1+harm(x,y,z)+.068*b)*t*(this.shade?shelter(y,z,b):1)*(this.grime&&!CLEAN.has(c)?this.grime:1)*(this.deep?recess(z):1),w=this.soil&&!CLEAN.has(c)?this.soil*(.86+3.4*harm(x*1.7,y*2.3,z*1.3)+.10*b+(this.plain?.55*(.56-y):0)):0;
    const i=this.xyz.length/3;
    this.xyz.push(x,y,z);this.nrm.push(a,b,d);
    // Sheet metal and fabric without the cast grain: one texel of the shared relief and dust maps.
    if(this.plain)this.uv.push(.37,.61);
    else if(Math.abs(d)>.6)this.uv.push(x*.74,y*.74);
    else if(Math.abs(a)>.6)this.uv.push(z*.74,y*.74);
    else this.uv.push(x*.74,z*.74);
    this.orm.push(f[3],this.open?.25:.5); // one row of texels: the second value only tells the shader what stands clear of the car
    if(w>0){
      const v=Math.min(.94,w),q=this.dust||DUST,r=f[0]+(q.r-f[0])*v,g=f[1]+(q.g-f[1])*v,e=f[2]+(q.b-f[2])*v,l=this.grime?.34*(.2126*r+.7152*g+.0722*e):0,m=this.grime?.66:1;
      this.tint.push((r*m+l)*k,(g*m+l)*k,(e*m+l)*k);
    }
    else this.tint.push(f[0]*k,f[1]*k,f[2]*k);
    return i;
  }
  face(c,pts,desired,t=1){
    let n=sub(pts[1],pts[0]).cross(sub(pts[2],pts[0])).normalize().toArray();
    const flip=desired&&dot(n,desired)<0;
    if(flip)n=n.map(v=>-v);
    const f=this.xyz.length/3;
    for(const p of pts)this.pt(p,n,c,t);
    for(let j=1;j<pts.length-1;j++)this.ix.push(f,f+j+(flip?1:0),f+j+(flip?0:1));
  }
  box(c,x,y,z,w,h,d,r=0,t=1){
    if(!(w>0&&h>0&&d>0))throw new Error('B/non-positive part: '+[x,y,z,w,h,d]);
    const o=[x,y,z],b=[w/2,h/2,d/2];
    const v=(k,sgn)=>sgn.map((s,i)=>o[i]+s*(i===k?b[i]:b[i]-r));
    r=this.near?Math.min(r,.46*Math.min(w,h,d)):0;
    // Tiny internal screw-box edges do not need fourteen extra bevel faces.
    // The large casting, AC cowls and inspected outer silhouette retain bevels.
    if(r<.0031)r=0;
    for(const k of rank){
      const j=(k+1)%3,l=(k+2)%3;
      for(const sk of pm){
        const side=[0,0,0];side[k]=sk;
        const p=(a,b)=>{const s=[...side];s[j]=a;s[l]=b;return v(k,s);};
        this.face(c,[p(-1,-1),p(1,-1),p(1,1),p(-1,1)],side,t);
        if(r)for(const sj of pm){
          const dir=[...side];dir[j]=sj;
          const a=[...dir],b=[...dir];a[l]=-1;b[l]=1;
          this.face(c,[v(k,a),v(k,b),v(j,b),v(j,a)],dir,t*1.09);
        }
      }
    }
    if(r)for(const i of pm)for(const j of pm)for(const k of pm){
      const s=[i,j,k];this.face(c,[v(0,s),v(1,s),v(2,s)],s,t*1.08);
    }
  }
  plate(c,xy,z,w,t=1){
    const path=xy.map(p=>new T.Vector2(...p)),trigs=T.ShapeUtils.triangulateShape(path,[]);
    const dir=T.ShapeUtils.isClockWise(path)?-1:1;
    const front=xy.map(([x,y])=>[x,y,z+w/2]),rear=xy.map(([x,y])=>[x,y,z-w/2]);
    for(const sg of pm){
      const p=sg>0?front:rear,at=this.xyz.length/3;
      for(let i=0;i<p.length;i++)this.pt(p[i],[0,0,sg],c,t);
      for(const [u,v,m] of trigs)this.ix.push(u+at,(sg>0?v:m)+at,(sg>0?m:v)+at);
    }
    for(let i=0;i<xy.length;i++){
      const j=(i+1)%xy.length, norm=[dir*(xy[j][1]-xy[i][1]),dir*(xy[i][0]-xy[j][0]),0];
      this.face(c,[front[i],rear[i],rear[j],front[j]],norm,t*.96);
    }
  }
  turn(c,o,axis,profile,n=16,t=1){
    const a=vec(axis).normalize(),u=(Math.abs(a.y)>.92?V(0,0,1):V(0,1,0)).cross(a).normalize(),v=a.clone().cross(u);
    const radial=ring(n).map(([co,si])=>[u.x*co+v.x*si,u.y*co+v.y*si,u.z*co+v.z*si]);
    for(let j=1;j<profile.length;j++){
      const [s0,r0,k0=1]=profile[j-1],[s1,r1,k1=1]=profile[j],ds=s1-s0,dr=r1-r0,len=Math.hypot(ds,dr);
      if(len<1e-9||(!r0&&!r1))continue;
      const f=this.xyz.length/3;
      const add=(s,r,k,rd)=>{
        const nn=[(rd[0]*ds-a.x*dr)/len,(rd[1]*ds-a.y*dr)/len,(rd[2]*ds-a.z*dr)/len];
        return this.pt(point(o,a.x*s+r*rd[0],a.y*s+r*rd[1],a.z*s+r*rd[2]),nn,c,k*t);
      };
      if(!r0||!r1){
        // All ring-center vertices previously had the exact same position,
        // planar normal, UV, material and colour. A single indexed fan centre
        // loses no silhouette or shading. Dome tips with sloped normals keep
        // one vertex per wedge because those normals are intentionally distinct.
        if(Math.abs(ds)<1e-12){
          const zeroAtStart=!r0,center=add(zeroAtStart?s0:s1,0,zeroAtStart?k0:k1,radial[0]);
          const cap=[];
          for(const rd of radial)cap.push(add(zeroAtStart?s1:s0,zeroAtStart?r1:r0,zeroAtStart?k1:k0,rd));
          for(let i=0;i<n;i++){let j=(i+1)%n;if(zeroAtStart)this.ix.push(center,cap[j],cap[i]);else this.ix.push(cap[i],cap[j],center);}
          continue;
        }
      }
      for(const rd of radial){add(s0,r0,k0,rd);add(s1,r1,k1,rd);}
      for(let i=0;i<n;i++){
        const p=f+i*2,q=f+2*((i+1)%n);
        if(r0)this.ix.push(p,q,q+1);
        if(r1)this.ix.push(p,q+1,p+1);
      }
    }
  }
  rod(c,a,b,r,n=10,r2=r,caps=true,t=1){
    const dir=sub(b,a),len=dir.length();
    if(len<1e-6||(!r&&!r2))return;
    this.turn(c,a,dir.toArray(),caps?[[0,0],[0,r],[len,r2],[len,0]]:[[0,r],[len,r2]],n,t);
  }
  pin(c,s,x,y,z,r,len,n=6){
    this.rod(c,[x,y,z],[x,y,z+s*len],r,n,r,false);
    const p=[x,y,z+s*len];
    this.face(c,ring(n).map(([a,b])=>point(p,a*r,b*r,0)),[0,0,s]);
  }
  wire(c,pts,r,n=6,t=1){
    // Rotation-minimising frames. Reprojecting an arbitrary up vector at
    // every elbow previously twisted tiny grab handles inside out at +/-Z.
    const path=[];
    for(const p of pts){const v=vec(p);if(!path.length||v.distanceToSquared(path.at(-1))>1e-14)path.push(v);}
    if(path.length<2)return;
    const dirs=[],seg=[];
    for(let i=1;i<path.length;i++){
      const v=path[i].clone().sub(path[i-1]),l=v.length();
      dirs.push(v.multiplyScalar(1/l));seg.push(l);
    }
    const rot=new T.Quaternion();
    let prev, u, v, last;
    for(let i=0;i<path.length;i++){
      const o=path[i],e0=dirs[Math.max(0,i-1)],e1=dirs[Math.min(i,dirs.length-1)];
      let a=e0.clone().add(e1);if(a.lengthSq()<1e-8)a.copy(e1);a.normalize();
      if(!prev){u=(Math.abs(a.y)<.8?V(0,1,0):V(0,0,1)).cross(a).normalize();}
      else{rot.setFromUnitVectors(prev,a);u.applyQuaternion(rot);u.addScaledVector(a,-a.dot(u)).normalize();}
      v=a.clone().cross(u).normalize();
      const delta=Math.acos(Math.min(1,Math.max(-1,e0.dot(e1))));
      // Don't fold adjacent rings through each other at tightly curved elbows.
      const local=Math.min(r,.36*Math.min(seg[Math.max(i-1,0)],seg[Math.min(i,seg.length-1)])/Math.max(.01,Math.sin(delta*.5)));
      const f=this.xyz.length/3;
      for(const [co,si] of ring(n)){
        const d=[u.x*co+v.x*si,u.y*co+v.y*si,u.z*co+v.z*si];
        this.pt([o.x+d[0]*local,o.y+d[1]*local,o.z+d[2]*local],d,c,t);
      }
      if(i)for(let h=0;h<n;h++){
        const j=(h+1)%n;this.ix.push(last+h,last+j,f+j,last+h,f+j,f+h);
      }
      last=f;prev=a;
    }
  }
  cable(c,pts,r,n=6,steps=0,t=1){
    const path=new T.CatmullRomCurve3(pts.map(vec));
    this.wire(c,path.getPoints(steps||pts.length*2).map(pt=>pt.toArray()),r,n,t);
  }
  geometry(name){
    const g=new T.BufferGeometry();
    g.name='B/'+name+'-'+this.lod;
    for(const [k,arr,n] of [['position',this.xyz,3],['normal',this.nrm,3],['color',this.tint,3],['uv',this.uv,2]]){
      g.setAttribute(k,new T.Float32BufferAttribute(arr,n));
    }
    // Nearest-sampled one-row ORM palette: all keys still map to the same
    // physical roughness/metalness texel after normalized-byte packing.
    // Colour/normal remain floats: the original CPU fallback reads their
    // arrays directly. Do not silently introduce unhandled packed colours.
    const um=Uint8Array.from(this.orm,v=>Math.round(v*255));
    g.setAttribute('uv1',new T.Uint8BufferAttribute(um,2,true));
    // Leave out triangles without an area (rings that close in a point).
    const P=g.attributes.position.array,ix=[];
    for(let j=0;j<this.ix.length;j+=3){
      const a=this.ix[j]*3,b=this.ix[j+1]*3,c=this.ix[j+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
      if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)>1e-12)ix.push(this.ix[j],this.ix[j+1],this.ix[j+2]);
    }
    g.setIndex(ix);g.computeBoundingBox();g.computeBoundingSphere();return g;
  }
}
const cache=new Map();
export function stock(key,lod,build){
  const id=key+':'+lod;
  if(cache.has(id))return cache.get(id);
  const shop=new Shop(lod);if(SOILED.test(key)){shop.soil=.86;shop.grime=GRIME;shop.deep=true;}
  // Side frames and fittings are painted and evenly dusted; the cast grain only suits the rough parts under them.
  if(/-frame-|rocking-guide|track-guard/.test(key))shop.plain=true;build(shop);
  const g=shop.geometry(key);cache.set(id,g);return g;
}
export function put(parent,name,g,x=0,y=0,z=0,cast=true){
  const mesh=new T.Mesh(g,coating());
  mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=cast;mesh.receiveShadow=true;
  parent.add(mesh);return mesh;
}
export function frame(parent,name,x=0,y=0,z=0){
  const node=new T.Group();node.name=name;node.position.set(x,y,z);parent.add(node);return node;
}
export function label(car,part,end='C',side='C',seq=1){
  return 'rail_'+car.id+'__'+part+'__'+end+'__'+side+'__'+String(seq).padStart(2,'0');
}
export function clamp(x,a,b){return Math.min(b,Math.max(a,x));}
