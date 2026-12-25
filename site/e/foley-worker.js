// Dedicated same-origin CPU task. Receives one bounded, predefined sound
// recipe at a time and transfers the deterministically generated PCM back.
// No networking, Web Audio output, timers, persistence or user data.
import {renderSample} from './foley.js';
const keys=new Set(['release','joint0','joint1','joint2','compressor','doorOpen','doorClose',
 'horn','pantoUp','pantoDown','releaseShort','apply','blend','swivel']);
self.onmessage=e=>{
 const {key,sr}=e.data??{};
 if(!keys.has(key)||!Number.isFinite(sr)||sr<8000||sr>24000){self.postMessage({key:null});return;}
 const pcm=renderSample(key,sr);
 self.postMessage({key,pcm},[pcm.buffer]);
};
