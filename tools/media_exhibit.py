"""F: attach E's original operational demonstrations, not new sound or pre-rendered replacements for 3D."""
from pathlib import Path as P
import shutil
R=P(__file__).resolve().parents[1];site=R/'site';base=R/'qa/e/resume-20261224';dest=site/'media';dest.mkdir(exist_ok=True)
for src,name in [(base/'sequence-hd/383-A4-Roll-Inspection.mp4','roll-inspection.mp4'),(base/'soundlab/383-A4-SoundLab.m4a','equipment.m4a')]:shutil.copyfile(src,dest/name)
def slot(name,where,html):
 s=(site/name).read_text();a='<!-- MEDIA-EXPERIMENT -->';b='<!-- /MEDIA-EXPERIMENT -->'
 if a in s:s=s.split(a)[0]+s.split(b)[-1]
 assert where in s
 (site/name).write_text(s.replace(where,a+html+b+where,1))
slot('rolls.html','<label for="scope">','''<details style="margin:1.1rem 0 1.4rem;border:1px solid #9dacb0;border-radius:8px;padding:.6rem .85rem;max-width:55rem"><summary style="font-weight:700;cursor:pointer">幕が流れる様子を見る（23秒・無音）</summary><p>側面07から22へ。10と11の間で一度止め、再開します。夜の逆送りと、長野方の正面05→09も収録。文字の切替ではなく、中間の幕面が実際に表示窓を通ります。</p><video id="roll-film" controls playsinline preload="none" poster="roll-archive/side-07.webp" style="width:100%;max-width:720px;height:auto;background:#192d30"><source src="media/roll-inspection.mp4" type="video/mp4"></video><p><a download href="media/roll-inspection.mp4">動画を保存</a>　制作・操作・撮影：E。撮影時の模型を固定時間刻みで547枚記録した検証映像です。再生24fpsは実機での描画速度や実際の巻取り速度を表しません。</p></details>''')
slot('comparison.html','<!-- OWNER STUDIES -->','''<section style="max-width:53rem;margin:2rem 0"><h2>同じ72 km/hで、力行と惰行を聴き比べる</h2><p>展示用に合成した機器音です。実車録音の切り出しではありません。実験モードと同じ音声処理から書き出しました。</p><audio id="equipment-sample" controls preload="none" style="width:min(100%,44rem)"><source src="media/equipment.m4a" type="audio/mp4"></audio><p>0:05 力行　／　0:19 同速で力行・惰行・制動　／　0:30 幕回し　／　0:40 乗降扉　／　0:48 パンタグラフ　／　0:59 警笛</p><p><a download href="media/equipment.m4a">試聴音声を保存</a>　音の制作・収録・検証：E。16:35 JST書出し・48 kHzステレオ。実車の周波数・音圧との一致は未確認です。</p></section>''')
print('Two local, opt-in, credited exhibits, without autoplay.')
