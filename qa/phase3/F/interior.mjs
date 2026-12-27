/** Phase 3: every in-car viewpoint of the six cars, by the app's own preset names.
 *   node qa/phase21/F/shoot.mjs --site DIR --out DIR --size 1000x750 --js qa/phase3/F/interior.mjs
 *   CARS=1,6 ONLY=cab,salon  limits the list.  TIME=night  SET=table=1,recline=.6 */
const cars=(process.env.CARS||'1,2,3,4,5,6').split(',').map(Number),only=process.env.ONLY?.split(','),
 set=Object.fromEntries((process.env.SET||'').split(',').filter(Boolean).map(v=>v.split('=')).map(([k,v])=>[k,+v]));
const names=await page.evaluate(()=>unit.cars.map(c=>Object.keys(c.c.views)));
await shoot({tag:'zz',view:'salon',no:cars[0]});
for(const no of cars)for(const v of names[no-1]){
 if(only?!only.includes(v):!/salon|seat|moquette|footrest|rack|Door|table|deck|cab|panorama|partition|Counter|Hall|nagoya|toilet|wash|urinal|sanitary|aisles/i.test(v))continue;
 try{await shoot({tag:no+'-'+v,view:v,no,time:process.env.TIME||'day',opt:{solo:false,...set},ticks:Object.keys(set).length?60:1,dt:1/15})}catch(e){console.log(no,v,e.message)}
}
