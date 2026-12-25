"""Responsive preload photograph from the actual 3D output (not an AI mockup)."""
from capture_source import viewer_folder
from pathlib import Path as P
from PIL import Image
import json
R=P(__file__).resolve().parents[1];F=viewer_folder(R/'qa');s=json.loads((F/'session.json').read_text());r=next(x for x in s['captures'] if x['view']=='hero' and x['car']==1 and not x['hud'])
p=F/r['file'];im=Image.open(p).convert('RGB');im.thumbnail((1140,725));im.save(R/'site/splash.webp',format='WEBP',quality=84,method=5)
(R/'site/splash-credit.json').write_text(json.dumps({'source':'actual display capture','phase':'383/A4 Phase1','creation':'A–E 3D、F integration/camera/QA','jst':r['jst'],'saved_jst':r['saved'],'capture_environment':s['initial']['renderer'],'original':r['file'],'source_sha256':r['sha256']},ensure_ascii=False,indent=2))
