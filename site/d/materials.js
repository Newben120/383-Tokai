/** 383 Phase 1 · D / original surface finish, surroundings and cabin irradiance.
 * WebGLRenderer r183. Artist values fitted to reference views, not measurements.
 */
import * as T from 'three';

export function fields(renderer) {
  const tex={}, absent=[], tasks=[];
  const fallback = {'ballast-n':[128,128,255],ballast:[91,87,82],verge:[112,121,69],soil:[120,108,83],
     cabin:[102,59,25],grain:[128,128,128],trees:[55,82,48],clouds:[76,140,97],ridges:[0,0,0]};
  const samplers=renderer.capabilities.getMaxAnisotropy();
  for(const name of Object.keys(fallback)) {
    const c=document.createElement('canvas'); c.width=c.height=1;
    const paint=c.getContext('2d');
    paint.fillStyle='rgb('+fallback[name].join(',')+')';
    if(name!=='trees')paint.fillRect(0,0,1,1);
    const t=tex[name]=new T.Texture(c);
    t.name='D/'+name; t.needsUpdate=true;
    t.colorSpace=['trees','ballast','verge','soil'].includes(name)?T.SRGBColorSpace:T.NoColorSpace;
    t.wrapS=name==='trees'?T.ClampToEdgeWrapping:T.RepeatWrapping;
    t.wrapT=['trees','ridges'].includes(name)?T.ClampToEdgeWrapping:T.RepeatWrapping;
    if(name==='cabin'){t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;}
    t.anisotropy=Math.min(samplers,['ballast','ballast-n','verge','soil'].includes(name)?4:1);
    const img=new Image();
    tasks.push(new Promise(resolve=>{
      img.onload=()=>{ t.image=img; t.needsUpdate=true; resolve(); };
      img.onerror=()=>{ absent.push(name); console.warn('[383-D] '+name+' unavailable: using neutral fallback'); resolve(); };
      img.src=new URL('./'+name+'.webp',import.meta.url).href;
    }));
  }
  return {tex,absent,ready:Promise.all(tasks),dispose(){Object.values(tex).forEach(t=>t.dispose());}};
}

const POS= /* glsl */'#include <project_vertex>\n'+
'  vDWorld = cameraPosition + mvPosition.xyz * mat3(viewMatrix);\n';
const TRACK= /* glsl */ [
  'uniform vec3 dBend; // k (m^-1), sin(bank),cos(bank)',
  'varying vec3 vDWorld;',
  'vec3 dAxes(vec3 p){',
  '  float k=dBend.x;',
  '  float q = length(vec2(1.-p.z*k,p.x*k));',
  '  float z = (2.*p.z-k*dot(p.xz,p.xz))/(1.+q);',
  '  return vec3(p.x,p.y*dBend.z+z*dBend.y,z*dBend.z-p.y*dBend.y);',
  '}'
].join('\n')+'\n';

function addProgram(mat,key,uniforms,transform){
  const prev=mat.onBeforeCompile, prior=mat.customProgramCacheKey();
  mat.onBeforeCompile=function(sh,r){
    prev.call(this,sh,r);
    Object.assign(sh.uniforms,uniforms);
    transform(sh);
  };
  mat.customProgramCacheKey=()=>prior+'|383d:'+key;
}

