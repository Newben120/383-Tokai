// Plane reflection for the washroom mirrors. The room is drawn a second time from behind the glass, only while the eye is near,
// in front of it, and the picture is not set to the light mode. Elsewhere (light mode, processor drawing, from afar) the glass keeps
// the plain warm grey of the wall opposite. While eye and room stand still the picture is kept and only checked now and then.
import * as T from 'three';
const RANGE=2.6,FAR=3.2,SIZE=640,HOLD=45,rel=new T.Matrix4(),plane=new T.Plane(),n=new T.Vector3(),p=new T.Vector3(),eye=new T.Vector3(),view=new T.Vector3(),aim=new T.Vector3(),look=new T.Vector3(),turn=new T.Matrix4(),clip=new T.Vector4(),q=new T.Vector4();
const bias=new T.Matrix4().set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
/** Lets a standard material show the reflected picture; `live` runs from 0 (plain colour) to 1. */
export function reflective(m){
 const u={mView:{value:null},mPlace:{value:new T.Matrix4()},mLive:{value:0}};m.userData.reflection=u;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader='uniform mat4 mPlace;varying vec4 vMPlace;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMPlace=mPlace*vec4(transformed,1.);');
  sh.fragmentShader='uniform sampler2D mView;uniform float mLive;varying vec4 vMPlace;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','if(mLive>0.)outgoingLight=mix(outgoingLight,texture2DProj(mView,vMPlace).rgb*vec3(.90,.915,.90),mLive);\n#include <opaque_fragment>');};
 m.customProgramCacheKey=()=>'plane-mirror';
}
let busy=false,target=null,owner=null;
/** `mesh` lies in its own XY plane and faces its +Z. `light()` tells whether the light mode is on, `room()` names the state of doors and lamps. */
export function reflect(mesh,light,room){
 const cam=new T.PerspectiveCamera();let last='',age=0;
 mesh.onBeforeRender=(renderer,scene,camera)=>{
  const u=mesh.material.userData.reflection;if(!u||busy)return;
  p.setFromMatrixPosition(mesh.matrixWorld);eye.setFromMatrixPosition(camera.matrixWorld);n.set(0,0,1).transformDirection(mesh.matrixWorld);view.copy(p).sub(eye);
  const near=view.length();if(light()||near>RANGE||view.dot(n)>-.02){if(u.mLive.value){u.mLive.value=0;mesh.material.uniformsNeedUpdate=true;}return;}
  target??=new T.WebGLRenderTarget(SIZE,SIZE,{type:T.HalfFloatType,samples:4});
  rel.copy(mesh.matrixWorld).invert().multiply(camera.matrixWorld);const key=mesh.id+room()+rel.elements.concat(camera.projectionMatrix.elements).map(v=>v.toFixed(4)).join();
  // The glass of the other cars shares this material and may just have switched it off.
  if(key===last&&owner===mesh&&age++<HOLD){u.mLive.value=1;mesh.material.uniformsNeedUpdate=true;return;}last=key;age=0;owner=mesh;
  // Eye and aim behind the glass, as in any plane mirror.
  view.reflect(n).negate().add(p);turn.extractRotation(camera.matrixWorld);look.set(0,0,-1).applyMatrix4(turn).add(eye);aim.copy(p).sub(look).reflect(n).negate().add(p);
  cam.position.copy(view);cam.up.set(0,1,0).applyMatrix4(turn).reflect(n);cam.lookAt(aim);cam.near=camera.near;cam.far=Math.min(FAR,camera.far);cam.updateMatrixWorld();
  cam.fov=camera.fov;cam.aspect=camera.aspect;cam.updateProjectionMatrix();
  u.mPlace.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(mesh.matrixWorld);
  // Oblique near plane: nothing behind the glass may stand in the way.
  plane.setFromNormalAndCoplanarPoint(n,p).applyMatrix4(cam.matrixWorldInverse);clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  const e=cam.projectionMatrix.elements;q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);clip.multiplyScalar(2/clip.dot(q));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.003;e[14]=clip.w;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const old=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;busy=true;mesh.visible=false;renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(target);renderer.state.buffers.depth.setMask(true);if(!renderer.autoClear)renderer.clear();renderer.render(scene,cam);
  renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto;mesh.visible=true;busy=false;
  if(camera.viewport)renderer.state.viewport(camera.viewport);
  u.mView.value=target.texture;u.mLive.value=1;mesh.material.uniformsNeedUpdate=true;
 };
}
