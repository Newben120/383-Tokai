from rig import *
cfg=[
('end1','hero',1,[40,2.90,4.35],[5.82,1.91,0],9.55),('end2','hero',1,[50,3.42,7.2],[7.4,1.82,0],8.65),('end3','hero',1,[32.4,3.03,4.55],[6.8,2.04,0],10.6),('end4','hero',1,[35.2,3.26,7.85],[3.87,1.91,0],12.3),
('tail2','rear',6,[-15.8,2.35,-8.95],[-2.55,1.81,0],36),('nose2','hero',1,[8.16,2.49,-8.7],[8.16,2.17,0],35),
('green2','aisles',1,[4.22,2.24,.006],[-3.8,2.32,0],60),('reg2','aisles',2,[6.47,2.40,0],[-5.9,2.39,0],65),
('cab2','cabCompare',1,None,None,70)]
with Bench('match-probe',640,428) as b:
 for name,view,no,eye,target,fov in cfg:
  o={'view':view,'no':no,'time':'day','quality':'standard','opt':{'wc':True},'fov':fov}
  if eye:o.update(eye=eye,target=target)
  b.shoot(name,o)
