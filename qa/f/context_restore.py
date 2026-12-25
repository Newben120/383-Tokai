from rig import *
with Bench('context-restore-validation',480,300,webgl=True) as b:
 p=b.page
 p.evaluate("""()=>{unit.ui.rig.switchTo('rear',6);unit.state.time='night';unit.state.door=true;unit.state.radius=900;unit.lab.setBlind('side',22,6);unit.update(0);
 window.ext=unit.renderer.getContext().getExtension('WEBGL_lose_context');if(!ext)throw Error('injection unavailable');ext.loseContext()}""")
 p.wait_for_selector('#retry',state='visible');b.check('CPU rescue available while paused',p.locator('#retry').inner_text()=='CPU互換描画で再開')
 p.evaluate("()=>{setTimeout(()=>window.ext.restoreContext(),100)}");p.wait_for_url('**/*?car=6*',timeout=100000)
 resumed=p.evaluate("""async()=>{window.unit=await(await import('./main.js')).exhibition;unit.update(.016);unit.render();const gl=unit.renderer.getContext();return {selected:unit.state.selected,view:unit.state.view,time:unit.state.time,door:unit.state.door,radius:unit.state.radius,mute:unit.state.muted,frame:unit.state.motion.blinds.side[5].target,gl:gl.getError(),textures:unit.stats().textures}}""")
 dump(b.out/'restored.json',resumed)
 b.check('Full rebuild with preserved selection and inputs',resumed['selected']==6 and resumed['view']=='rear' and resumed['time']=='night' and resumed['door'] and resumed['frame']==22 and resumed['radius']==900 and resumed['mute'])
 b.check('Fresh WebGL resources render cleanly',resumed['gl']==0 and resumed['textures']>0)
 # Do not delay a consecutive failure with an expensive readback.
 # Second failure within 90s should select CPU, not spin.
 dump(b.out/'before-second.json',p.evaluate("()=>({href:location.href,last:sessionStorage.getItem('383-last-gl-loss'),at:Date.now(),first:unit.timing.first})"))
 p.evaluate("()=>{window.ext=unit.renderer.getContext().getExtension('WEBGL_lose_context');ext.loseContext()}");p.wait_for_selector('#retry',state='visible')
 p.evaluate("()=>{setTimeout(()=>window.ext.restoreContext(),130)}");p.wait_for_url(lambda url:'render=cpu' in url,timeout=150000)
 two=p.evaluate("async()=>{window.unit=await(await import('./main.js')).exhibition;unit.update(0);unit.render();return [unit.renderer.isSoftwareRenderer,unit.state.selected,unit.stats().draw,unit.state.time]}")
 b.shoot('after-repeat-cpu',None)
 b.check('Repeated GPU failure uses same live CPU vehicle',two[0] and two[1]==6 and two[2]>0 and two[3]=='night')
