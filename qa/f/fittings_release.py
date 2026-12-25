from rig import *
with Bench('extras-release',960,576,webgl=True) as b:
 for name,opt in [('accessible-open','toilet:1:day:high:{"wc":true}:20'),('ordinary-western','toilet:5:day:high:{"wc":true}:20'),('japanese','toilet:3:day:high:{"wc":true}:20'),('gents','urinal:3:day:high:{"wc":true}:20'),('observation-15','nagoyaObservation:6:day:high:{"rotate":true,"saloon":false}:48'),('night-entry','deck:3:night:standard:{"cabin":true}:24')]:b.shoot(name,view(opt))
 b.check('No hardware-context errors in six final interior views',not any(a['gl'] for a in b.meta['captures']))
 b.check('No missing component or script',not any(b.meta[k] for k in ['missing','errors','failed']))
