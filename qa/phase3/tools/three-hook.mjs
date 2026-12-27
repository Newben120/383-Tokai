import {registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';
registerHooks({resolve(s,c,n){return s==='three'?{url:pathToFileURL('/home/user/383-Tokai/site/'+'./vendor/three.module.js'.replace('./','')).href,shortCircuit:true}:n(s,c)}});
