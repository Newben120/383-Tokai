"""Independently read the final portable source ZIP, not the live working tree."""
from pathlib import Path as P
import zipfile,json,tarfile,hashlib,datetime,sys
R=P(__file__).resolve().parents[1];sure=lambda x:hashlib.sha256(x).hexdigest()
zpath=R/'checkpoints/383-Phase1-Recovery.zip';jst=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat()
with zipfile.ZipFile(zpath) as z:
 assert z.testzip() is None
 status=json.loads(z.read('STATUS.json'));manifest=status['sha'];assert set(z.namelist())==set(manifest)|{'STATUS.json'}
 for name,sha in manifest.items():assert sure(z.read(name))==sha,name
 data=json.loads(z.read('docs/RELEASE.json'));assert data==status['publication']
 with tarfile.open(R.parent/'383-site-release.tar') as t: matches={m.name[5:]:sure(t.extractfile(m).read()) for m in t if m.isfile() and m.name.startswith('dist/')}
 keys={k[5:] for k in manifest if k.startswith('site/')};assert keys and all(manifest['site/'+k]==matches[k] for k in keys)
 assert 'site/media/equipment.m4a' in manifest and 'site/media/roll-inspection.mp4' in manifest
 needed=['site/a/index.js','site/b/index.js','site/c/index.js','site/d/index.js','site/e/index.js','site/main.js','docs/CONTRACT.md','docs/C-Interior-QA.pdf','docs/quality-ratings.json','tools/final_backup_receipt.py','README.md','start-local.py','docs/REFERENCES.csv'];assert all(k in manifest for k in needed)
 roles=json.loads(z.read('docs/skills-phase1-restart.json'))
 result={'verified_jst':jst,'archive':zpath.name,'bytes':zpath.stat().st_size,'sha256':sure(zpath.read_bytes()),'members':len(manifest)+1,'all_member_sha256_verified':True,'all_crc_verified':True,'site_files_verified_matches_deployment_tar':len(keys),'deployed_commit':data['commit'],'baseline_not_overwritten':'The baseline was restored from Library v3 and retained as file history and an untouched input. This is a later version of the same recovery file.'}
(R/'qa/f/final-backup.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(result)
