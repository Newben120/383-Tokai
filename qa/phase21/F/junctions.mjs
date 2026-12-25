// The aerial seat measurement of qa/b/junctions.py without Python Playwright: node qa/phase21/F/shoot.mjs --js qa/phase21/F/junctions.mjs
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('./junctions.py','file://'+process.cwd()+'/qa/b/'),'utf8').split('evaluate("""')[1].split('""")')[0];
const r=await page.evaluate('('+src+')()');
for(const q of r)console.log(q.no,q.which,'すき間の最大(mm)',(q.maxAirGapM*1e3).toFixed(2),'座面の余裕の最小(mm)',(q.minimumTopClearanceM*1e3).toFixed(2));
