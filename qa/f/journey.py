"""F — Use the actual walkthrough camera and all 6 live car shells. Step along
the interior center aisle both ways, contain the gaze inside door capacity,
do not conflate selected-car teleport presets with a continuous walkthrough.
"""
from rig import *
with Bench('journey24',680,390,webgl=False) as b:
 p=b.page
 rows=p.evaluate("""()=>{
 const u=unit,s=u.state,r=u.ui.rig,note=r.notice,refresh=r.onChange;r.notice=()=>{};r.onChange=()=>{};
 function prepare(dir,source,solo=false,open=true){r.switchTo('walk',source,true);Object.assign(s,{solo,saloon:open,direction:dir,radius:300,cant:105,speed:dir?95:0,tilt:true});for(let i=0;i<45;i++)u.update(.2);
  r.eye.x=0;r.eye.z=0;r.sync();}
 const cases=[];
 for(const dir of [0,1,-1])for(const reverse of [false,true]){
  const src=reverse?6:1,dst=reverse?1:6,dx=reverse?.065:-.065;
  prepare(dir,src);
  let seq=[src],jump=[],maxStep=0,blocking=null;const first=r.eye.clone().applyMatrix4(r.anchor.matrixWorld);
  let prev=first.clone(),num=0;while(num++<2500){const old=s.selected;r.walkMove(dx,0);r.sync();const at=r.eye.clone().applyMatrix4(r.anchor.matrixWorld);let m=at.distanceTo(prev);if(!Number.isFinite(m))throw new Error('NaN');
  if(old!==s.selected){seq.push(s.selected);jump.push({from:old,to:s.selected,distance:m,deltaY:at.y-prev.y});}
  maxStep=Math.max(maxStep,m);if(s.selected===dst&&Math.sign(dx)*r.eye.x>=-.1)break;
  if(m<.000001&&old===s.selected){blocking=[s.selected,r.eye.toArray()];break}prev=at}
  cases.push({dir,src,dst,seq,jump,maxStep,steps:num,blocking});
 }
 prepare(0,1);r.eye.z=0;for(let i=0;i<40;i++)r.walkMove(0,.06);const shellStops={seat:r.eye.z,car:s.selected};
 prepare(0,2,true);for(let i=0;i<450;i++)r.walkMove(-.08,0);Object.assign(shellStops,{soloStays:s.selected===2,soloEnd:r.eye.x});
 prepare(0,2,false,false);for(let i=0;i<450;i++)r.walkMove(-.08,0);Object.assign(shellStops,{closedStays:s.selected===2,closedEnd:r.eye.x});
 r.notice=note;r.onChange=refresh;return {cases,shellStops}
 }""");b.meta['journey']=rows;b.store()
 for q in rows['cases']:
  print(q,flush=True)
  b.check('Continuous '+str((q['dir'],q['src'],q['dst'])),len(q['seq'])==6 and q['seq'][-1]==q['dst'] and q['blocking'] is None,required=False)
 for k in ['soloStays','closedStays']:
  b.check(k,rows['shellStops'][k])
 b.check('Seats block sideways',abs(rows['shellStops']['seat'])<.18)
 dump(b.out/'paths.json',rows)
