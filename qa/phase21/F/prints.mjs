/** Contact sheets of every roll print in place. NO=1|6 KIND=front|side SHEET=file.png */
import {writeFileSync} from 'node:fs';
const u=await page.evaluate(async({NO,KIND})=>{
 const a=unit,s=a.state,T=await import('three');a.setQuality('standard');Object.assign(s,{solo:true,forceDetail:true,time:'day',selected:NO});const id=KIND==='front'?'frontRoll':'sideRoll',n=KIND==='front'?19:30;
 a.ui.rig.switchTo(id,NO);a.update(1/60);a.update(0);const W=300,H=KIND==='front'?170:190,C=6,cv=document.createElement('canvas');cv.width=W*C;cv.height=H*Math.ceil(n/C);const x=cv.getContext('2d');x.font='16px sans-serif';
 a.renderer.setDrawingBufferSize(W,H,1);const cam=a.camera;const blank=[];
 for(let k=1;k<=n;k++){a.lab.setBlind(KIND,k);const b=()=>KIND==='front'?s.motion.blinds.front:s.motion.blinds.side[NO-1];for(let i=0;i<3000&&(i<3||b().moving);i++)a.lab.update(s,1/30);
  a.update(0);cam.aspect=W/H;cam.updateProjectionMatrix();a.renderer.setDrawingBufferSize(W,H,1);a.renderer.render(a.scene,cam);const px=((k-1)%C)*W,py=Math.floor((k-1)/C)*H;x.drawImage(a.renderer.domElement,px,py,W,H);
  const d=x.getImageData(px+W*.35,py+H*.35,W*.3,H*.3).data;let lo=255,hi=0;for(let i=0;i<d.length;i+=4){lo=Math.min(lo,d[i+1]);hi=Math.max(hi,d[i+1])}if(hi-lo<30)blank.push(k);x.fillStyle='#ff0';x.fillText(String(k),px+5,py+17);}
 return {png:cv.toDataURL('image/png').split(',')[1],blank};
},{NO:+process.env.NO,KIND:process.env.KIND});
writeFileSync(process.env.SHEET,Buffer.from(u.png,'base64'));console.log('PRINTS',process.env.KIND,process.env.NO,'絵柄差の小さいコマ',JSON.stringify(u.blank));