export function vehicleMaterials(tex,lights) {
  const m={};
  function mat(name,color,metalness,roughness,extra={}){
    const brushed=name==='steel'||name==='steelVertex'||name==='brushed'||name==='warm'||name==='roof'||name==='stepEdge'||name==='stepShade'||name==='doorSteel';
    const coat=name==='white'||name==='orange'||name==='cabPaint';
    const Type=brushed||coat?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
    m[name]=new Type({name:'D/'+name,color,metalness,roughness,...(brushed?{anisotropy:name==='brushed'?.40:.46,anisotropyRotation:0}:{}),
      ...(coat?{clearcoat:name==='white'?.21:.16,clearcoatRoughness:name==='white'?.285:.315}:{}),...extra});
    return m[name];
  }
  // The cab is painted. The side panels are brushed steel, not chrome.
  // In service it reflects about a third of what it faces: brown over ballast,
  // slate blue under a clear sky (Kuro383-7, Kumoha383-5, Kumoha383-205).
  // Low sun and open shade show a half-mirror that draws the scenery out vertically (Kuro383-7, Kuro383-3
  // 2026, Saha383-5 2026): smooth sheet, narrow lobe along the car, wide one across the rolling direction.
  mat('steel',0xa5a4a3,.74,.175);
  mat('steelVertex',0xa5a4a3,.74,.175,{vertexColors:true});
  mat('brushed',0xd7d8d6,.74,.22);
  mat('doorSteel',0xa5a4a3,.74,.175); // lower half of the passenger doors
  // The pressed steps of the lower panel, 9 mm bright over 4 mm dark, and the joint of the sill strip: see `hairline`.
  mat('stepEdge',0xd7d8d6,.74,.22);mat('stepShade',0x434442,.10,.70);
  // Window band: thin brown-grey film on the same sheet, so it mirrors like the panels around it.
  mat('warm',0x827b74,.62,.20);
  // The cab is plain steel under paint: the same brown grey, but smooth and even, a fifth to a third as bright as the
  // white beside it (Kuro383-102 and Kumoha383 of 2024, Kuro383-2, Kuro383-7); in
  // even shade .16 to .19 of the white and a quarter brighter than the window band beside it (photo 74).
  mat('cabPaint',0x8a8178,.04,.33);
  // Printed black between and around the saloon panes; as glossy as the glass it continues.
  mat('bandBlack',0x101316,.0,.13);
  mat('white',0xf2f2eb,.059,.28);
  mat('orange',0xf4672a,.06,.36);
  mat('rubber',0x25272a,.025,.81);
  mat('black',0x1b1c1d,.11,.29);
  mat('chrome',0xe2e3df,.89,.155);
  mat('iron',0x646461,.39,.62);
  mat('dark',0x414749,.29,.71);
  // The roof is the same bare sheet under more dirt: slate blue under a clear sky and dark in low sun, never
  // a lit grey paint (Kuro383-3 and 383-7 2026, Saha383-7 2010, Saha383-5 2026).
  mat('roof',0x918f8a,.68,.34);
  mat('gasket',0x434442,.03,.81);
  mat('ceramic',0xdeddd4,.015,.29);
  mat('copper',0xaa764f,.65,.51);
  mat('wheel',0x999b98,.72,.335);
  // The probe's meadow, woods and deep blue sky tint black far more than any photograph shows (A101, A102, A5, A205):
  // glossy black mirrors in shades of grey, and what little it scatters is neutral.
  for(const k of ['bandBlack','black','rubber','gasket','dark','iron'])addProgram(m[k],'black2',{},sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',[
    '#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )',
    'radiance=mix(radiance,vec3(dot(radiance,vec3(.2126,.7152,.0722)))*vec3(1.04,1.,.95),.75);',
    'iblIrradiance=mix(iblIrradiance,vec3(dot(iblIrradiance,vec3(.2126,.7152,.0722)))*vec3(1.03,1.,.96),.7);','#endif',
    '#ifdef RE_IndirectDiffuse','irradiance=mix(irradiance,vec3(dot(irradiance,vec3(.2126,.7152,.0722)))*vec3(1.03,1.,.96),.7);','#endif',
    '#include <lights_fragment_end>'].join('\n'));});
  // Thin laminated sheet; one environment sample already evaluated by the r183
  // Standard lighting chunk serves the complete reflected component (not SSR).
  // Normal transmittance and two-surface effective F0 are visual fits, not measured
  // A4 glazing data. normalRGB blending only approximates wavelength absorption.
  for(const [key,color,tau0,rough,f0,veil] of [
    ['glass',0x3d4644,.25,.080,.070,.004],
    ['windshield',0x405868,.385,.077,.047,.012],
    ['lens',0xe6edec,.89,.103,.047,.003],
    ['rollGlass',0xa7b2aa,.967,.095,.034,.0014]
  ]) {
    const optic=new T.Vector4(tau0,f0,veil,key==='rollGlass'?1:0);
    const t=mat(key,color,0,rough,{transparent:true,depthWrite:false,
      side:T.DoubleSide,opacity:1,forceSinglePass:true,envMapIntensity:1});
    addProgram(t,'d2.optics.v7',{dPly:{value:key==='windshield'?1:0},dDusk:{value:key==='glass'?.35:0},dGrain:{value:tex.grain},dPrism:lights.dPrism,dOptic:{value:optic}},sh=>{
      sh.vertexShader='varying vec3 vDLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvDLocal=transformed;');
      sh.fragmentShader='varying vec3 vDLocal;\nuniform sampler2D dGrain;\nuniform vec2 dPrism;\nuniform vec4 dOptic;uniform float dPly,dDusk;\n'+sh.fragmentShader
        .replace('#include <roughnessmap_fragment>',[
         '#include <roughnessmap_fragment>',
         'vec2 dUV=vec2(vDLocal.x*.88+vDLocal.z*.83,vDLocal.y*.96+vDLocal.x*.014);',
         'vec3 dMicro=texture2D(dGrain,dUV).rgb-.5;',
         'float dDust=dMicro.g+.28*dMicro.b;',
         'float dScratch=max(0.,dMicro.r-.19)*smoothstep(-.08,.28,dMicro.b);',
         'roughnessFactor=clamp(roughnessFactor+.063*dDust+.21*dScratch,.053,.28);'
        ].join('\n'))
        .replace('#include <opaque_fragment>',[
         'float dNV=clamp(abs(dot(geometryNormal,geometryViewDir)),.008,1.);',
         'float dG=1.-dNV;',
         'float dF=dOptic.y+(1.-dOptic.y)*dG*dG*dG*dG*dG;',
         // Smoothed Schlick-weighted reflection of both boundaries, not a mirror.
         'float dR=clamp((2.*dF)/(1.+dF),0.,.955);',
         'float dRefract=1./sqrt(1.-.434*(1.-dNV*dNV));', // n~1.52
         // Bright outdoors is metered through glass when the observer is inside.
         // View-dependent display compensation; not a claim of asymmetric glazing.
         'float dInterior=dPrism.y*(1.-dOptic.w);',
         'float dPhotopic=clamp(dPrism.x*1.24,0.,1.);',
         // By day the lit panes mirror and the cabin stays dark; after dusk the eye meters the lit cabin instead.
         'float dTau0=dOptic.x+dDusk*(1.-smoothstep(.10,.45,dPrism.x));',
         'float dTau=mix(dTau0,1.-.20*(1.-dTau0),dInterior*(.4+.60*dPhotopic));',
         'float dTrans=pow(dTau,dRefract);',
         // In the deeply tinted front laminate the second surface is attenuated
         // twice by the interlayer before it can reflect back out to the viewer.
         // First-surface reflection remains neutral. Do not darken the cabin via a texture.
         'float dA2=dTrans*dTrans,dSeries=1./max(.05,1.-dF*dF*dA2);',
         'float dSecond=dF*(1.-dF)*(1.-dF)*dA2*dSeries;',
         'dR=mix(dR,min(.985,dF+dSecond),dPly);',
         'float dNetTran=mix((1.-dR)*dTrans,(1.-dF)*(1.-dF)*dTrans*dSeries,dPly);',
         'float dSurface=clamp(dOptic.z*(.74+2.2*dDust)+.09*dScratch,.0,.04);',
         'float dAlpha=1.-dNetTran+dSurface;',
         'vec3 dEnv=radiance;',
         '#ifndef USE_ENVMAP',
         ' dEnv=irradiance*.14;',
         '#endif',
         // From inside the passenger space the near-side specular field is its
         // own interior, not another view of the sky. A diffuse approximation.
         'float dCabinField=max((gl_FrontFacing?0.:1.),dPrism.y)*(1.-dOptic.w);',
         'dEnv=mix(dEnv,dEnv*.09+vec3(.087,.084,.076)*(.31+.67*dPrism.x),dCabinField*.89);',
         // Below the horizon a side window mirrors ballast, like the sheet beside it, not the meadow of the probe.
         'float dDown=(1.-smoothstep(-.18,.10,(reflect(-geometryViewDir,normal)*mat3(viewMatrix)).y))*(1.-dCabinField);',
         'dEnv=mix(dEnv,dot(dEnv,vec3(.2126,.7152,.0722))*vec3(1.06,1.,.90),max(.78*(1.-dCabinField),.85*dDown));',
         'vec3 dReflection=dR*dEnv;',
         'vec3 dVeil=(.002+dSurface)*diffuseColor.rgb*(.13+.87*dPrism.x);',
         'outgoingLight=(dReflection+reflectedLight.directSpecular*.67+dVeil)/max(.012,dAlpha);',
         'diffuseColor.a=clamp(dAlpha,.018,.994);',
         '#include <opaque_fragment>'
        ].join('\n'));
    });
  }
  for(const [key,params] of Object.entries({
    steel:[.040,.044,.012],steelVertex:[.040,.044,.012],doorSteel:[.030,.036,.010],warm:[.018,.020,.005],cabPaint:[.0025,.030,.005],brushed:[.059,.073,.02],stepEdge:[.059,.073,.02],stepShade:[.02,.03,.01],
    white:[.006,.075,.014],orange:[.016,.076,.016],roof:[.040,.110,.060],
    dark:[.004,.059,.11],iron:[.008,.087,.114],wheel:[.04,.042,.065]
  })) {
    addProgram(m[key],'v11finish'+(key==='doorSteel'?'door':''),{dGrain:{value:tex.grain},dFinish:{value:new T.Vector3(...params)},dKey:lights.dKey,dSunSlots:lights.dSunSlots,
      // The brown-grey film round the windows lies smooth on the sheet: no lay, hardly a mark (A102, 2025; car 1 at Nagoya, 2023).
      dMarks:{value:key==='warm'?.3:1}},sh=>{
      // Spread the anisotropic lobe across the rolling direction, independent of an
      // atlas' UV rotation. Vertically oriented finish on an end face fades into
      // a stable fallback; dot product test avoids polar/surface-normal singularities.
      const axis=['steel','steelVertex','brushed','warm','roof','stepEdge','stepShade','doorSteel'].includes(key);
      const high=axis?'varying vec3 vDRollAxis,vDRollUp;\n':'';
      sh.vertexShader=high+'varying vec3 vDLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvDLocal=transformed;\n#ifdef USE_INSTANCING\nvDLocal=(instanceMatrix*vec4(vDLocal,1.)).xyz;\n#endif'+
        (axis?'\nvDRollAxis=mat3(modelViewMatrix)*vec3(1.,0.,0.);vDRollUp=mat3(modelViewMatrix)*vec3(0.,1.,0.);':''));
      if(axis)sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',[
       '#include <normal_fragment_begin>',
       '#ifdef USE_ANISOTROPY',
       ' vec3 dAx=cross(normal,vDRollAxis);',
       ' if(dot(dAx,dAx)<.015)dAx=vDRollUp-normal*dot(normal,vDRollUp);',
       ' vec3 dT=normalize(dAx);tbn=mat3(dT,normalize(cross(normal,dT)),normal);',
       '#endif'].join('\n'))
       // Five looks up and down the sheet: tree trunks and the skyline stay narrow along the car and are drawn
       // out vertically (Kuro383-7, 2026-04). One look with a bent normal, the stock answer, blurs both ways.
       .replace('#include <envmap_physical_pars_fragment>',[
        '#include <envmap_physical_pars_fragment>',
        '#if defined( USE_ANISOTROPY ) && defined( USE_ENVMAP )',
        ' float dStreak=0.;',
        ' vec3 dDrawn(const in vec3 v,const in vec3 n,const in float r,const in vec3 b,const in float a){',
        '  vec3 t=cross(b,n)*a;float q=max(r,.20);',
        '  return .30*getIBLRadiance(v,normalize(n+t*dStreak),q)',
        '   +.22*(getIBLRadiance(v,normalize(n+t*(.21+dStreak)),q)+getIBLRadiance(v,normalize(n+t*(dStreak-.21)),q))',
        '   +.13*(getIBLRadiance(v,normalize(n+t*(.46+dStreak)),q)+getIBLRadiance(v,normalize(n+t*(dStreak-.46)),q));',
        ' }',
        ' #define getIBLAnisotropyRadiance dDrawn',
        '#endif'].join('\n'));
      sh.fragmentShader=high+'varying vec3 vDLocal;\nuniform sampler2D dGrain;\nuniform vec3 dFinish,dKey;\nuniform float dMarks;\nuniform vec4 dSunSlots;\n'+sh.fragmentShader
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+
        'vec2 dPlane=vec2(vDLocal.x+vDLocal.z*.37,vDLocal.y+vDLocal.z*.54);\n'+
        // Rain and washing brushes work downwards: the marks on a side sheet run upright, not in clouds (Kuro383-7, 2026).
        'vec3 dTex=texture2D(dGrain,dPlane*'+(axis?'vec2(3.1,.31)':'vec2(1.04,2.05)')+').rgb-.5;\n'+
        '#ifdef D_FAST_SURFACE\nvec3 dWash=vec3(dTex.g*.45,dTex.g*.32,dTex.b*.40);\n#else\nvec3 dWash=texture2D(dGrain,dPlane*'+(axis?'vec2(.83,.074)':'vec2(.184,.38)')+'+.035).rgb-.5;\n#endif\n'+
        'dTex*=dMarks;dWash*=dMarks;\n'+
        'float dRain=max(.0,dWash.g+.13)*(.72+.59*dWash.b);\n'+
        'float dScuff=.61*dTex.b+.66*dWash.b;\n'+
        'float dDustFit=clamp(dFinish.z*(dScuff+.53),0.,.2);\n'+
        'float dLine=dTex.r*dFinish.x;\n'+
        'roughnessFactor=clamp(roughnessFactor+dLine+dRain*dFinish.y+dScuff*dFinish.z,.07,.99);\n'+
        'diffuseColor.rgb*=1.+dLine*.93-dRain*dFinish.y*.51;\n'+
        'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.166,.134,.102),dDustFit);')
       .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+
        'normal=normalize(normal+mat3(viewMatrix)*vec3(dScuff*.007,dLine*.21+dWash.b*.017,.001*dTex.b));'+
        (axis?'\n#if defined( USE_ANISOTROPY ) && defined( USE_ENVMAP )\ndStreak=.21*dTex.r+.15*dTex.b;\n#endif':''))
       // What a body side mirrors below the horizon is the ballast it stands on, not the
       // meadow of the wide probe: lower panels are grey-brown in photographs (A5, A8, A102). Pale, dry stone
       // lies in the light there: bare steel shows 0.14-0.20 of the white paint (A205, A101, A102).
       .replace('#include <lights_fragment_maps>',[
        '#include <lights_fragment_maps>',
        // Half of the sun's lobe is lost in the matt lay of the rolled sheet and its washing film.
        ...(axis?['reflectedLight.directSpecular*=.45;']:[]),
        '#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )',
        ' {float dRay=(reflect(-geometryViewDir,normal)*mat3(viewMatrix)).y,dBelow=1.-smoothstep(-.18,.10,dRay);',
        // The lowest strip and the drawn-in foot of a door look steeply down at the bed beside the rail. On the far
        // side that lies in the shade of the car; on the sunny side it lies in full light. The plain sheet of a door
        // turns golden there and is brightest over its last 10 cm (measured on Moha383-7, 2010: panel 96/86/70,
        // door 105/85/59, foot of the door 149/122/84).
        ' radiance=mix(radiance,dot(radiance,vec3(.2126,.7152,.0722))*'+(axis?'vec3(1.98,1.82,1.65)':'vec3(1.10,1.,.87)')+',.88*dBelow);',
        ...(axis?[' float dLit=(1.-smoothstep(.02,.12,dSunSlots.x))*smoothstep(-.05,.30,dot(normal*mat3(viewMatrix),dKey));',
         ' radiance*=mix(vec3(1.-.55*smoothstep(.45,.85,-dRay)),vec3(1.06,1.,.86),dLit*dBelow);',
         ...(key==='doorSteel'?[' radiance*=mix(vec3(1.),vec3(1.10,1.,.80)*(1.+3.4*(1.-smoothstep(1.09,1.40,vDLocal.y))),dBelow*(.25+.75*dLit));']:[])]:[]),
        ' #ifdef USE_CLEARCOAT',
        '  clearcoatRadiance=mix(clearcoatRadiance,dot(clearcoatRadiance,vec3(.2126,.7152,.0722))*vec3(1.10,1.,.87),.88*dBelow);',
        ' #endif',
        ' float dUnder=1.-smoothstep(-.55,.45,(normal*mat3(viewMatrix)).y);',
        ' iblIrradiance=mix(iblIrradiance,dot(iblIrradiance,vec3(.2126,.7152,.0722))*vec3(1.05,1.,.92),.75*dUnder);}',
        '#endif'].join('\n'));
    });
  }
  for(const k of ['stepEdge','stepShade'])hairline(m[k],m.steel);
  return m;
}
/** Lines a few millimetres wide fall between the samples of a pixel and break into dots some way off. They are
 * drawn at least one pixel wide instead, and take on the colour of the sheet in the same measure. */
