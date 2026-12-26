"""STATUS.json: hashes of every tracked file (written for Phase 2.1, still in use).
   python3 tools/status21.py           refresh the list
   python3 tools/status21.py --check   compare the working copy with it"""
import datetime,hashlib,json,subprocess,sys
from pathlib import Path
R=Path(__file__).resolve().parents[1];F=R/'STATUS.json';d=json.loads(F.read_text())
names=[n for n in subprocess.run(['git','-C',str(R),'ls-files','-z'],capture_output=True,check=True,text=True).stdout.split('\0') if n and n!='STATUS.json' and (R/n).is_file()]
sha={n:hashlib.sha256((R/n).read_bytes()).hexdigest() for n in sorted(names)}
if '--check' in sys.argv:
    bad=[n for n in sorted(set(sha)|set(d['sha'])) if sha.get(n)!=d['sha'].get(n)];print('一致' if not bad else '不一致',len(sha),*bad[:40],sep='\n' if bad else ' ');sys.exit(bool(bad))
d['timestamp']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat();d['sha']=sha
F.write_text(json.dumps(d,indent=2,ensure_ascii=False));print(len(sha))
