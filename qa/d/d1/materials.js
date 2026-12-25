/** 383 Phase 1 · D / original surface finish, surroundings and cabin irradiance.
 * WebGLRenderer r183. Artist values fitted to reference views, not measurements.
 */
import * as T from 'three';

export function fields(renderer) {
  const tex={}, absent=[], tasks=[];
  const fallback = {'ballast-n':[128,128,255],ballast:[91,87,82],verge:[112,121,69],soil:[120,108,83],
     grain:[128,128,128],trees:[55,82,48],clouds:[76,140,97],ridges:[0,0,0]};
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
    m[name]=new T.MeshStandardMaterial({name:'D/'+name,color,metalness,roughness,...extra});
    return m[name];
  }
  // The cab is painted. The side panels are brushed steel, not chrome.
  mat('steel',0xe2e1da,.70,.293);
  mat('steelVertex',0xe2e1da,.70,.293,{vertexColors:true});
  mat('brushed',0xd7d8d6,.74,.32);
  mat('white',0xf2f2eb,.059,.28);
  mat('orange',0xf46b12,.09,.34);
  mat('rubber',0x25272a,.025,.81);
  mat('black',0x181c20,.11,.29);
  mat('chrome',0xe2e3df,.89,.155);
  mat('iron',0x646461,.39,.62);
  mat('dark',0x414749,.29,.71);
  mat('roof',0x938f86,.37,.63);
  mat('gasket',0x434442,.03,.81);
  mat('ceramic',0xdeddd4,.015,.29);
  mat('copper',0xaa764f,.65,.51);
  mat('wheel',0x999b98,.72,.335);
  for(const [key,color,opacity,roughness] of [
    ['glass',0x38585c,.34,.126],['windshield',0x3e5960,.265,.091],['lens',0xdfeaf2,.14,.12],
    ['rollGlass',0x9ba9a7,.107,.122]
  ]) {
    // Thin shell. One pass avoids darkening at oblique angles. Fitted reflectance,
    // no screen-space refraction. Printed blind and fluorescent backing are A's.
    const isRoll=key==='rollGlass';
    const t=mat(key,color,isRoll?.056:.23,roughness,{transparent:true,depthWrite:false,
      side:T.DoubleSide,opacity,forceSinglePass:true,envMapIntensity:isRoll?1.15:1.58});
    addProgram(t,isRoll?'v6blind':'v6glass',{dGrain:{value:tex.grain},dPrism:lights.dPrism},sh=>{
      sh.vertexShader='varying vec3 vDLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvDLocal=transformed;');
      sh.fragmentShader='varying vec3 vDLocal;\nuniform sampler2D dGrain;\nuniform vec2 dPrism;\n'+sh.fragmentShader
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+
        'vec2 dUV = vec2(vDLocal.x*.88+vDLocal.z*.83, vDLocal.y*.96+vDLocal.x*.014);\n'+
        'vec3 dMicro = texture2D(dGrain, dUV).rgb - .5;\n'+
        'float dDust = dMicro.g+.28*dMicro.b;\n'+
        'float dScratch = max(0.,dMicro.r-.19)*smoothstep(-.08,.28,dMicro.b);\n'+
        'roughnessFactor=clamp(roughnessFactor+0.071*dDust+.25*dScratch,0.06,.28);')
        .replace('#include <opaque_fragment>',
        'float dAngle=1.-clamp(abs(dot(geometryNormal,geometryViewDir)),0.,1.);\n'+
        'float dGlancing=dAngle*dAngle*dAngle;\n'+
        'float dOutside=gl_FrontFacing ? 1. : .78;\n'+
        (isRoll?
        'diffuseColor.a=clamp(diffuseColor.a*mix(.54,1.,dPrism.x)+dGlancing*.36+dDust*.035+.16*dScratch,.028,.51);\n'+
        'outgoingLight=mix(.46*outgoingLight,reflectedLight.indirectSpecular*1.36+reflectedLight.directSpecular,.41+dGlancing*.44);\n':
        'diffuseColor.a=clamp(diffuseColor.a*mix(1.,.64,dPrism.y)*mix(.78,1.,dPrism.x)*dOutside + dGlancing*.57+dDust*.034+.14*dScratch,.07,.88);\n'+
        'outgoingLight=mix(outgoingLight,reflectedLight.indirectSpecular*1.53+reflectedLight.directSpecular,.26+.31*dGlancing);\n')+
        '#include <opaque_fragment>');
    });
  }
  for(const [key,params] of Object.entries({
    steel:[.076,.132,.045],steelVertex:[.076,.132,.045],brushed:[.059,.073,.02],
    white:[.006,.075,.014],orange:[.016,.076,.016],roof:[.007,.13,.094],
    dark:[.004,.059,.11],iron:[.008,.087,.114],wheel:[.04,.042,.065]
  })) {
    addProgram(m[key],'v6weather',{dGrain:{value:tex.grain},dFinish:{value:new T.Vector3(...params)}},sh=>{
      sh.vertexShader='varying vec3 vDLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvDLocal=transformed;\n#ifdef USE_INSTANCING\nvDLocal=(instanceMatrix*vec4(vDLocal,1.)).xyz;\n#endif');
      sh.fragmentShader='varying vec3 vDLocal;\nuniform sampler2D dGrain;\nuniform vec3 dFinish;\n'+sh.fragmentShader
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+
        'vec2 dPlane=vec2(vDLocal.x+vDLocal.z*.37,vDLocal.y+vDLocal.z*.54);\n'+
        'vec3 dTex=texture2D(dGrain,dPlane*vec2(1.04,2.05)).rgb-.5;\n'+
        'vec3 dWash=texture2D(dGrain,dPlane*vec2(.184,.38)+.035).rgb-.5;\n'+
        'float dRain=max(.0,dWash.g+.13)*(.72+.59*dWash.b);\n'+
        'float dScuff=.61*dTex.b+.66*dWash.b;\n'+
        'float dDustFit=clamp(dFinish.z*(dScuff+.53),0.,.2);\n'+
        'float dLine=dTex.r*dFinish.x;\n'+
        'roughnessFactor=clamp(roughnessFactor+dLine+dRain*dFinish.y+dScuff*dFinish.z,.07,.99);\n'+
        'diffuseColor.rgb*=1.+dLine*.93-dRain*dFinish.y*.51;\n'+
        'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.166,.134,.102),dDustFit);')
       .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+
        'normal=normalize(normal+mat3(viewMatrix)*vec3(dScuff*.007,dLine*.21+dWash.b*.017,.001*dTex.b));');
    });
  }
  return m;
}

