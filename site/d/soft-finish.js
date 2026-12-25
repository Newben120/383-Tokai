/** Bounded CPU enhancement: calculation is cached in existing vertex colours.
 * It is NOT evaluated during rasterisation nor continuously with the camera.
 * The A exterior is identifiable in the same scene; decorative colour and all
 * historic B/C meshes stay intact. This path is only enabled in the CPU renderer.
 */
import * as T from 'three';
import {SUN} from './sky.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const steel=new Set(['steel','steelVertex','brushed']),sane=(n,sum)=>Math.pow(clamp(n,0,1),sum);
export function staticFinishes(cars,palette,field){
 const entries=[],materials=new Map(),seen=new Set(),vec=new Float32Array(3);let bound=false,last='';
 function bind(){
  if(bound)return; if(!cars.some(c=>c.body?.children.length))return;bound=true;
  for(const car of cars){
    if(!car.body)continue;
    car.body.traverse(o=>{
     if(!o.isMesh||o.isInstancedMesh||!o.name.startsWith('A/shell_')||Array.isArray(o.material))return;
     const original=o.material,key=original.name.replace('D/CPU/','');
     if(!steel.has(key)&&key!=='roof')return;
     const g=o.geometry,position=g.attributes.position,n=g.attributes.normal;
     if(!position||!n||seen.has(g))return;seen.add(g);
     let copy=materials.get(original);if(!copy){copy=original.clone();copy.vertexColors=true;copy.name=original.name+'/prelit';materials.set(original,copy);}
     const old=g.attributes.color, base=old?old.array:null,colors=new T.Float32BufferAttribute(new Float32Array(position.count*3),3);g.setAttribute('color',colors);o.material=copy;
     // Store only indices into a small palette. This keeps six-car or modal
     // day/night switches inexpensive, without allocating vertex colours per tick.
     const grouping=new Uint8Array(position.count),occlusion=new Uint8Array(position.count);
     for(let i=0;i<n.count;i++){
      const y=position.getY(i),nz=n.getZ(i),ny=n.getY(i),nx=n.getX(i),az=Math.atan2(nz,nx),azQ=((Math.floor(12*(az/(2*Math.PI)+.5))%12)+12)%12;
      const elev=Math.max(0,Math.min(13,Math.floor(7*(Math.asin(clamp(ny,-1,1))/(Math.PI/2)+1))));
      grouping[i]=12*elev+azQ;
      occlusion[i]=Math.round(255*(.84+.16*clamp((y-.79)/.38,0,1)));
     }
     entries.push({o,g,old,original,colors,base,grouping,occlusion,roof:key==='roof'});
    });
  }
 }
 const table=Array.from({length:2},()=>new Float32Array(168*3)),warm=[1.03,.995,.948];
 function update(time){
  bind();const key=time+Number(field.active)+Number(bound);if(key===last)return;last=key;
  // RGBM samples are fixed world/track horizon lobes, not live/planar reflections.
  // Registered train axis straight at bake time. Vertical normal buckets retain
  // the shoulder's sky and lower flank's ballast; rough metal mixes a wide field.
  for(let r=0;r<2;r++){
   const out=table[r];
   for(let el=0;el<14;el++)for(let az=0;az<12;az++){
    const elev=((el+.5)/14*2-1)*Math.PI/2,a=((az+.5)/12-.5)*Math.PI*2;
    const nx=Math.cos(a)*Math.cos(elev),ny=Math.sin(elev),nz=Math.sin(a)*Math.cos(elev);
    // A broad multi-direction metal transport proxy, independent of camera pose.
    field.sample(time,nx,ny,nz,vec,true);
    const room=SUN[time].skyLight;
    for(let j=0;j<3;j++){
     const sat=Math.pow(clamp(vec[j]/(.19+.52*room),0,2.3),.53);
     const grade=(.75+.26*sat)*(1+.095*ny)*warm[j];
     out[(el*12+az)*3+j]=r?.85+.15*grade:grade;
    }
   }
  }
  for(const v of entries){const {colors,grouping:g,base,occlusion:o,roof}=v,arr=colors.array,t=table[roof?1:0];for(let i=0,y=0;i<g.length;i++,y+=3){
    const k=g[i]*3,w=o[i]/255;arr[y]=t[k]*w*(base?.[y]??1);arr[y+1]=t[k+1]*w*(base?.[y+1]??1);arr[y+2]=t[k+2]*w*(base?.[y+2]??1);
   }colors.needsUpdate=true;}
 }
 function dispose(){for(const e of entries){e.o.material=e.original;if(e.old)e.g.setAttribute('color',e.old);else e.g.deleteAttribute('color')}materials.forEach(m=>m.dispose());entries.length=0;seen.clear()}
 return {update,bind,dispose,stats:()=>({geometry:entries.length,vertices:entries.reduce((s,e)=>s+e.grouping.length,0),materials:materials.size})};
}
