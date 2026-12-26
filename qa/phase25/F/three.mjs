/** Lets node load the modules under site/ : node --import ./qa/phase25/F/three.mjs SCRIPT */
import {registerHooks} from 'node:module';
const site=new URL('../../../site/',import.meta.url).href;
registerHooks({resolve(s,c,n){if(s==='three')return {url:site+'vendor/three.module.js',shortCircuit:true};return n(s,c)},load(u,c,n){return n(u,u.startsWith(site)?{...c,format:'module'}:c)}});
