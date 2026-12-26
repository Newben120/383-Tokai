/**
 * 383 Phase 2.1: Agent D. Dedicated leading-car paints and optical surfaces.
 * Normal transmittance, thickness and material coefficients are visual estimates,
 * not measurements or manufacturer glazing specifications.
 * Existing car-side materials and 5 lighting presets remain untouched.
 */
import * as T from 'three';
import {clamp,mix} from '../a/form.js';
const cache=new WeakMap();
const P=(name,color,roughness,metalness,extra={})=>new T.MeshPhysicalMaterial({name:'P21/D/'+name,color,roughness,metalness,...extra});
const S=(name,color,roughness,metalness,extra={})=>new T.MeshStandardMaterial({name:'P21/D/'+name,color,roughness,metalness,...extra});
export function laminated(base,name,tau,f0,veil,opacity){
  const t=base.clone();t.name='P21/D/'+name;t.opacity=opacity;
  t.userData={...base.userData,physicalApproximation:'Tinted laminate single geometrical surface; two-interface optical fit'};
  const previous=base.onBeforeCompile,prevKey=base.customProgramCacheKey();
  t.onBeforeCompile=function(sh,r){
    previous.call(this,sh,r);
    if(sh.uniforms.dOptic){
      const w=sh.uniforms.dOptic.value.w;
      sh.uniforms.dOptic={value:new T.Vector4(tau,f0,veil,w)};
      sh.uniforms.dDusk={value:name==='door-pane'?.26:0};
    }
    // Through a grey interlayer the mirrored hillside loses most of its colour (A5, A101, A205).
    if(name.startsWith('windscreen'))sh.fragmentShader=sh.fragmentShader.replace('vec3 dEnv=radiance;','vec3 dEnv=mix(vec3(dot(radiance,vec3(.21,.72,.07)))*vec3(.97,1.,1.02),radiance,.34);')
     // The shared haze map is a brushed grain. On these large curved panes it drew the sun's glint out
     // into long streaks; the real screens mirror cleanly (A5, A9).
     .replace('vec3 dMicro=texture2D(dGrain,dUV).rgb-.5;','vec3 dMicro=(texture2D(dGrain,dUV).rgb-.5)*.10;');
    // The upright side panes of the gangway end draw single treetops out into spikes. A slightly wider
    // lobe leaves soft masses of light and dark, and the pane reads blue-green (A102, A205, A8).
    if(name!=='windscreen-panorama'&&name.startsWith('windscreen'))sh.fragmentShader=sh.fragmentShader.replace('vec3(.97,1.,1.02),radiance,.34);','vec3(.80,1.,1.06),radiance,.18);').replace('.053,.28);','.053,.28);roughnessFactor=max(roughnessFactor,.20);');
  };
  t.customProgramCacheKey=()=>prevKey+'|p21-nose-'+name;
  // Software renderer's existing angular HDR reflection field is retained.
  // A bounded alpha correction adjusts pale glazing without adding a per-pixel shader.
  if(base.userData.cpuGlassSample){
    const prior=base.userData.cpuGlassSample;
    // Compare with v12 windshield or clear lens values. Do not change its inside/exposure logic.
    const tint=base.name.endsWith('rollGlass')?.967:base.name.endsWith('lens')?.89:.385;
    t.userData.cpuGlassSample=(nx,ny,nz,vx,vy,vz,time,out)=>{
      prior(nx,ny,nz,vx,vy,vz,time,out);
      const oldTau=base.userData.cpuTau?.(time)??tint;const old=out[3],n=Math.max(.008,Math.min(1,Math.abs(nx*vx+ny*vy+nz*vz)));
      const a=Math.max(.012,Math.min(.994,1-(1-old)*Math.pow(tau/oldTau,1/Math.sqrt(1-.434*(1-n*n)))));
      const ratio=old/a;for(let i=0;i<3;i++)out[i]=Math.max(0,Math.min(255,out[i]*ratio));
      out[3]=a;
    };
  }
  return t;
}
// The wrap-round panes are seen one through another. Far (back) faces first, near
// faces second; a single pass blended them in index order, as a row of saw teeth.
// Seen from ahead the real tint is a neutral grey-brown, not blue (A2, 2024).
// The large panes of the gangway end are greener than its door panes (A101, A6, A7).
function twoPass(t,tint=0x4b5152){t.forceSinglePass=false;t.color.setHex(tint);return t;}
/** Keeps the strength of the mirrored sky but only part `k` of its colour. */
export function calmSky(t,k){
  const prev=t.onBeforeCompile,key=t.customProgramCacheKey.bind(t);
  t.onBeforeCompile=function(sh,r){prev.call(this,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#ifdef RE_IndirectSpecular\nradiance=mix(vec3(dot(radiance,vec3(.21,.72,.07))),radiance,'+k.toFixed(2)+');\niblIrradiance=mix(vec3(dot(iblIrradiance,vec3(.21,.72,.07)))*vec3(1.03,1.,.96),iblIrradiance,.3);\n#endif\n#ifdef RE_IndirectDiffuse\nirradiance=mix(vec3(dot(irradiance,vec3(.21,.72,.07)))*vec3(1.03,1.,.96),irradiance,.3);\n#endif\n#include <lights_fragment_end>');};
  t.customProgramCacheKey=()=>key()+'|calm2'+k;return t;
}
function repaint(base,name,color,env){
  const t=base.clone();t.name='P21/D/'+name;t.color.setHex(color);t.envMapIntensity=env;
  t.onBeforeCompile=base.onBeforeCompile;t.customProgramCacheKey=base.customProgramCacheKey;t.userData={...base.userData};return t;
}
/** Front apron paint: bright lip, the leaning upper part greyed by brake dust and
 * browned toward the leading bogie (A5, A7, A9, A2). Extent varies by washing. */
export function apronFinish(base,name,color,upper,sheet=false){
  // sheet: one evenly painted pressing with a slightly browner toe (A205, A6, A7: gangway end).
  const t=repaint(base,name,color,.8),prev=t.onBeforeCompile,key=t.customProgramCacheKey.bind(t);
  t.roughness=.58;t.metalness=.04;
  t.onBeforeCompile=function(sh,r){prev.call(this,sh,r);
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',[
      'float dRun=vDLocal.z-sign(vDLocal.z)*abs(vDLocal.x);',
      // Rain and brake dust run downwards: tall narrow streaks over a fine even speckle.
      'float dRunny=texture2D(dGrain,vec2(dRun*1.35,vDLocal.y*.055)+.31).b-.5,dFine=texture2D(dGrain,vec2(dRun*1.9,vDLocal.y*2.3)).b-.5;',
      'float dHang=smoothstep(.45,.72,vDLocal.y);',
      'float dSoil=clamp('+(sheet?'.15+.16*(1.-smoothstep(.20,.36,vDLocal.y))+.10*dHang':upper?'.40+.20*dHang':'mix(.42,.12,smoothstep(9.45,10.05,abs(vDLocal.x)))')+'+'+(sheet?'.17*dRunny+.20*dFine':'.26*dRunny+.26*dFine')+',0.,1.);', // the clean toe dies out along the side
      'float dRear=1.-smoothstep(8.7,9.6,abs(vDLocal.x));',
      'diffuseColor.rgb*=(1.-.42*dSoil)'+(upper||sheet?'':'*mix(.836,1.,smoothstep(9.45,10.05,abs(vDLocal.x)))')+';',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.190,.140,.100),clamp((dSoil+.10)*dRear*.55,0.,.40));',
      '#include <normal_fragment_maps>'].join('\n'));};
  t.customProgramCacheKey=()=>key()+'|apronF'+(sheet?2:upper?1:0);return t;
}
function fieldMap(kind) {
 const upper=kind==='upper',tail=kind==='tail',size=256,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=2*(x+.5)/size-1,v=2*(y+.5)/size-1,r=Math.hypot(u,v);
   const h=upper?Math.max(Math.abs(u),Math.abs(v)) : r;
   const fall=Math.max(0,Math.min(1,(1-h)*7));
   // A lit lamp burns out to white in daylight photographs, with a warm rim where the
   // bowl falls off (A9, A2 head-on). The flutes only just show there.
   const flute=1+(upper?.010:.03)*Math.cos((u*10+v*.09)*Math.PI),edge=upper?Math.pow(Math.pow(Math.abs(u),4)+Math.pow(Math.abs(v),4),.25):r,glow=Math.exp(-Math.pow(edge/(upper?.93:.80),upper?9:5)),core=Math.exp(-r*r*(upper?1.6:1.8));
   const i=(y*size+x)*4,put=(k,x)=>{data[i+k]=Math.round(255*Math.max(0,Math.min(1,x)));};
   
   // Tail lens: crimson, broken up by the small prisms moulded into it (A205).
   const prism=.5+.5*Math.cos(u*Math.PI*13)*Math.cos(v*Math.PI*13),bead=(.45+.55*core)*prism;
   put(0,tail?.80+.20*bead:1);put(1,tail?.015+.17*bead*core:(.66+.335*glow)*flute);put(2,tail?.10+.17*bead:(.30+.64*glow)*flute);put(3,fall*(tail?.92+.08*core:.90+.10*glow)*(tail?1:flute));
 }
 const t=new T.DataTexture(data,size,size,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.name='P21/D/lamp-exit-'+kind;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);};
