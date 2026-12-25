// E: isolated six-origin rig with production data. No presentation geometry.
import * as T from 'three';
import {FORMATION} from '../../site/spec.js';
import {defaults} from '../../site/e/motion.js';
export function fixture(options={}){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.025,600);
  const cars=FORMATION.map(car=>{
    const root=new T.Group(),pivot=new T.Group(),body=new T.Group();
    scene.add(root);root.add(pivot);pivot.add(body);
    root.position.x=car.x;pivot.position.y=car.pivotY;body.position.y=-car.pivotY;
    return {car,root,pivot,body};
  });
  const state={...defaults,...options};
  function move(no,x,y,z,tx=0,ty=1.9,tz=0){
    const o=cars[no-1].body;
    camera.position.copy(o.localToWorld(new T.Vector3(x,y,z)));
    camera.lookAt(o.localToWorld(new T.Vector3(tx,ty,tz)));
    camera.updateWorldMatrix(true,false);
  }
  move(2,2.6,1.57,5.15);
  return {cars,scene,camera,state,move};
}

