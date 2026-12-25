// Resolve the site's bundled Three.js for Node-side geometry checks.
import {registerHooks} from 'node:module';
const three=new URL('../../../site/vendor/three.module.js',import.meta.url).href;
registerHooks({resolve:(s,c,n)=>s==='three'?{url:three,shortCircuit:true,format:'module'}:n(s,c)});
