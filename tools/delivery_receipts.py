"""F: cross-read final downloadable artifacts; independent of blend/Three/QA fixture."""
from pathlib import Path as P
from io import BytesIO
import zipfile,json,hashlib,datetime,subprocess
from PIL import Image
R=P(__file__).resolve().parents[1];X=R/'exports';Z=X/'383-A4-Images-and-QA.zip'
with zipfile.ZipFile(Z) as z:
 assert z.testzip() is None
 names=z.namelist();assert len(names)==len(set(names)) and all(not n.startswith('/') and '..' not in P(n).parts for n in names)
 sets=[]
 for k,ptr in [('01-viewer',23),('01-viewer/equipment-open',6),('02-rolls',49)]:
  originals=sorted(n for n in names if n.startswith(k+'/original/') and n.endswith('.png'));assert len(originals)==ptr
  for n in originals:
   i=Image.open(BytesIO(z.read(n)));i.load();c=Image.open(BytesIO(z.read(k+'/credited/'+P(n).stem+'.jpg')));c.load();assert i.width==c.width and c.height>=i.height+37
  sets.append([k,len(originals)])
 proof=json.loads(z.read('05-tests/f/final-backup.json'));h=json.loads(z.read('05-tests/f/hosted-release/session.json'));release=json.loads(z.read('06-docs/RELEASE.json'));assert proof['deployed_commit']==release['commit'] and h['archive_sha256']==release['bundle_sha256']
 sfile=R/'checkpoints/383-Phase1-Recovery.zip';assert proof['sha256']==hashlib.sha256(sfile.read_bytes()).hexdigest()
 for n in ['04-owner-studies/a/383-A4-Rollsigns-2K.zip','04-owner-studies/b/glb-independent.json','04-owner-studies/b/glb-seat-shadow-final.json','06-docs/C-Interior-QA.pdf','04-owner-studies/d/d2/plates/01-real-reference-and-glass.jpg','04-owner-studies/e/resume-20261224/sequence-hd/383-A4-Roll-Inspection.mp4','05-tests/f/final-files.json']:assert n in names,n
 with zipfile.ZipFile(BytesIO(z.read('04-owner-studies/a/383-A4-Rollsigns-2K.zip'))) as inner:assert inner.testzip() is None and len([n for n in inner.namelist() if n.endswith('.png')])==49
 receipts={'created_jst':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(),'agent':'F','crc':'all passed','files':len(names),'original_and_credited_image_pairs':sets,'no_prefix_clobber':True,'all_source_sha_and_hosted_manifest_match':True,'review_pages':int(next(l.split(':')[1] for l in subprocess.check_output(['pdfinfo',X/'383-A4-Review.pdf']).decode().splitlines() if l.startswith('Pages:')))}
 assert receipts['review_pages']==27
 (R/'qa/f/final-delivery.json').write_text(json.dumps(receipts,ensure_ascii=False,indent=2));print(receipts)
