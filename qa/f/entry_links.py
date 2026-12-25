"""F: valid + malformed URL entry requests, backend restart, live catalogue filters."""
from rig import *
with Bench('entry-links',640,450,webgl=False) as b:
 p=b.page
 def app(url):
  p.goto('https://bench383.invalid/'+url,wait_until='domcontentloaded');return p.evaluate("async()=>{window.unit=await(await import('./main.js')).exhibition;return [unit.state.view,unit.state.selected,unit.state.time,unit.state.backend]}")
 p.goto('https://bench383.invalid/rolls.html',wait_until='domcontentloaded')
 cards=p.locator('article[data-status]');b.check('49 independent physical entries',cards.count()==49)
 opts=p.locator('#scope option').all_text_contents()
 for opt in opts[1:]:
  p.select_option('#scope',label=opt);n=p.locator('article[data-status]:visible').count()
  b.check('Filtered '+opt,p.locator('#count').inner_text()==str(n)+'コマ')
 p.select_option('#scope',index=0)
 href=p.locator('a[href*="reel=side"][href$="frame=22"]').get_attribute('href');v=app(href)
 b.check('Direct winding link selects side22 only on car 2',p.evaluate("()=>unit.state.view==='sideRoll'&&unit.state.motion.blinds.side[1].target===22&&unit.state.motion.blinds.side[0].target===8"))
 v=app('index.html?render=cpu&view=underR&car=4&sky=night');b.check('Camera + time restored',(v[:3]==['underR',4,'night']))
 p.locator('[data-open="settings"]').first.click();p.locator('[data-act="backend"]').click()
 p.wait_for_load_state('domcontentloaded');v=p.evaluate("async()=>{window.unit=await(await import('./main.js')).exhibition;return [unit.state.view,unit.state.selected,unit.state.time,unit.state.backend]}")
 b.check('Automatic backend kept camera, car and time',v[:3]==['underR',4,'night'] and 'render=cpu' not in p.url)
 v=app('index.html?render=cpu&view=__not_a_view&car=30&sky=prototype');b.check('Invalid entries use safe supported defaults',v[:3]==['hero',1,'day'])
 b.check('No external or missing assets on real batch',not b.meta['errors'] and not b.meta['missing'] and not b.meta['failed'])
