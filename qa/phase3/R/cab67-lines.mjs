// Edges of the car 1 windscreen and of the small side window, taken from the exterior model, for cab67.py.
import fs from 'node:fs';
const P=await import('../../../site/a/nose-panorama.js'),D=.1145,S=[],o={};
for(let y=1.75;y<=2.95;y+=.05)S.push(+y.toFixed(3));
const c=u=>S.map(y=>{const [s,x]=P.station(u,y);return [x+D,y,-s];});
o.pin=c(P.U_IN);o.pout=c(P.U_OUT);o.rear=c(P.U_REAR);
o.winF=S.map(y=>[8.957+.171+D,y,-P.planS(9.128,y)]);
fs.writeFileSync(process.argv[2]||'lines.json',JSON.stringify(o));