function hairline(mat,sheet){
  const view={value:1000},base={value:sheet.color},rough={value:new T.Vector2(sheet.metalness,sheet.roughness)},size=new T.Vector2();
  mat.onBeforeRender=renderer=>{view.value=renderer.getRenderTarget()?.height||renderer.getDrawingBufferSize(size).y;};
  addProgram(mat,'hairline',{dHigh:view,dSheet:base,dSheetMR:rough},sh=>{
    sh.vertexShader='uniform float dHigh;\nvarying float vDTrue;\n'+sh.vertexShader.replace('#include <begin_vertex>',[
     '#include <begin_vertex>',
     '{float s=position.y<1.03?.947:position.y<1.21?1.1175:position.y<1.39?1.300:1.487,q=position.y-s;',
     ' float w='+(mat.name==='D/stepEdge'?'.0088':'s<1.?.0032:.0042')+';',
     ' float far=max(.1,-(modelViewMatrix*vec4(position,1.)).z),px=2.1*far/(projectionMatrix[1][1]*dHigh),more=clamp(px-w,0.,.05);',
     ' vDTrue=w/(w+more);',
     ' float go='+(mat.name==='D/stepEdge'?'q>.004?1.:0.':'s<1.?sign(q)*.5:q<-.002?-1.:0.')+';',
     ' transformed.y+=go*more;transformed.z+=sign(position.z)*(min(more,.02)*.12+.0004*smoothstep(4.,12.,far));}'
    ].join('\n'));
    sh.fragmentShader='uniform vec3 dSheet;\nuniform vec2 dSheetMR;\nvarying float vDTrue;\n'+sh.fragmentShader
     .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(dSheet,diffuseColor.rgb,vDTrue);')
     .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(dSheetMR.x,metalnessFactor,vDTrue);roughnessFactor=mix(dSheetMR.y,roughnessFactor,vDTrue);');
  });
}

