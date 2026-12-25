"""Non-interactive, crash-resilient capture at the agreed 10 minute boundaries (JST)."""
import sys,subprocess,time,datetime,os
from pathlib import Path
r=Path(__file__).resolve().parents[1]
start=datetime.datetime.fromisoformat('2026-12-24T15:47:26+09:00').timestamp()
for n in range(1,9):
 t=start+600*n
 if time.time()>t+300:continue
 time.sleep(max(0,t-time.time()))
 result=subprocess.run([sys.executable,str(r/'tools/checkpoint.py'),f'第{n}回の自動復旧保存。実装状態は各担当のリビジョン、QA記録、各ファイルハッシュを参照。完成判定前。'],cwd=r,capture_output=True,text=True)
 print(result.stdout,result.stderr,flush=True)
