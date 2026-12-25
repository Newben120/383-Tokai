// The geometry inventory of regression.py without Python Playwright: OUT=x.json node qa/phase21/F/shoot.mjs --js qa/phase21/F/snapshot.mjs [--site OLD/site]
import {readFileSync,writeFileSync} from 'node:fs';
const src=readFileSync(new URL('./regression.py','file://'+process.cwd()+'/qa/phase21/F/'),'utf8').split('SNAPSHOT=r"""')[1].split('"""')[0];
const r=await page.evaluate('('+src+')()');writeFileSync(process.env.OUT,JSON.stringify(r));
for(const c of r.cars)console.log(c.id,JSON.stringify(c.stats));
