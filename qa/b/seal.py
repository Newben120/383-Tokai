"""Inventory only B's deliverable sources, scripts and QA plates. Does not overwrite F's recovery."""
from pathlib import Path
from datetime import datetime,timezone,timedelta
import json,hashlib
r=Path(__file__).resolve().parents[2]
items=[];base=r/'qa/b'
for glob in ['site/b/*.js','docs/B*','qa/b/*.mjs','qa/b/*.py','qa/b/bench.html',
 'qa/b/mechanical-qa.json','qa/b/surface-audit.json','qa/b/glb-independent.json','qa/b/glb-seat-shadow-checkpoint.json','qa/b/glb-seat-shadow-final.json','qa/b/roof-junctions/session.json',
 'qa/b/registered-release/*','qa/b/proof/*','qa/b/motion/B-motion-probe.jpg','qa/b/motion/session.json']:
 for p in sorted(r.glob(glob)):
  if not p.is_file():continue
  buf=p.read_bytes();items.append({'file':str(p.relative_to(r)),'bytes':len(buf),'sha256':hashlib.sha256(buf).hexdigest()})
(base/'B-manifest.json').write_text(json.dumps({'author':'B / train383_b_ultra','sealedJST':datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds'),'description':'Source and evidence integrity hashes. Old v3 stays in the separate recovery archive. Detailed raw local visual samples remain in qa/b/visual-* as listed in qa/b/proof/comparisons.json.','files':items},ensure_ascii=False,indent=2))
print(len(items),'B source/evidence files')