export function bindInterior(cars,lights,seen){
  for(const {root} of cars)root.traverse(o=>{
    if(!o.isMesh)return;
    for(const mat of Array.isArray(o.material)?o.material:[o.material]){
      if(!mat?.isMeshStandardMaterial||!mat.userData.cabin||seen.has(mat))continue;
      seen.add(mat);
      addProgram(mat,'v6cabin',{dBend:lights.dBend,dRoom:lights.dRoom,dKey:lights.dKey},sh=>{
        sh.vertexShader='varying vec3 vDWorld;\n'+sh.vertexShader.replace('#include <project_vertex>',POS);
        sh.fragmentShader=TRACK+'uniform vec3 dRoom,dKey;\n'+sh.fragmentShader
        .replace('#include <aomap_fragment>',
          'vec3 dP=dAxes(vDWorld);\n'+
          'vec3 dNormal=normal*mat3(viewMatrix);\n'+
          'float dUp=dNormal.y*dBend.z+dNormal.z*dBend.y;\n'+
          'float dGreen=smoothstep(41.7,42.55,dP.x);\n'+
          'float dWall=abs(dP.z);\n'+
          'float dRoof=smoothstep(2.74,3.17,dP.y);\n'+
          'float dFoot=1.-smoothstep(1.12,1.68,dP.y);\n'+
          'float dWindow=exp2(-2.5*pow(abs((dP.y-2.27)/.97),2.))*(.48+.71*smoothstep(.30,1.43,dWall));\n'+
          'float dUnder=smoothstep(.73,1.16,dWall)*(1.-smoothstep(2.73,2.935,dP.y))*smoothstep(2.41,2.73,dP.y);\n'+
          'float dTrim=1.-.285*dFoot*smoothstep(.22,1.,dWall)-.19*dRoof*smoothstep(.94,1.32,dWall)-.25*dUnder;\n'+
          'float dPool=.56+.34*max(0.,dUp)+.18*dRoof+.095*smoothstep(1.28,2.41,dP.y);\n'+
          'float dStrips=(.86+.27*exp2(-2.83*abs(dWall-.59)))*(.967+.033*cos(dP.x*4.8));\n'+
          'vec3 dTemp=mix(vec3(.963,.995,1.),vec3(1.,.901,.758),dGreen);\n'+
          'vec3 dLight=dRoom.x*dPool*dStrips*dTemp;\n'+
          'float dShade=clamp(.145+.31*dWindow,0.,.65)*dTrim;\n'+
          'float dSide=clamp(.5+.36*dP.z*dKey.z,.13,.86);\n'+
          'reflectedLight.directDiffuse*=dShade*(.55+.32*dSide);\n'+
          'reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*dShade+diffuseColor.rgb*dLight*dTrim;\n'+
          'reflectedLight.indirectSpecular*=.37+.16*dWindow;\n'+
          'reflectedLight.directSpecular*=dShade*.48;\n'+
          '#include <aomap_fragment>');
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
