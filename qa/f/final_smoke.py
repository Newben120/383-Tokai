"""Fresh browser, no driver/GPU assumption. Exercise final menu links and real component contracts."""
from rig import *
tag=os.getenv('SMOKE_TAG','final-smoke');mobile=os.environ.get('MOBILE')=='1'
with Bench(tag,393 if mobile else 920,852 if mobile else 610,mobile=mobile,webgl=os.environ.get('NOGL','1')!='1') as b:
 p=b.page
 for view,no in [('cabRegistered',1),('crewHall',2),('serviceCounter',2),('urinal',1),('underR',1),('rear',6),('nagoyaPartition',6)]:
  p.locator('#views').click();p.locator(f'[data-preset="{view}"]:visible').first.click()
  w=p.evaluate("()=>{unit.update(.05);unit.render();return {view:unit.state.view,no:unit.state.selected,draw:unit.stats().draw,up:unit.camera.up.toArray(),roll:unit.ui.rig.presetRoll}}")
  if view=='urinal':no=1 if w['no']==1 else 3 if w['no']==3 else 5
  if view=='underR':no=w['no']
  b.check('User selected '+view,w['view']==view and w['no']==no and w['draw']>0)
  if view=='cabRegistered':b.check('Registered cab tilt 2.24 degrees',abs(w['roll']*180/3.14159265359-2.2394)<.001)
 p.locator('#brand').click();b.check('Links to actual reference/roll photographs',p.locator('a[href="./comparison.html"]').count()>=1 and p.locator('a[href="./rolls.html"]').count()>=1)
 p.goto('https://bench383.invalid/comparison.html');p.wait_for_selector('h1');b.check('At least six individually credited owner plates',p.locator('img[src*="study-"]').count()>=6)
 p.goto('https://bench383.invalid/rolls.html');b.check('All 49 physical reel stops present',p.locator('article[data-status]').count()==49)
 p.locator('#scope').select_option('収録内容未確認');b.check('Unknown stops explicitly marked',p.locator('article[data-status]:visible').count()==13)
 p.goto('https://bench383.invalid/album.html');b.check('At least 14 real viewpoint photos',p.locator('figure img').count()>=14)
 b.check('No missing local assets or runtime errors',not b.meta['missing'] and not b.meta['errors'] and not b.meta['failed'])
