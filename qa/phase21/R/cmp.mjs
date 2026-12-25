// Current loft profile at u=0 beside the photograph solution.
import {readFileSync} from 'node:fs';
import {chart} from '../../../site/a/head-loft.js';
import {apronChart} from '../../../site/a/apron.js';
const f=chart(1),j=JSON.parse(readFileSync(process.argv[2])).profile;
const S=[];for(let q=.842;q<=3.444;q+=.002)S.push([q,...f(0,q)]);
const g=apronChart(f,1);console.log('model hull edge',f(0,.842).slice(0,2).map(v=>v.toFixed(3)),'knee',g(.0001,.66).slice(0,2).map(v=>v.toFixed(3)),'foot',g(.0001,1).slice(0,2).map(v=>v.toFixed(3)));
for(const [k,[x,y]] of Object.entries(j)){const c=S.reduce((a,b)=>Math.abs(b[2]-y)<Math.abs(a[2]-y)?b:a);console.log(k.padEnd(18),'photo',x.toFixed(3),y.toFixed(3),' model x at same y',c[1].toFixed(3),' dx(mm)',((x-c[1])*1000).toFixed(0),'q',c[0].toFixed(3))}
