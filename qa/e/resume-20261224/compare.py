"""Verified v3 zip vs present E module. Extract only the explicitly authorized
three source files into a disposable temporary directory; never replace a project file."""
from pathlib import Path
import tempfile,zipfile,hashlib,json,sys,subprocess
from datetime import datetime,timezone,timedelta
import numpy as np
import matplotlib;matplotlib.use('Agg')
from matplotlib import pyplot as plt, font_manager
d=Path(__file__).resolve().parent;root=d.parents[2]
archive=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root.parent/'input/383-Phase1-Recovery.zip'
getsha=lambda s:hashlib.sha256(s).hexdigest()
with tempfile.TemporaryDirectory() as td:
 tmp=Path(td);check={}
 with zipfile.ZipFile(archive) as z:
  for n in ['motion','track','blinds']:
   data=z.read('site/e/'+n+'.js');check[n]=getsha(data)
   expected=json.load((d/'motion-before.json').open())['sha256'][n];assert expected==check[n]
   (tmp/(n+'.js')).write_bytes(data)
 (tmp/'package.json').write_text('{"type":"module"}')
 result=json.loads(subprocess.check_output(['node',str(d/'compare.mjs'),str(tmp/'motion.js')]))
now=datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
report={'createdBy':'/root/train383_e_ultra','createdJST':now,'phase':'Phase 1','archiveSHA256':getsha(archive.read_bytes()),'archivedModules':check,'currentMotionSHA256':getsha((root/'site/e/motion.js').read_bytes()),'scenarios':result,
'method':'Both actual modules in Node24 / Three r183, 120 Hz steps and identical input/formation. Traces are simulated, not recorded A4 data. First body tilt demand crossing threshold 0.00001 rad, not manufacturer trigger time.'}
(d/'tilt-before-after.json').write_text(json.dumps(report,ensure_ascii=False,separators=(',',':')))
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc';font_manager.fontManager.addfont(font)
plt.rcParams.update({'font.family':font_manager.FontProperties(fname=font).get_name(),'axes.unicode_minus':False,'font.size':10})
fig,axes=plt.subplots(1,2,figsize=(11.5,4.45),dpi=125)
fig.patch.set_facecolor('#fbf8ee');xmax=[19,20]
for ix,((k,v),ax) in enumerate(zip(result.items(),axes)):
 ax.set_facecolor('#fbf8ee');base=0 if k=='step' else 30
 for version,col,label in [('v3','#a85b18','復旧元v3・6号車'),('current','#117a76','今回・6号車')]:
  r=v[version];ts=np.array([i['t']-base for i in r['samples']]);ys=[i['tail'] for i in r['samples']]
  ax.plot(ts,ys,color=col,lw=2.4,label=label,ls='--' if version=='v3' else '-')
  t=r['tail']['t']-base;ax.axvline(t,color=col,lw=.8,alpha=.7)
 r=v['current'];ts=[i['t']-base for i in r['samples']];ax.plot(ts,[i['lead'] for i in r['samples']],color='#53616c',lw=1.1,label='今回・1号車')
 ax.set(xlim=(0,19),ylim=(-.03,1.50),xlabel='曲線指定を含む経過秒' if k=='step' else '発進指示からの経過秒',ylabel='車体の振子角 [°]')
 ax.set_title('32.4 km/hで走行中に右曲線を指示' if k=='step' else '停車中に右曲線を指定し、発進',fontsize=12,pad=14)
 ax.grid(axis='y',alpha=.2);ax.spines[['right','top']].set_visible(False)
 if ix==0:ax.legend(loc='lower right',frameon=False,fontsize=9)
 if k=='step':
  assert r['tail']['t']-v['v3']['tail']['t']>5 and 11<r['tail']['t']-r['lead']['t']<13
 else:assert r['tail']['s']-v['v3']['tail']['s']>90
fig.suptitle('振子指令が後部車に届くまで ｜ 時間遅延から実走行距離基準へ',fontsize=16,y=.98,fontweight='bold')
fig.subplots_adjust(bottom=.23,top=.81,left=.075,right=.98,wspace=.22)
fig.text(.075,.085,'A4・1号車中心→6号車中心 107.03 m ／ R300 m・カント0 mm ／ 各車体中心の挙動　※定置実験モデルの比較で、実車計測結果ではありません。',fontsize=9,color='#485762')
fig.savefig(d/'tilt-comparison-original.png',facecolor=fig.get_facecolor())
fig.text(.075,.027,'383系 Phase 1 ｜ 開発・数値試験・可視化・検証：Agent E（train383_e_ultra） ｜ '+now+' ｜ Node 24 / Three r183 / 120 Hz',fontsize=8,color='#52616b')
fig.savefig(d/'tilt-comparison.png',facecolor=fig.get_facecolor());plt.close(fig)
print(json.dumps({k:{v:{'lead':r['lead'],'tail':r['tail']} for v,r in p.items()} for k,p in result.items()},indent=2))
