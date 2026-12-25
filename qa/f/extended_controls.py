from rig import *
with Bench('extended-ops24',920,600,webgl=False) as b:
 p=b.page
 def click(q):
  p.locator(q+':visible').first.click(timeout=20000);b.spin(1,1/60,False)
 def turn(key,k):click(f'[data-choose="{key}"][data-value="{k}"]')
 click('[data-mode="lab"]');turn('tab','salon')
 old=b.page.evaluate('unit.state.footrest');click('[data-toggle="footrest"]');c0=b.spin(8,.13,False)
 b.check('Green footrest toggle mechanism','()=>unit.state.footrest && unit.state.motion.footrest>.9999')
 click('[data-preset="footrestView"]');b.check('Green footboard optics','()=>unit.state.view==="footrestView" && unit.state.selected===1')
 click('[data-car="2"]');click('[data-toggle="footrest"]');b.spin(8,.13,False)
 b.check('Regular footrest release','()=>!unit.state.footrest && unit.state.motion.footrest<.00001')
 turn('tab','run');turn('direction','1');p.locator('#r-speed').fill('90');b.spin(55,.2,False)
 b.check('Selected car lateral force comparison',"()=>document.querySelector('#lateralV').textContent.includes('m/s²') && !document.querySelector('#lateralV').textContent.includes('…')")
 click('[data-close]');click('#views');click('[data-preset="underR"]');b.check('Right side underfloor preset','()=>unit.ui.rig.id==="underR"')
 for view,no in [('panorama1D',1),('frontpartition',1),('wash',1),('washroom',1),('footrestView',1)]:
  click('#views');click('[data-preset="'+view+'"]');b.check('Preset '+view,'()=>unit.state.view==="'+view+'"')
 b.check('No errors or missing modules',not b.meta['errors'] and not b.meta['missing'])
