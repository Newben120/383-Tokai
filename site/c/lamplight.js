// Light of the round ceiling lamps on the hard floor and the sheet-metal walls of the vestibules and passages: a pool below each
// lamp, and its reflection, which slides over the floor as one walks (383_18, 27, 60, 74 and 76). It is worked out in the
// fragment shader of the three materials used there and nowhere else, for the few lamps next to the eye. The light mode, the
// processor drawing and exported models show the plain materials.
import {Vector2,Vector3,Vector4} from 'three';
const MAX=6,NEAR=5.5,FAR=8,all=[],w=new Vector3(),eye=new Vector3();
const near={lampAt:{value:Array.from({length:MAX},()=>new Vector4())},lampN:{value:0}};
let on=1,frame=-1,seen=null;
/** Lamps of one car, [x,y,z] in the frame of `node`. */
export function lampsOf(node,list){all.push(...list.map(p=>({node,p})));}
/** Strength of the effect: the state of the saloon lamps, or 0 in the light mode. */
export const lampPower=v=>{if(v!==on){on=v;frame=-1;}};
function gather(renderer,camera){
 const f=renderer.info.render.frame;if(f===frame&&camera===seen)return;frame=f;seen=camera;eye.setFromMatrixPosition(camera.matrixWorld);
 const list=[];
 if(on>0)for(const {node,p} of all){const d=w.set(...p).applyMatrix4(node.matrixWorld).distanceTo(eye);if(d<FAR)list.push([d,w.x,w.y,w.z]);}
 list.sort((a,b)=>a[0]-b[0]);const n=near.lampN.value=Math.min(MAX,list.length);
 for(let i=0;i<n;i++){const [d,x,y,z]=list[i];near.lampAt.value[i].set(x,y,z,on*Math.min(1,(FAR-d)/(FAR-NEAR)));}
}
/** `pool`: how strongly the sheet lights up around a lamp, `spot`: brightness of the mirrored lamp, `blur`: its softness (radian). */
export function lamplit(m,{pool,spot,blur,metal=0}){
 const u={...near,lampLook:{value:new Vector3(pool,spot,blur)},lampMetal:{value:new Vector2(metal?.55:.045,metal)}};
 m.onBeforeRender=(renderer,scene,camera)=>gather(renderer,camera);
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader='varying vec3 vLampP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLampP=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=`varying vec3 vLampP;uniform vec4 lampAt[${MAX}];uniform int lampN;uniform vec3 lampLook;uniform vec2 lampMetal;\n`+sh.fragmentShader.replace('#include <opaque_fragment>',`{
 vec3 n=inverseTransformDirection(normal,viewMatrix),v=normalize(cameraPosition-vLampP),r=reflect(-v,n),lit=vec3(0.),mir=vec3(0.);
 float fr=lampMetal.x+(1.-lampMetal.x)*pow(1.-clamp(dot(n,v),0.,1.),5.);
 for(int i=0;i<${MAX};i++){if(i>=lampN)break;
  vec3 l=lampAt[i].xyz-vLampP;float d2=dot(l,l),d=sqrt(d2);l/=d;float down=clamp(l.y*1.6-.05,0.,1.)*lampAt[i].w;
  lit+=down*max(dot(n,l),0.)/(d2+.22);
  float t=2.*(1.-dot(r,l)),a=.0034/d2,b=lampLook.z*lampLook.z,c=.10+b;
  mir+=down*(a/(a+b)*exp(-t/(a+b)*1.4)*7.+a/(a+c)*exp(-t/(a+c))*9.);}
 vec3 warm=vec3(1.,.88,.66);outgoingLight+=warm*(diffuseColor.rgb*lit*lampLook.x+mix(vec3(1.),diffuseColor.rgb*1.5,lampMetal.y)*mir*fr*lampLook.y);
}
#include <opaque_fragment>`);};
 m.customProgramCacheKey=()=>'lamplit';
}
