"""F. Compare the provider's exact private deployment tar with the release source. No credential or private tenant IDs are saved."""
from pathlib import Path as P
import hashlib,json,sys,tarfile,datetime,zipfile
R=P(__file__).resolve().parents[1];T=R.parent/'383-site-release.tar';S=R/'site'
sha=lambda b:hashlib.sha256(b).hexdigest()
def files(d):return {p.relative_to(d).as_posix():sha(p.read_bytes()) for p in d.rglob('*') if p.is_file()}
with tarfile.open(T) as z:actual={x.name[5:]:sha(z.extractfile(x).read()) for x in z.getmembers() if x.isfile() and x.name.startswith('dist/')}
local=files(S);assert all(actual.get(k)==v for k,v in local.items());extra=sorted(set(actual)-local.keys());assert set(extra)<=set(['.openai/hosting.json']),extra
data={'verified_jst':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(),'site_title':'383系 しなの｜六両の車両図鑑','url':'（非公開の旧プレビュー）','audience':'本人限定。許可ユーザー1、追加編集者0、グループ0、外部ゲスト0。制作前と同一。','version':5,'version_id':'(removed)','commit':'cee7cdd315b5172289d9c226b136bbc8d5470ac8','provider_status':'succeeded','provider_deployment_id':'(removed)','provider_updated':'2026-12-24T08:06:41.276861Z','bundle_sha256':sha(T.read_bytes()),'user_site_files':len(local),'extra_platform_files':extra,'all_source_files_byte_identical_in_provider_bundle':True,'bound_http_test':json.loads((R/'qa/f/hosted-release/session.json').read_text()),'limits':'確認は配信成功＋同一アーカイブの実HTTP経由での六両確認。本人のiOS実機・ログイン後の本番表示ではない。','webgl':'WebGL2 / SwiftShaderとCPU Canvas2Dは別々に計測。','handoff':'docs/START-HERE.md、docs/quality-ratings.json、STATUS.jsonから再開。このサイトはJR東海の公式コンテンツではありません。'}
assert data['bound_http_test']['archive_sha256']==data['bundle_sha256'] and all(q['pass'] for q in data['bound_http_test']['checks'])
(R/'docs/RELEASE.json').write_text(json.dumps(data,indent=2,ensure_ascii=False));print(len(local),extra,data['bundle_sha256'])
