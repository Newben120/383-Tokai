/** 383 Phase 1 · D / synthetic summer valley.
 * Linear radiance shared by the viewed sky and the PMREM probe. No survey imagery.
 */
import * as T from 'three';
import {fastIBL} from './baked-ibl.js';

/** Three rotates its five shadow taps by a screen-space noise, which showed as fine hatching
 * on softly shaded paint (the skirt toe above all). Nine fixed taps give the same soft edge. */
{
 const chunk=T.ShaderChunk.shadowmap_pars_fragment,five=/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \(\s*texture\( shadowMap, vec3\([\s\S]*?\) \* 0\.2;/;
 if(five.test(chunk)){
  const tap=i=>`texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( ${i}, 9, .7 ) * radius, shadowCoord.z ) )`;
  T.ShaderChunk.shadowmap_pars_fragment=chunk.replace(five,`shadow = ( ${Array.from({length:9},(_,i)=>tap(i)).join(' + ')} ) / 9.0;`);
 }
}

export const SUN={
  morning:  {dir:[.72,.36,.57], color:0xffdaa1,power:2.75,hemi:.41,ground:0xe1c395,air:0xc5ddfc,
    apex:[.105,.289,.54], horizon:[.91,.691,.51], glow:[2.2,1.28,.62], mountain:[.081,.124,.119],
    cover:.428,mist:.32, exposure:1.06, softness:1.5, fog:0x8a8e83, fogD:.00515,skyLight:.73, star:0},
  day:      {dir:[.59,.97,-.84], color:0xfff3e3,power:2.72,hemi:.39,ground:0xdaCebd,air:0xe3edff,
    apex:[.055,.209,.514],horizon:[.61,.815,1.102], glow:[2.37,2.08,1.68], mountain:[.064,.128,.100],
    cover:.38,mist:.16,exposure:1.04,softness:1.35,fog:0x617c79,fogD:.0044,skyLight:1,star:0},
  evening:  {dir:[-.82,.205,.54], color:0xffb678,power:2.26,hemi:.43,ground:0xeab57a,air:0xb7d2ff,
    apex:[.042,.10,.238], horizon:[.92,.41,.188], glow:[3.9,1.64,.424], mountain:[.054,.079,.096],
    cover:.463,mist:.36,exposure:1.11,softness:1.8,fog:0x877a71,fogD:.00512,skyLight:.56,star:0},
  night:    {dir:[-.45,.80,.65],color:0xbad4ff,power:.276,hemi:.123,ground:0x6c748a,air:0x8fb4eb,
    apex:[.0016,.0034,.008],horizon:[.034,.058,.113],glow:[.055,.069,.086],mountain:[.004,.009,.015],
    cover:.38,mist:.24,exposure:1.52,softness:2.45,fog:0x1c293e,fogD:.00556,skyLight:.059,star:1},
  overcast: {dir:[.50,1,-.31],color:0xe0eaff,power:.48,hemi:.67,ground:0xd3c7b5,air:0xe7f3ff,
    apex:[.387,.49,.588],horizon:[1.07,1.14,1.19],glow:[.43,.42,.41],mountain:[.071,.119,.105],
    cover:.88,mist:.67,exposure:1.11,softness:3.85,fog:0x879590,fogD:.00688,skyLight:.86,star:0}
};
export function sharedUniforms(){
  return {
    dBend:{value:new T.Vector3(0,0,1)},dBeam:{value:new T.Vector4(1,1,.16,1)},
    dSpan:{value:new T.Vector4(0,64,64,-64)}, dPrism:{value:new T.Vector2(1,0)},
    dSunSlots:{value:new T.Vector4(0,0,1,0)},
    dCoachInv:{value:Array.from({length:6},()=>new T.Matrix4())},dCoachEnds:{value:new T.Vector4()},dCoachLast:{value:0},
    dRoom:{value:new T.Vector3(1,1,1)},dShade:{value:new T.Vector2(1,0)},dKey:{value:new T.Vector3(.4,.8,.8)}
  };
}

const domeVS=/* glsl */[
  'varying vec3 vDirection;',
  'void main(){',
  '  vDirection=position;',
  '  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);',
  '  gl_Position=vec4(p.xy,p.w*.999999,p.w);',
  '}'
].join('\n');
export const domeFS=/* glsl */[
 'uniform vec3 uTop,uHorizon,uSun,uGlow,uRidge,uFog;',
 'uniform vec4 uWeather;',
 'uniform sampler2D uNoise,uAtlas;',
 'varying vec3 vDirection;',
 'float seedStar(vec3 p){',
 ' p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);',
 '}',
 'void main(){',
 ' vec3 ray=normalize(vDirection);',
 ' float height=max(0.,ray.y);',
 ' float sun=max(0.,dot(ray,uSun));',
 ' float haze=exp(-4.14*height);',
 ' float sh=1.-smoothstep(.54,.9,uWeather.x);',
 ' float alt=smoothstep(-.01,.18,ray.y);',
 ' vec3 sky=mix(uTop,uHorizon,haze);',
 ' vec3 air=uGlow*(pow(sun,4.)*.13+pow(sun,48.)*.23+pow(sun,610.)*.22);',
 ' sky+=air;',
 ' vec2 p=ray.xz*vec2(.127,.085)/max(.097,.125+height);',
 ' vec3 texel=texture2D(uNoise,p+vec2(.17,.23)).rgb;',
 ' vec3 eddy=texture2D(uNoise,p*2.27-vec2(.34,.0)).rgb;',
 ' float cloud=smoothstep(.72-uWeather.x*.47,.815-uWeather.x*.38,texel.r+.145*(eddy.b-.5));',
 ' float veil=smoothstep(.4,.94,eddy.r)*.14;',
 ' float thickness=clamp(.64*texel.g+.19*eddy.g+.32*(1.-texel.r),0.,1.);',
 ' vec3 scatter=mix(uTop,vec3(uWeather.z),.69)*(.71+.65*thickness);',
 ' vec3 lit=vec3(1.,.97,.94)*uWeather.z*(.86+.67*thickness)+air*.74+uGlow*(.14+.26*sun);',
 ' vec3 cloudColor=mix(scatter,lit,sh*(.70+.28*texel.g));',
 ' float mixCloud=clamp(cloud+veil,0.,1.)*alt;',
 ' sky=mix(sky,cloudColor,mixCloud*.96);',
 ' float disk=smoothstep(.999979,.999992,sun);',
 ' sky+=uGlow*(9.4*disk+.28*pow(sun,1100.))*sh*(1.-.93*cloud);',
 ' if(uWeather.w>.5){',
 '  float s=seedStar(floor(ray*450.));',
 '  sky+=.26*smoothstep(.9989,1.,s)*smoothstep(.08,.51,height)*(1.-mixCloud);',
 ' }',
 ' float a=atan(ray.z,ray.x)*.159154943091895+.5;',
 ' vec2 uv=vec2(a,clamp(.19+ray.y/.46,0.,1.));',
 ' vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=round(dx.x);dy.x-=round(dy.x);',
 ' vec3 rid=textureGrad(uAtlas,uv,dx,dy).rgb;',
 ' float ridge=smoothstep(.014,.071,max(rid.r,rid.g+rid.b))*(1.-smoothstep(.344,.371,height));',
 ' float depth=clamp(rid.r,0.,1.);',
 ' float side=dot(uSun.xz,vec2(ray.z,-ray.x));',
 ' vec3 leaf=uRidge*(.47+1.12*rid.g+side*(rid.b-.5)*1.25*sh);',
 ' float dist=clamp(pow(1.-depth,1.58)*(.58+.47*uWeather.y)+.016,.0,.88);',
 ' vec3 backlight=mix(uTop,uHorizon,.57)+air*.57;',
 ' vec3 mountain=mix(leaf,backlight,dist)*(1.-.145*sh*sun);',
 ' vec3 color=mix(sky,mountain,ridge);',
 ' vec3 earth=mix(uWeather.z*vec3(.188,.177,.148)+uRidge*.16,uFog,smoothstep(-.54,-.1,ray.y));',
 ' color=mix(earth,color,smoothstep(-.022,.039,ray.y));',
 ' gl_FragColor=vec4(max(color,vec3(.0001)),1.);',
 ' #include <tonemapping_fragment>',
 ' #include <colorspace_fragment>',
 '}'
].join('\n');

export function atmosphere(scene,renderer,tex,lights){
  const param={uSun:lights.dKey,uNoise:{value:tex.clouds},uAtlas:{value:tex.ridges},
    uTop:{value:new T.Vector3()},uHorizon:{value:new T.Vector3()},uFog:{value:new T.Color()},
    uGlow:{value:new T.Vector3()},uRidge:{value:new T.Vector3()},uWeather:{value:new T.Vector4()}};
  const shader=new T.ShaderMaterial({uniforms:param,vertexShader:domeVS,fragmentShader:domeFS,side:T.BackSide,
     depthWrite:false,fog:false});
  const dome=new T.Mesh(new T.BoxGeometry(2,2,2),shader);
  dome.name='D / 中央西線・背景放射輝度';dome.frustumCulled=false;dome.renderOrder=10000;
  const virtual=new T.Scene();
  const skyProxy=dome.clone();virtual.add(skyProxy);
  // Representative fixed trackside probe. Shares the same foliage/terrain
  // geometry and materials as the viewed scene, renders no trains or cubemap
  // feedback. Renders only when a time/quality cache entry is missing.
  const probeSun=new T.DirectionalLight(),probeFill=new T.HemisphereLight();
  const proxyBallast=new T.Mesh(new T.PlaneGeometry(230,5),new T.MeshLambertMaterial({map:tex.ballast,color:0xa9a197}));
  proxyBallast.rotation.x=-Math.PI*.5;proxyBallast.position.y=-.46;
  const ballastUV=proxyBallast.geometry.attributes.uv;
  for(let i=0;i<ballastUV.count;i++)ballastUV.setXY(i,ballastUV.getX(i)*172,ballastUV.getY(i)*3.7);
  virtual.add(probeFill,probeSun,probeSun.target,proxyBallast);
  let scenery=[];
  function setScenery(source){
    for(const o of scenery)virtual.remove(o);
    scenery=source.map(o=>o.clone(false));
    for(const o of scenery){o.castShadow=false;o.receiveShadow=false;virtual.add(o);}
  }
  const sun=new T.DirectionalLight(), fill=new T.HemisphereLight();
  sun.name='D / 主光';fill.name='D / 天空光・地面反射';
  const supported=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  const pmrem=supported?new T.PMREMGenerator(renderer):null;
  const cache=new Map(),lite=fastIBL();let waiting=Promise.resolve(),preferBaked=false;
  scene.add(dome,sun,sun.target,fill);
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  let time='',quality='',shadowKey='',contextLost=false,pmremFailed=false;
  let skyReady=false,latest={},adapt=0,lastRoom=0;
  function onLost(){contextLost=true;}
  function onRestore(){
    for(const rt of cache.values())rt.dispose();
    cache.clear();time='';quality='';shadowKey='';contextLost=false;pmremFailed=false;
    scene.environment=null;
  }
  renderer.domElement.addEventListener('webglcontextlost',onLost);
  renderer.domElement.addEventListener('webglcontextrestored',onRestore);
  function lightProbe(forceCapture=false){
    if(contextLost||!skyReady)return;
    if(quality==='low'&&preferBaked&&!forceCapture){
      const t=time,entry=lite.obtain(t),wasReady=lite.readyMap.has(t);
      const use=()=>{
        if(time!==t||quality!=='low'||contextLost)return;
        if(entry.dome){lite.sky.uniforms.tDome.value=entry.dome;dome.material=lite.sky;}
        if(entry.ibl){scene.environment=entry.ibl;fill.intensity=SUN[t].hemi;}
        else lightProbe(true);
        if(!wasReady)renderer.domElement.dispatchEvent(new CustomEvent('d383:environment-ready',{detail:{time:t}}));
      };
      if(lite.readyMap.has(t))use();else {scene.environment=null;waiting=entry.ready.then(use);}
      return;
    }
    dome.material=shader;
    if(!pmrem||pmremFailed)return;
    const size=quality==='ultra'?256:quality==='low'?64:128;
    const id=time+'#'+size;
    let rt=cache.get(id);
    if(!rt){
      try {
        rt=pmrem.fromScene(virtual,0,.08,430,{size,position:new T.Vector3(0,2.35,0)});
        rt.texture.name='D / procedural HDR·'+id;
      } catch(e) {
        pmremFailed=true;scene.environment=null;
        renderer.setRenderTarget(null);
        console.warn('[383-D] PMREM unavailable: using hemisphere fill',e.message);
        return;
      }
    }
    scene.environment=rt.texture;cache.delete(id);cache.set(id,rt);
    while(cache.size>(size===256?2:3)){
      const [k,unused]=cache.entries().next().value;cache.delete(k);unused.dispose();
    }
  }
  function update(state,dt=0,insideShare=0){
    if(contextLost)return;
    const now=Object.hasOwn(SUN,state.time)?state.time:'day';
    const q=state.quality||'standard';
    const p=SUN[now],delta=now!==time||q!==quality;preferBaked=!state.dFullProbeCapture;
    if(delta){
      time=now;quality=q;
      lights.dSunSlots.value.set(time==='overcast'?.14:time==='night'?.16:0,time==='morning'?1:0,time==='day'?1:0,time==='evening'?1:0);
      lights.dKey.value.fromArray(p.dir).normalize();
      for(const [key,array] of Object.entries({uTop:p.apex,uHorizon:p.horizon,uGlow:p.glow,uRidge:p.mountain}))
        param[key].value.fromArray(array);
      param.uWeather.value.set(p.cover,p.mist,p.skyLight,p.star);
      param.uFog.value.set(p.fog).multiplyScalar(1/p.exposure);
      sun.position.copy(lights.dKey.value).multiplyScalar(135);sun.position.y+=1.7;sun.target.position.set(0,1.7,0);
      sun.color.set(p.color);sun.intensity=p.power;
      fill.color.set(p.air);fill.groundColor.set(p.ground);
      scene.fog=new T.FogExp2(p.fog,p.fogD);
      scene.background=new T.Color(p.fog);
      virtual.fog=scene.fog;virtual.background=scene.background;
      probeSun.color.copy(sun.color);probeSun.intensity=sun.intensity;
      probeSun.position.copy(sun.position);probeSun.target.position.copy(sun.target.position);
      probeFill.color.copy(fill.color);probeFill.groundColor.copy(fill.groundColor);
      probeFill.intensity=p.hemi+p.skyLight*.87;
      scene.environmentIntensity=.885;

      const qualityShadow={ultra:4096,high:2048,standard:1024,low:0}[quality]||0;
      const w=Math.min(renderer.capabilities.maxTextureSize,qualityShadow),h=Math.max(512,w>>1),shadow=sun.shadow;
      if(w&&(shadow.mapSize.x!==w||shadow.mapSize.y!==h)){
        if(shadow.map){shadow.map.dispose();shadow.map=null;}
        shadow.mapSize.set(w,h);
      }
      const fr=shadow.camera;
      fr.up.crossVectors(lights.dKey.value,new T.Vector3(1,0,0)).normalize();
      const extent=66*Math.sqrt(1-lights.dKey.value.x**2)+10;
      Object.assign(fr,{left:-extent,right:extent,top:13,bottom:-13,near:25,far:244});
      fr.updateProjectionMatrix();
      shadow.bias=-.000077;shadow.normalBias=quality==='standard'?.125:quality==='high'?.066:.036;
      shadow.radius=p.softness;
      renderer.shadowMap.enabled=!!w;sun.castShadow=!!w;
      lights.dShade.value.set(w?1:0,0);shadowKey='';
      lightProbe();
      fill.intensity=p.hemi+(scene.environment?0:p.skyLight*1.81);
    }
    // Exposure follows the actual camera crossing the occupied volume, including
    // free camera; changes are damped in running renders, deterministic for stills.
    lastRoom=insideShare;
    const target=T.MathUtils.clamp(insideShare,0,1);
    const w=dt>0?1-Math.exp(-Math.min(.15,dt)/(target>adapt?.68:.37)):1;
    adapt+=w*(target-adapt);
    renderer.toneMappingExposure=p.exposure*(1+adapt*(.085+.19*p.skyLight));
    const m=state.motion||{},k=m.k||0,bank=m.bank||0;
    const cabin=m.cabin??(state.cabin===false?0:1);
    lights.dBend.value.set(k,Math.sin(bank),Math.cos(bank));
    lights.dRoom.value.set(cabin*(time==='night'?.431:.515),p.skyLight,state.inside?1:0);
    // The observer crosses the physical pane immediately. Only photographic
    // exposure adapts over time, not which side of the laminate is being seen.
    lights.dPrism.value.set(p.skyLight,target);
    const rev=state.reverse===true;
    lights.dBeam.value.set((state.solo&&state.selected!==(rev?6:1))?0:m.head??Number(state.head!==false),
      (state.solo&&state.selected!==(rev?1:6))?0:m.tail??Number(state.tail!==false),.6/(.6+p.skyLight*2.0),rev?-1:1);
    if(sun.castShadow){
      // The frustum is fixed in world space; moving the camera is not itself a reason to redraw it.
      const key=[k,bank,state.solo?state.selected:0,m.panto,m.door,
        ...(m.cars||[]).map(c=>Math.round((c.roll||0)*2000)),...(state.lodByCar||[])].join('|');
      if(key!==shadowKey)renderer.shadowMap.needsUpdate=true;
      shadowKey=key;
    }
    latest=state;
  }
  function bindTextures(){skyReady=true;time='';update(latest,0,lastRoom);}
  function dispose(){
    contextLost=true;renderer.domElement.removeEventListener('webglcontextlost',onLost);
    renderer.domElement.removeEventListener('webglcontextrestored',onRestore);
    scene.remove(dome,sun,sun.target,fill);scene.environment=null;
    for(const rt of cache.values())rt.dispose();
    cache.clear();lite.dispose();pmrem?.dispose();sun.shadow.dispose();proxyBallast.geometry.dispose();proxyBallast.material.dispose();
    virtual.clear();scenery=[];shader.dispose();dome.geometry.dispose();
  }
  return {update,bindTextures,setScenery,dispose,get pending(){return waiting},stats:()=>({time,quality,probes:cache.size,pmrem:!!scene.environment,bakedLow:!!(quality==='low'&&preferBaked&&scene.environment?.name.includes('焼込')),bakedFailures:lite.missing,probeScene:scenery.length?'terrain/woodlands/trackbed/sky':'sky',probeBase:[0,2.35,0],adaptedCabin:adapt,exposure:renderer.toneMappingExposure})};
}
