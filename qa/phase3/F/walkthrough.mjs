/** The whole tour with the buttons a visitor has, nothing set from inside: car, viewpoint, interior tab and its switches. Half-way pictures of
 * the reversing seats are taken by stepping the clock. Each step also checks that the state really changed.
 *   [CASE=doors|seats|walk] node qa/phase21/F/shoot.mjs --site site --js qa/phase3/F/walkthrough.mjs --out DIR --size 1200x800 */
import {writeFile} from 'node:fs/promises';import {join} from 'node:path';
page.setDefaultTimeout(9000);
const out=process.argv[process.argv.indexOf('--out')+1],only=process.env.CASE,log=[];let bad=0;
const click=async sel=>{const l=page.locator(sel).filter({visible:true}).first();await l.scrollIntoViewIfNeeded();await l.click();};
const run=(sec,dt=1/30)=>page.evaluate(([n,dt])=>{for(let i=0;i<n;i++)unit.update(dt);unit.update(0);unit.ui.refresh?.();unit.ui.tick?.(true);},[Math.round(sec/dt),dt]);
const motion=()=>page.evaluate(()=>{const m=unit.state.motion;return Object.fromEntries(['rotate','table','footrest','recline','saloon','wc','cabin'].map(k=>[k,+Number(m[k]??0).toFixed(3)]));});
const shot=async tag=>{await page.evaluate(()=>{unit.update(0);unit.renderer.render?.(unit.scene,unit.camera);});await page.screenshot({path:join(out,tag+'.png')});};
const check=(name,v,d)=>{log.push([name,!!v,d]);if(!v)bad++;console.log((v?'○ ':'× ')+name,d===undefined?'':JSON.stringify(d));};
const car=async n=>{await page.evaluate(()=>document.querySelector('[data-close]')?.click());const l=page.locator('button').filter({visible:true});const k=await l.evaluateAll((a,n)=>a.findIndex(b=>new RegExp('^\\s*'+n+'(号車)?').test(b.textContent)&&b.textContent.trim().length<9),n);if(k<0)throw Error('no button for car '+n);await l.nth(k).click();await run(.1);check(n+'号車を選ぶ',await page.evaluate(()=>unit.state.selected)===n);};
const view=async id=>{await click('[data-open=views]');await click('[data-preset='+id+']');await run(1.2);check('視点 '+id,await page.evaluate(()=>unit.ui.rig.id)===id);};
const lab=async()=>{await click('[data-mode=lab]');await click('[data-choice="tab"][data-value="salon"], [data-key="tab"][data-value="salon"], .tabs button:has-text("車内")');};
if(!only||only==='doors'){
 await car(3);await view('deck');await lab();
 let a=await motion();await click('[data-toggle=saloon]');await run(3);let b=await motion();check('客室扉',a.saloon!==b.saloon,[a.saloon,b.saloon]);await shot('door-a');
 await click('[data-toggle=saloon]');await run(3);check('客室扉を戻す',(await motion()).saloon===a.saloon);await shot('door-b');
 await click('[data-mode=view]');await view('toilet');await lab();a=await motion();await click('[data-toggle=wc]');await run(3);b=await motion();check('便所の扉',a.wc!==b.wc,[a.wc,b.wc]);await shot('wc');
 a=await motion();await click('[data-toggle=cabin]');await run(1);b=await motion();check('車内照明',a.cabin!==b.cabin,[a.cabin,b.cabin]);await shot('lights-off');await click('[data-toggle=cabin]');await run(1);
}
for(const n of [1,2])if(!only||only==='seats'+n){
 await car(n);await view('seat');await lab();
 // The switches keep their positions from car to car: start each car with everything put away.
 for(const k of ['table','footrest'])if((await motion())[k]>.5)await click('[data-toggle='+k+']');await page.locator('[data-range=recline]').fill('0');await run(3);
 await click('[data-toggle=table]');await run(3);let m=await motion();check(n+'号車 テーブルを出す',m.table>.99,m.table);await shot('table'+n);
 await page.locator('[data-range=recline]').fill('1');await run(2);m=await motion();check(n+'号車 倒す',m.recline>.95,m.recline);await shot('recline'+n);
 await click('[data-toggle=footrest]');await run(2);m=await motion();check(n+'号車 足掛け',m.footrest>.99,m.footrest);
 // Reversing first puts tables and backs away, then turns.
 await click('[data-toggle=rotate]');const seen=[];let half=0;for(let i=0;i<60;i++){await run(.15);m=await motion();seen.push([m.rotate,m.table,m.recline]);if(!half&&m.rotate>.18){half=1;await shot('turning-a'+n);}if(half===1&&m.rotate>.45){half=2;await shot('turning-b'+n);}if(m.rotate>=1)break;}
 check(n+'号車 回転前に収納',seen.every(q=>q[0]<=0||q[0]>=1||q[1]<.02&&q[2]<.02),seen.filter(q=>q[0]>0).slice(0,2));check(n+'号車 反転し終える',m.rotate>=1,m.rotate);
 await run(3);m=await motion();check(n+'号車 反転後に再び展開',m.table>.99,m.table);await shot('turned'+n);await click('[data-toggle=rotate]');await run(8);check(n+'号車 元へ戻す',(await motion()).rotate===0);
}
if(!only||only==='walk'){
 await car(1);await view('cab');await shot('cab1');await view('frontpartition');await shot('partition1');await car(6);await view('cab');await shot('cab6');await view('nagoyaPartition');await shot('partition6');
 await car(5);await view('walk');const a=await page.evaluate(()=>unit.camera.position.toArray());await page.keyboard.down('w');for(let i=0;i<20;i++)await run(.1);await page.keyboard.up('w');const b=await page.evaluate(()=>unit.camera.position.toArray());check('歩く',Math.hypot(b[0]-a[0],b[2]-a[2])>.5,[a[0],b[0]].map(v=>+v.toFixed(2)));await shot('walk5');
}
await writeFile(join(out,(only??'all')+'.json'),JSON.stringify(log,null,1));console.log(bad?'NG '+bad:'OK all steps');if(bad)process.exitCode=1;