// car-local analytical irradiance, with a discrete lookup of the solid angle of
// each car's A-module side apertures. Coordinates follow the physical body pose
// including cant and pendulum roll (not only the track centre line).
export function bindInterior(cars,lights,tex,seen){
  for(const {root} of cars)root.traverse(o=>{
    if(!o.isMesh)return;
    for(const mat of Array.isArray(o.material)?o.material:[o.material]){
      if(!mat?.isMeshStandardMaterial||!mat.userData.cabin||seen.has(mat))continue;
      seen.add(mat);
      addProgram(mat,'d2portal5',{dRoom:lights.dRoom,dKey:lights.dKey,
        dCoachInv:lights.dCoachInv,dCoachEnds:lights.dCoachEnds,dCoachLast:lights.dCoachLast,
        dApertures:{value:tex.cabin}},sh=>{
        sh.vertexShader=[
         'uniform mat4 dCoachInv[6];uniform vec4 dCoachEnds;uniform float dCoachLast;uniform vec3 dKey;',
         'varying vec3 vDInside,vDCarKey,vDUp,vDRight,vDEye,vDFore;',
         'varying float vDCar;'
        ].join('\n')+'\n'+sh.vertexShader.replace('#include <project_vertex>',[
          '#include <project_vertex>',
          'float dOx=modelMatrix[3].x;',
          'int dC=int(step(dOx,dCoachEnds.x)+step(dOx,dCoachEnds.y)+step(dOx,dCoachEnds.z)+step(dOx,dCoachEnds.w)+step(dOx,dCoachLast));',
          'mat4 dM=dCoachInv[dC];vDCar=float(dC);',
          'vec3 dW=cameraPosition+mvPosition.xyz*mat3(viewMatrix);',
          'vDInside=(dM*vec4(dW,1.)).xyz;vDCarKey=mat3(dM)*dKey;vDEye=(dM*vec4(cameraPosition,1.)).xyz;vDFore=vec3(dM[0].x,dM[1].x,dM[2].x);',
          'vDUp=vec3(dM[0].y,dM[1].y,dM[2].y);vDRight=vec3(dM[0].z,dM[1].z,dM[2].z);'
        ].join('\n'));
        sh.fragmentShader=[
         'uniform vec3 dRoom;uniform sampler2D dApertures;',
         // Both ends of each saloon, where the lamp lines stop: cars 1 to 6.
         'vec2 dSaloon(float c){return c<.5?vec2(-6.04,7.17):c<1.5?vec2(-8.29,7.03):c<2.5?vec2(-8.05,8.33):c<3.5?vec2(-9.,8.40):c<4.5?vec2(-6.94,8.40):vec2(-6.9,8.41);}',
         'varying vec3 vDInside,vDCarKey,vDUp,vDRight,vDEye,vDFore;varying float vDCar;',
         'vec3 dPort(float side,vec2 xy){',
         ' vec2 uv=clamp((xy-vec2(-11.25,.65))/vec2(22.5,2.93),0.,1.);',
         ' return texture2D(dApertures,vec2((.5+255.*uv.x)/256.,(vDCar*96.+side*48.+.5+47.*uv.y)/576.)).rgb;',
         '}',
         'float dDepth(vec3 v,float z){return mix(mix(v.r,v.g,smoothstep(.11,.74,z)),v.b,smoothstep(.74,2.52,z));}'
        ].join('\n')+'\n'+sh.fragmentShader.replace('#include <aomap_fragment>',[
          'vec3 dP=vDInside;vec3 dNormal=normal*mat3(viewMatrix);',
          'float dUp=dot(dNormal,vDUp),dGreen=1.-step(.5,vDCar);',
          'float dWall=abs(dP.z),dRoof=smoothstep(2.74,3.17,dP.y),dFoot=1.-smoothstep(1.12,1.68,dP.y);',
          'float dLdist=clamp(1.36+dP.z,.01,2.74),dRdist=clamp(1.36-dP.z,.01,2.74);',
          'float dL=dDepth(dPort(0.,dP.xy),dLdist),dR=dDepth(dPort(1.,dP.xy),dRdist);',
          'float dWindows=dL+dR;',
          'vec2 dEnd=dSaloon(vDCar);float dHall=smoothstep(-.03,.03,min(dEnd.y-dP.x,dP.x-dEnd.x));',
          'float dUnder=dHall*smoothstep(.73,1.16,dWall)*(1.-smoothstep(2.73,2.935,dP.y))*smoothstep(2.41,2.73,dP.y);',
          'float dTrim=1.-.31*dFoot*smoothstep(.25,1.,dWall)-.175*dRoof*smoothstep(.94,1.32,dWall)-.285*dUnder;',
          'float dPool=.57+.35*max(0.,dUp)+.14*dRoof+.09*smoothstep(1.28,2.41,dP.y);',
          'float dStrips=(.86+.30*exp2(-2.83*abs(dWall-.42)))*(.97+.03*cos(dP.x*4.8));',
          'vec3 dTemp=mix(vec3(.958,.985,1.),vec3(1.,.931,.822),dGreen);',
          'vec3 dLight=dRoom.x*dPool*dStrips*dTemp;',
          // A wall-to-seat bounce estimated from the actual visible aperture
          // solid angle, the receiving surface, and ambient daylight level.
          'float dFaceZ=dot(dNormal,vDRight);',
          'float dIr=dL*(.78-.36*dFaceZ)+dR*(.78+.36*dFaceZ);',
          'vec3 dSkyTint=mix(vec3(.96,.79,.68),vec3(.845,.875,.905),smoothstep(.12,.59,vDCarKey.y));',
          'vec3 dPass=dRoom.y*(.07+.89*dIr)*(.82+.18*max(0.,dUp))*dSkyTint;',
          // Direct light can only reach the point if the projected ray meets a
          // modeled side pane. Broad masks remain antialiased at oblique angles.
          'float dSunSign=step(0.,vDCarKey.z);',
          'float dDist=mix(dLdist,dRdist,dSunSign)/max(.035,abs(vDCarKey.z));',
          'vec2 dAt=dP.xy+dDist*vDCarKey.xy;',
          'float dIn=smoothstep(.73,1.02,dAt.y)*(1.-smoothstep(3.07,3.36,dAt.y))*(1.-smoothstep(10.4,11.3,abs(dAt.x)));',
          // Lavatories and washrooms close the sides of the passage at the Nagoya end of cars 1, 3 and 5: no sun falls in there.
          'float dShut=vDCar<.5?-7.95:vDCar<1.5?-99.:vDCar<2.5?-8.09:vDCar<3.5?-99.:vDCar<4.5?-8.24:-99.;',
          'float dDirect=smoothstep(.105,.60,dPort(dSunSign,dAt).r)*dIn*smoothstep(dShut-.02,dShut+.02,dP.x);',
          'float dCover=clamp(.089+.64*dWindows,.073,.77)*dTrim;',
          'float dFront=step(vDCar,.5)*smoothstep(4.9,10.7,dP.x)+step(4.5,vDCar)*(1.-smoothstep(-10.4,-8.,dP.x));',
          'reflectedLight.directDiffuse*=clamp(.028+.38*dDirect+.14*dFront,.0,.57)*dTrim;',
          'reflectedLight.indirectDiffuse=mix(dot(reflectedLight.indirectDiffuse,vec3(.2126,.7152,.0722))*(diffuseColor.rgb+.02)/max(.02,dot(diffuseColor.rgb+.02,vec3(.2126,.7152,.0722))),reflectedLight.indirectDiffuse,.4)*(dCover+.115*dFront)+diffuseColor.rgb*(dLight+dPass)*dTrim;',
          // Most rays that leave a surface in here meet the lit lining, not the sky: only a fifth keeps the colour of the probe.
          'reflectedLight.indirectSpecular=mix(dot(reflectedLight.indirectSpecular,vec3(.2126,.7152,.0722))*vec3(1.02,1.,.95),reflectedLight.indirectSpecular,.2+.3*dFront)*(.23+.35*min(1.,dWindows)+.42*dFront);',
          'reflectedLight.directSpecular*=.10+.42*dDirect;',
          // The two lines of ceiling lamps mirrored in polished surfaces: the reflected ray is met with the lamp plane
          // and its edge is softened by the roughness and the distance.
          'vec3 dLn=normalize(vec3(dot(dNormal,vDFore),dUp,dFaceZ)),dVw=normalize(vDEye-dP),dRf=reflect(-dVw,dLn);',
          'float dGloss=1.-smoothstep(.30,.62,roughnessFactor);',
          'if(dGloss>0.&&dRf.y>.03){',
          ' float dT=(3.16-dP.y)/dRf.y;vec2 dHit=dP.xz+dT*dRf.xz;float dSoft=.016+.30*roughnessFactor*min(dT,3.2)*.62;',
          ' float dLamp=smoothstep(.250-dSoft,.250+dSoft,abs(dHit.y))*(1.-smoothstep(.585-dSoft,.585+dSoft,abs(dHit.y)));',
          // Past the end of the lamps a flat ray still smears their streak along the floor and picks up the bright end wall:
          // the band thins out instead of being cut off. None of it reaches the vestibules.
          ' float dOver=max(dHit.x-dEnd.y,dEnd.x-dHit.x);',
          ' dLamp*=(.34+.66*(1.-smoothstep(-1.2,3.4,dOver)))*smoothstep(-.05,.25,min(dEnd.y-dP.x,dP.x-dEnd.x));',
          ' vec3 dFr=material.specularColor+(1.-material.specularColor)*pow(1.-clamp(dot(dVw,dLn),0.,1.),5.)*(1.-.75*roughnessFactor);',
          ' reflectedLight.directSpecular+=dRoom.x*3.1*dGloss*dLamp*dFr*mix(vec3(1.,1.,.97),vec3(1.,.95,.84),dGreen);',
          '}',
          '#include <aomap_fragment>'
        ].join('\n'));
      });
      mat.needsUpdate=true;
    }
  });
}