/** Gangway-end lamps as photographed lit. Head (A6, A101, A7): a white burnt-out core sitting off
 * centre in a cut reflector whose facets flash gold or stay brown. Tail (A205): crimson, broken up
 * by the beads of the lens and darker towards its edge. `spill`: plain soft disc of thrown light. */
function gateMap(kind){
 const size=256,data=new Uint8Array(size*size*4),S=3;
 const px=(u,v)=>{
  const r=Math.hypot(u,v),a=Math.atan2(v,u)/(2*Math.PI)+.5;
  if(kind==='spill'){const g=Math.pow(Math.max(0,1-r*r),2.2);return [1,1,1,g];}
  const fall=clamp((1-r)*14);
  if(kind==='gate-round'){ // Nagano end: burnt-out centre in a gold rim with one brighter ring (A9; A5, A2 at night)
   const core=Math.exp(-Math.pow(r/.80,9)),ring=Math.exp(-Math.pow((r-.885)/.035,2)),fine=.94+.06*Math.cos(a*2*Math.PI*36),g=[1,.70+.20*ring,(.34+.36*ring)*fine];
   return [0,1,2].map(i=>mix(g[i],[1,.975,.90][i],core)).concat(clamp((1-r)*20)*(.90+.10*core));
  }
  if(kind==='gate-tail'){
   const n=9.5,y=v*n,row=Math.round(y/.866),x=u*n-(row&1?.5:0),dx=x-Math.round(x),dy=(y-row*.866),b=Math.exp(-(dx*dx+dy*dy)*11),w=.72+.42*hash(Math.round(x)+31,row+17),e=1-.55*Math.pow(r,5);
   return [Math.min(1,(.70+.34*b*w)*e),(.02+.20*b*w*(1-.7*r))*e,(.15+.22*b*w)*e,clamp((1-r)*45)];
  }
  // Facets melt into one another behind the ribbed glass: brown, gold and pale gold by a smooth field.
  const cell=k=>{const K=[7,12,17,23][k],w=a*K+k*.37,i=Math.floor(w),f=w-i,t=f*f*(3-2*f),at=j=>hash(((j%K)+K)%K,k+3);return mix(at(i),at(i+1),t);};
  const rr=clamp((r-.17)/.235,0,3),lo=Math.min(2,Math.floor(rr)),fr=rr-lo,blend=fr*fr*(3-2*fr),h=mix(cell(lo),cell(lo+1),blend);
  const ramp=[[.60,.38,.17,.70],[1,.75,.38,.86],[1,.93,.70,.94]],hh=clamp((h-.18)/.62)*2,j=Math.min(1,Math.floor(hh)),tone=ramp[j].map((v,i)=>mix(v,ramp[j+1][i],hh-j));
  if(kind==='gate-upper'){ // rectangular roof lamp: burnt-out middle, amber broken reflections round it (A102, A8, A205)
   const e=Math.pow(Math.pow(Math.abs(u),5)+Math.pow(Math.abs(v),5),.2),q=Math.hypot(u*1.02+.03,v*.90-.04)/(.62+.10*Math.cos(a*2*Math.PI*4+.9)+.06*Math.cos(a*2*Math.PI*7)),core=Math.exp(-Math.pow(q,4)),amb=ramp[0].map((v,i)=>mix(v*1.05,[1,.70,.30,.92][i],clamp(h*1.25)));
   return [0,1,2].map(i=>mix(amb[i],[1,.985,.93][i],core)).concat(clamp((1-e)*12)*Math.max(core,amb[3]));
  }
  const cx=u-.05,cy=v-.03,q=Math.hypot(cx,cy)/(.60+.085*Math.cos(a*2*Math.PI*5+.7)+.05*Math.cos(a*2*Math.PI*9)),core=Math.exp(-Math.pow(q,5)),rim=r>.93?.35:0;
  return [0,1,2].map(i=>mix(mix(tone[i],[1,.86,.60][i],rim),[1,.985,.93][i],core)).concat(fall*Math.max(core,tone[3]));
 };
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const c=[0,0,0,0];for(let j=0;j<S;j++)for(let i=0;i<S;i++){const p=px(2*(x+(i+.5)/S)/size-1,2*(y+(j+.5)/S)/size-1);for(let k=0;k<3;k++)c[k]+=p[k]*p[3];c[3]+=p[3];}
  for(let k=0;k<3;k++)data[(y*size+x)*4+k]=Math.round(255*clamp(c[3]?c[k]/c[3]:1));data[(y*size+x)*4+3]=Math.round(255*clamp(c[3]/(S*S)));
 }
 const t=new T.DataTexture(data,size,size,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.name='P21/D/lamp-exit-'+kind;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
const maps={};
/** Light thrown on the walls of the lamp well beside a lit lamp (A6, A7, A205). */
function spill(name,color){
 const t=new T.MeshBasicMaterial({name:'P21/D/'+name,map:maps.spill??(maps.spill=gateMap('spill')),color,transparent:true,depthWrite:false,opacity:0,toneMapped:false,side:T.DoubleSide});
 t.userData.outerShadow=false;t.visible=false;return t; // drawn before the lamp faces, never over them
}
function exit(kind,dir) {
 const t=new T.MeshBasicMaterial({name:'P21/D/'+kind+'-exit',map:maps[kind]??(maps[kind]=kind.startsWith('gate')?gateMap(kind):fieldMap(kind)),color:0xffffff,transparent:true,depthWrite:false,opacity:0,toneMapped:false});
 t.userData.outerShadow=false;t.userData.exitPupil=true;t.visible=false;
 // Accurate placement on the physical exit surface, angular falloff towards its own
 // direction of travel. Not an area-sized bloom halo or opaque overlay on paint.
 t.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float p21Beam;')
   .replace('#include <project_vertex>',`#include <project_vertex>
   p21Beam=max(0.,dot(normalize(normalMatrix*vec3(${dir}.,0.,0.)),normalize(-mvPosition.xyz)));`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float p21Beam;')
   .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\ndiffuseColor.a*=.28+.72*pow(p21Beam,1.75);');
 };
 t.customProgramCacheKey=()=>`P21-exit-${kind}-${dir}`;
 return t;
}
export function noseFinishes(ctx){
 if(cache.has(ctx))return cache.get(ctx);
 const b=ctx.m,dir=ctx.car.no===1?1:-1;
 const m={
  // B/C own the aperture outlines and matching surface normals. The dark
  // protective fascia is an opaque black backing with a smooth clear cover;
  // lamp and roll apertures receive separate optically transparent faces.
  windshield:dir<0?twoPass(laminated(b.windshield,'windscreen-side',.165,.045,.004,.80),0x2a5257):twoPass(laminated(b.windshield,'windscreen-panorama',.405,.045,.008,.62)),
  doorWindshield:twoPass(laminated(b.windshield,'windscreen-gangway',.210,.045,.006,.76),0x3a5054),
  // One large glazed cover over a black backing: it mirrors sky and wires sharply (A9, A5).
  fascia:calmSky(Object.assign(repaint(b.black,'fascia-black',0x1d1b19,.86),{roughness:.075,metalness:.02}),.45),
  // Painted metal frames of the gangway front: slate, half as bright as the band (A101, A7, A6, A205).
  frame:calmSky(Object.assign(repaint(b.black,'front-window-frame',0x2c2d30,.40),{roughness:.46,metalness:.03}),.45),
  // Tint is neutral for covers, not nearly-black windshield opacity.
  lampGlass:laminated(b.lens,'clear-lamp-cover',.943,.031,.002,.12),
  rollGlass:laminated(b.rollGlass,'print-protective-glass',.972,.026,.0015,.08),
  lowerPanel:P('black-glazed-fascia',0x181a1a,.105,.13,{clearcoat:.93,clearcoatRoughness:.075,envMapIntensity:1.18}),
  charcoalBand:b.cabPaint||P('dark-warm-front-enamel',0x64605d,.34,.09,{clearcoat:.36}),
  gasket:S('dense-black-window-seal',0x27292a,.72,.025),
  rim:S('compressed-dark-neoprene',0x151717,.53,.025),
  inner:S('deep-lamp-interior',0x131619,.65,.18),
  graphite:S('lamp-cavity-lip',0x242729,.38,.22),
  rimMetal:S('lamp-retaining-edge',0xa4a39a,.24,.81),
  mirror:P('silver-reflector',0xf5efe2,.205,.91,{clearcoat:.27,envMapIntensity:1.20}),
  upperMirror:ctx.car.no===1?P('upper-reflector',0xbfb8ab,.42,.34,{envMapIntensity:1.12}):P('upper-reflector',0xe3ddd0,.235,.86,{envMapIntensity:1.22}),
  filament:S('lamp-filament',0x7f6650,.44,.56,{emissive:0xffce82,emissiveIntensity:0}),
  upperWell:S('upper-lamp-box',0xaaa296,.46,.12,{emissive:0xffab35,emissiveIntensity:0}),
  upperFilament:S('upper-filament',0xa29c85,.35,.5,{emissive:0xffdfaa,emissiveIntensity:0}),
  redMirror:S('tail-lamp-backing',0x2c0d13,.32,.65,{emissive:0xff102d,emissiveIntensity:0}),
  clearTail:S('tail-lamp-clear-reflector',0x949691,.33,.62,{emissive:0xff2406,emissiveIntensity:0}),
  redCup:P('tail-recessed-red-lens',0x5c4946,.34,.10,{clearcoat:.35,clearcoatRoughness:.14,envMapIntensity:.35,emissive:0xff6414,emissiveIntensity:0}),
  drumLens:P('head-recessed-drum-lens',0xc9ccc8,.16,.55,{clearcoat:.9,clearcoatRoughness:.05,envMapIntensity:1.1,emissive:0xffe0ac,emissiveIntensity:0}),
  carrier:S('lamp-housing-carrier',0x3a3b3a,.52,.16),
  redLens:P('tail-moulded-dark-red-lens',0x2a070c,.125,.045,{clearcoat:.9,clearcoatRoughness:.06,envMapIntensity:1.05,transparent:true,depthWrite:false,opacity:.55,emissive:0xe70812,emissiveIntensity:0}),
  blade:calmSky(S('wiper-rubber',0x232221,.88,.02),.15),
  wiperPaint:calmSky(P('wiper-black-metal',0x31302f,.37,.44,{clearcoat:.21,clearcoatRoughness:.18}),.15),
  screw:S('weathered-fastener',0x5d605d,.45,.76),
  sealFilm:S('matte-internal-print-mask',0x1c2020,.64,.03),
  headExit:exit(dir<0?'gate-head':'gate-round',dir),upperExit:exit(dir<0?'gate-upper':'upper',dir),tailExit:exit(dir<0?'gate-tail':'tail',dir),
  headSpill:spill('head-spill',0xffb45c),tailSpill:spill('tail-spill',0xd8103c)
 };
 m.lampGlass.userData.lens=true;
 m.redLens.userData.lens=true;
 m.rollGlass.userData.lens=true;
 for(const x of [m.redLens,m.lampGlass,m.rollGlass])x.userData.outerShadow=false;
 for(const x of [m.mirror,m.upperMirror,m.upperWell])x.userData.outerShadow=false;
 // Small emitter fields on the reflector are visible when lit but retain facet
 // shading in the unlit mode. Scatter and bulb wattage are unmeasured.
 m.mirror.emissive=new T.Color(0xffd9a0);m.mirror.emissiveIntensity=0;
 m.upperMirror.emissive=new T.Color(0xffe1b5);m.upperMirror.emissiveIntensity=0;
 cache.set(ctx,m);return m;
}
export function updateNoseLights(ctx,s){
 const m=noseFinishes(ctx),motion=s.motion??{},lead=s.reverse?ctx.car.no===6:ctx.car.no===1;
 const h=lead?(motion.head??Number(!!s.head)):0,t=!lead?(motion.tail??Number(!!s.tail)):0;
 m.mirror.emissiveIntensity=(ctx.car.no===6?1.15:3.25)*h;m.upperMirror.emissiveIntensity=2.35*h;m.upperWell.emissiveIntensity=1.05*h;
 m.filament.emissiveIntensity=7.3*h;m.upperFilament.emissiveIntensity=6.7*h;
 m.redMirror.emissiveIntensity=4.2*t;m.clearTail.emissiveIntensity=1.25*t;m.redCup.emissiveIntensity=9*t;m.drumLens.emissiveIntensity=8*h;m.redLens.emissiveIntensity=1.3*t;
 for(const [k,v,o] of [['headSpill',h,.80],['tailSpill',t,.80]]){m[k].opacity=o*v;m[k].visible=v>.001;}
 for(const [k,v] of [['headExit',h],['upperExit',h],['tailExit',t]]){
  m[k].opacity=(k==='tailExit'?(ctx.car.no===1?.22:.96):k==='headExit'&&ctx.car.no===1?.95:.98)*v;m[k].visible=v>.001;
 }
}