export function trackLight(m,lights,kind,tex){
  addProgram(m,'v6line'+kind,{dBend:lights.dBend,dBeam:lights.dBeam,dSpan:lights.dSpan,
    dGrain:{value:tex.grain},dShade:lights.dShade},sh=>{
    sh.vertexShader='varying vec3 vDWorld;\n'+sh.vertexShader.replace('#include <project_vertex>',POS);
    sh.fragmentShader=TRACK+'uniform vec4 dBeam, dSpan;\nuniform sampler2D dGrain;\nuniform vec2 dShade;\n'+sh.fragmentShader
    .replace('#include <aomap_fragment>',
      'vec3 dP=dAxes(vDWorld);\n'+
      'float dK=dBend.x;\n'+
      'float dS=abs(dK)<.00001 ? dP.x : atan(dK*dP.x,1.-dK*vDWorld.z)/dK;\n'+
      'float dWidth=abs(dP.z);\n'+
      'float dBody=1.-smoothstep(dSpan.y-.9,dSpan.y+1.15,abs(dS-dSpan.x));\n'+
      'float dWheel=1.-smoothstep(.1,2.5,abs(abs(mod(dS+10.65,21.3)-10.65)-3.45));\n'+
      'float dContact=1.-dBody*((.41+.24*dWheel)*(1.-smoothstep(.86,2.20,dWidth)));\n'+
      'float dLightS=dBeam.w>0.?dS-dSpan.z:-dS+dSpan.w;\n'+
      'float dTailS=dBeam.w>0.?-dS+dSpan.w:dS-dSpan.z;\n'+
      'float dH=smoothstep(-.15,3.5,dLightS)*(1.-smoothstep(5.,27.,dLightS))*dBeam.x;\n'+
      'float dT=smoothstep(-.35,.63,dTailS)*(1.-smoothstep(.8,3.,dTailS))*dBeam.y;\n'+
      'float dHeadwidth=.74+max(0.,dLightS)*.11;\n'+
      'float dHead=exp2(-2.*pow(abs((dWidth-.6)/dHeadwidth),2.))*dH;\n'+
      'vec3 dIllum=dHead*vec3(1.,.754,.434)+dT*vec3(.23,.002,.001)*exp2(-2.*abs(dWidth-.7));\n'+
      'reflectedLight.indirectDiffuse*=dContact;\n'+
      'reflectedLight.indirectSpecular*=dContact;\n'+
      'reflectedLight.directDiffuse*=mix(dContact,1.,dShade.x);\n'+
      'reflectedLight.directSpecular*=mix(dContact,1.,dShade.x);\n'+
      'reflectedLight.indirectDiffuse+=dIllum*diffuseColor.rgb*dBeam.z;\n'+
      (kind==='ballast'?
         'float dGap=abs(fract(dS*1.6+.5)-.5)*.625;\n'+
         'float dSleeper=smoothstep(.083,.179,dGap);\n'+
         'float dRust=1.-smoothstep(.04,.39,abs(dWidth-.566));\n'+
         'float dGround=1.-(1.-dSleeper)*.61*(1.-smoothstep(1.02,1.24,dWidth));\n'+
         'vec3 dTint=mix(vec3(1.06,1.,.94),vec3(1.09,.771,.584),dRust);\n'+
         'reflectedLight.indirectDiffuse*=dGround*dTint;\n'+
         'reflectedLight.directDiffuse*=dGround*dTint;\n':
        'vec2 dXY=vec2(dS+dP.z*.33,dP.z*.94+dP.y*.97);\n'+
        'vec3 dPaint=texture2D(dGrain,dXY*vec2(.83,1.86)).rgb-.5;\n'+
        'vec3 dDirt=texture2D(dGrain,dXY*vec2(2.77,11.)).rgb-.5;\n'+
        'float dRough=clamp(.93+.78*dPaint.b+.46*dDirt.r+.31*dDirt.b,.37,1.45);\n'+
        (kind==='pc'?
        'dRough*=.67+.33*smoothstep(.036,.32,abs(dWidth-.566));\n'+
        'dRough*=.66+.34*smoothstep(-.252,-.189,dP.y);\n':
         kind==='head'?'dRough=mix(1.,dRough,.25);\n':'')+
         'reflectedLight.indirectDiffuse*=dRough;\n'+
         'reflectedLight.directDiffuse*=dRough;\n'+
         'reflectedLight.indirectSpecular*=.74+.26*dRough;\n')+
      '#include <aomap_fragment>');
  });
  return m;
}
